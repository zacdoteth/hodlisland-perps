// node test/line-office.mjs [wallet] · holds the trade office (api/line.mjs) to the live venue and the live chain.
// It asks the office's own handler in this process, as the host would. It reads, builds and rehearses: nothing here
// signs, sends or relays anything, and the one relay door is only shown a request it must refuse before it relays.
// The chain's key is read from .env into this process and is checked to be in no answer (it is never printed).
// With no wallet named it uses the house's own (the builder's), which is a public address.
// What it expects changes with the wallet's standing, and it says which it found: a wallet with no collateral on Phoenix
// is REFUSED an order for lack of funds, in figures (the expected answer on 4 Dec 2026); the day it holds collateral the
// order is built, rehearsed, and Phoenix's own liquidation price is set beside our sum.
import fs from 'node:fs';
import crypto from 'node:crypto';
for (const l of fs.readFileSync(new URL('../.env', import.meta.url), 'utf8').split('\n')) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(l); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, ''); }
const { default: handler, MOST_BAIT, MOST_MOVE, stopsOf } = await import('../api/line.mjs');
const T = await import('../api/_tx.mjs');

const W = process.argv[2] || process.env.LINE_WALLET || '', KEY = process.env.HELIUS_API_KEY || '';
if (!W) { console.log('usage: node test/line-office.mjs <wallet>  (a Solana address; nothing is signed or sent)'); process.exit(2); }
let bad = 0; const seen = [];
const ok = (cond, what, extra = '') => { if (!cond) bad++; console.log(`${cond ? '  ok   ' : '  FAIL '} ${what}${extra ? ' · ' + extra : ''}`); };
/* a polite asker: Phoenix limits how often it is asked, and a check that hammers it is refused for that and proves nothing */
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const ask = async (path, o = {}) => { await pause(400); return askNow(path, o); };
const askNow = (path, o = {}) => new Promise((done) => {
  const h = {}, res = { statusCode: 0, setHeader: (k, v) => { h[k.toLowerCase()] = v; }, end: (b) => { const text = String(b || ''); seen.push(text); let j = null; try { j = JSON.parse(text); } catch (e) {} done({ code: res.statusCode, cache: h['cache-control'] || '', j, text }); } };
  handler({ url: '/api/line?' + path, method: o.method || 'GET', headers: o.headers || {}, body: o.body }, res).catch((e) => done({ code: -1, j: null, text: String(e && e.message) }));
});
const usd = (n) => (n == null ? '?' : '$' + Number(n).toFixed(n >= 100 ? 2 : 4));
const sizes = (j) => (j && j.txs ? j.txs.map((t) => t.size + ' bytes').join(' + ') : 'no transaction');

console.log(`wallet ${W.slice(0, 6)}…${W.slice(-6)} · chain key present: ${!!KEY} (length ${KEY.length})`);

/* WHERE PHOENIX SAYS A TP AND AN SL ARE, in the shapes its trader state uses (the SDK's own types, @ellipsis-labs/rise 0.12.1): no venue needed */
console.log('where a TP and an SL are read (made rows in Phoenix\'s shapes)');
{ const leg = (ticks, status = 'active') => ({ trigger: { triggerPriceTicks: String(ticks), executionPriceTicks: String(ticks), side: 'ask', kind: 'ioc' }, maxSizeLots: '0', fillableSizeLots: '0', filledSizeLots: '0', usePercent: true, percent: 100, status });
  const row = (o = {}) => ({ symbol: 'SOL', positionSequenceNumber: '7', basePositionLots: '44', entryPriceTicks: '67050', takeProfitTriggers: [], stopLossTriggers: [], conditionalTakeProfitTriggers: [], conditionalStopLossTriggers: [], ...o });
  let k = stopsOf({ triggers: [] }, row({ conditionalTakeProfitTriggers: [{ conditionalTakeProfitId: '1', ...leg(80000) }], conditionalStopLossTriggers: [{ conditionalStopLossId: '1', ...leg(50000) }] }));
  ok(k.tp && k.tp.ticks === 80000 && k.tp.kind === 'conditional' && k.tp.id === '1' && k.sl && k.sl.ticks === 50000, 'a TP and an SL set through the position-conditional builder are read from the position (on 4 Dec they read as none)', JSON.stringify(k));
  k = stopsOf({ triggers: [{ symbol: 'SOL', takeProfitTriggers: [], stopLossTriggers: [], conditionalTakeProfitTriggers: [{ conditionalTakeProfitId: '2', ...leg(81000) }], conditionalStopLossTriggers: [] }] }, row());
  ok(k.tp && k.tp.ticks === 81000 && k.tp.id === '2' && k.sl === null, 'and from the subaccount\'s triggers for the market, where the position carries none', JSON.stringify(k));
  k = stopsOf({ triggers: [] }, row({ stopLossTriggers: [{ stopLossId: '9', trigger: { triggerPriceTicks: '49000', executionPriceTicks: '48000', side: 'ask', kind: 'ioc' }, status: 'active' }] }));
  ok(k.sl && k.sl.ticks === 49000 && k.sl.kind === 'stop' && k.tp === null, 'an old stop-loss builder\'s trigger is still read, and says it is one', JSON.stringify(k));
  k = stopsOf({ triggers: [] }, row({ conditionalTakeProfitTriggers: [{ conditionalTakeProfitId: '1', ...leg(80000, 'cancelled') }, { conditionalTakeProfitId: '3', ...leg(82000, 'triggered') }] }));
  ok(k.tp === null, 'a trigger that is cancelled or has gone off is not one', JSON.stringify(k)); }

console.log('status');
const st = await ask('do=status&wallet=' + W), s = st.j || {};
ok(st.code === 200 && st.cache === 'no-store', 'the status door answers, and nothing is kept', `${st.code}${s.error ? ' ' + s.error : ''} · no-store: ${st.cache === 'no-store'}`);
ok(typeof s.sol === 'number' && typeof s.usdc === 'number', 'what the wallet holds', `${s.sol} SOL · ${usd(s.usdc)} USDC`);
ok(s.phoenix && typeof s.phoenix.registered === 'boolean' && Array.isArray(s.phoenix.positions), 'what Phoenix says of it', s.phoenix ? `registered ${s.phoenix.registered} (${s.phoenix.state}) · collateral ${usd(s.phoenix.collateral)} · free ${usd(s.phoenix.free)} · positions ${s.phoenix.positions.length}` : '');
ok(s.builder && s.builder.bps >= 0 && T.isKey(s.builder.trader), 'the builder\'s fee is read from the chain', s.builder ? `${s.builder.bps} bps to ${s.builder.trader.slice(0, 6)}…` : '');
ok(s.geo === 'unknown' && s.served === true, 'with no country told (the Mac) it serves and says the place is unknown');
for (const p of (s.phoenix && s.phoenix.positions) || []) console.log(`       ${p.s} ${p.side} ${p.size} from ${usd(p.entry)} · mark ${usd(p.mark)} · left ${usd(p.left)} · pnl ${usd(p.pnl)} · TP ${usd(p.tp)} · SL ${usd(p.sl)} · our liquidation ${usd(p.liq.ours)}`);

/* WHAT A CLOSE LEAVES. A line's TP and SL live in the conditional-orders account of the trader account it stands in (one per isolated subaccount). Once a line
   is closed nothing may be left there that could go off against the next line: every isolated subaccount of this wallet with no position is read on the chain */
{ const R = await import('@ellipsis-labs/rise'), C = R.createPhoenixClient({ apiUrl: 'https://perp-api.phoenix.trade', rpcUrl: T.rpcUrl(), exchangeMetadata: { stream: false } }), open = new Set(((s.phoenix && s.phoenix.positions) || []).map((p) => p.sub));
  const subs = []; for (let sub = 1; sub <= 8; sub++) { const trader = await C.pda.getTraderAddress({ authority: W, traderPdaIndex: 0, subaccountIndex: sub }), at = await R.getPhoenixConditionalOrdersAddress({ traderAccount: trader }); subs.push({ sub, at: String(at) }); }
  const got = await T.rpc('getMultipleAccounts', [subs.map((x) => x.at), { encoding: 'base64', commitment: 'confirmed' }]), rows = [];
  (got.value || []).forEach((a, i) => { if (!a) return; const c = R.decodeConditionalOrderCollection(Uint8Array.from(Buffer.from(a.data[0], 'base64'))), live = c.orders.filter((o) => o.isActive && (o.greaterTriggerOrder.isActive || o.lessTriggerOrder.isActive)).length; rows.push({ sub: subs[i].sub, open: open.has(subs[i].sub), live }); });
  const closed = rows.filter((r) => !r.open);
  ok(closed.every((r) => r.live === 0), 'a closed line leaves no TP or SL behind on the chain', rows.length ? rows.map((r) => `subaccount ${r.sub}: ${r.open ? 'a line out' : 'closed'}, ${r.live} live`).join(' · ') : 'this wallet has never had one'); }

const funded = s.phoenix && s.phoenix.free >= 10, holding = (s.phoenix ? s.phoenix.positions : []).find((p) => p.s === 'SOL' && p.isolated);
console.log(`the wallet today: ${s.phoenix && s.phoenix.registered ? 'registered' : 'not registered'}, ${funded ? 'holding collateral' : 'no collateral on Phoenix'}, ${holding ? 'a line out on SOL' : 'no line out on SOL'}`);

console.log('register');
const rg = await ask('do=register&wallet=' + W);
if (s.phoenix && s.phoenix.registered) ok(rg.code === 409 && rg.j.why === 'registered', 'a wallet that has an account is not registered twice', rg.j && rg.j.error);
else ok((rg.code === 200 && rg.j.txs[0].sim.ok && rg.j.does.relay) || (rg.code === 409 && ['sol', 'rehearsal'].includes(rg.j.why)), 'a registration is built and rehearsed', `${rg.code} ${sizes(rg.j)} ${rg.j && rg.j.error ? rg.j.error : ''}`);
{ /* the same road for a key nobody holds, with this wallet named as the one who would pay: a rehearsal on the chain and nothing more */
  const fresh = T.b58enc(crypto.generateKeyPairSync('ed25519').publicKey.export({ type: 'spki', format: 'der' }).slice(-32));
  const r = await fetch('https://perp-api.phoenix.trade/v1/exchange/build-register-ixs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ traderAuthority: fresh, txFeePayer: W }) }), j = await r.json().catch(() => null);
  if (r.ok && j && j.instructions) { const t = await T.ready(j.instructions, W); ok(t.fits && t.sim.ok && t.signers.length === 2 && t.signers[0] === W, 'Phoenix\'s registration for a new key compiles, fits and passes its rehearsal', `${t.size} bytes · ${t.accounts} accounts · ${t.sim.units} units · signers: the payer, then Phoenix's onboarder`); }
  else ok(false, 'Phoenix builds a registration for a new key', String(r.status)); }
const rl = await ask('do=registered', { method: 'POST', body: { wallet: W } });
ok(rl.code === 400, 'the relay refuses a request with no signed transaction, before it relays anything', rl.j && rl.j.error);

console.log('deposit and withdraw');
for (const [door, amt] of [['deposit', 10], ['withdraw', 5]]) {
  const r = await ask(`do=${door}&wallet=${W}&usdc=${amt}`), j = r.j || {}, has = door === 'deposit' ? s.usdc : s.phoenix.free;
  if (has >= amt) ok(r.code === 200 && j.txs[0].tx && j.txs[0].sim.ok && j.txs.every((t) => t.size <= T.LIMIT), `a ${door} of $${amt} is built, fits and passes its rehearsal`, sizes(j));
  else { ok(r.code === 409 && j.why === 'funds' && j.needs === amt && typeof j.has === 'number', `a ${door} of $${amt} is refused for lack of funds, in figures`, `"${j.error}" · has ${usd(j.has)}, needs ${usd(j.needs)}`);
    ok(j.txs && j.txs.length && j.txs.every((t) => t.size <= T.LIMIT && !t.tx) && j.txs[0].sim && j.txs[0].sim.ok === false, `…and it was still built and rehearsed, and its bytes were not handed over`, `${sizes(j)} · the chain said: ${j.txs && j.txs[0].sim.err}`); }
}

console.log('cast');
const ca = await ask(`do=cast&wallet=${W}&sym=SOL&side=long&lev=5&bait=10`), c = ca.j || {};
if (ca.code === 200) {
  ok(c.txs.every((t) => t.size <= T.LIMIT) && c.txs[0].sim.ok, 'an order is built, fits and passes its rehearsal', `${sizes(c)} · ${c.txs[0].sim.units} units`);
  ok(c.does.liq.phoenix > 0, 'Phoenix\'s own liquidation price comes with it', usd(c.does.liq.phoenix));
  console.log(`       LIQUIDATION, Phoenix's against ours: ${usd(c.does.liq.phoenix)} against ${usd(c.does.liq.ours)} · apart ${(c.does.liq.apart * 100).toFixed(3)}%`);
  /* (Phoenix's builder estimates before the fill, and its figure is nearer than the published rule at the mark: on 4 Dec it fitted the rule with the order filled
     2% worse than the mark, at every leverage tried, long and short; the position Zac then opened read $45.31 on Phoenix against $45.32 by the rule, so the rule
     holds once a line is out. So ours is held to Phoenix's figure at that fill: the maintenance share is read back out of our own sum, then the entry moved 2%) */
  { const d = c.does, w = d.side === 'short' ? -1 : 1, t = d.fees.venue.rate + d.fees.builder.bps / 1e4, keep = 1 - w * (d.mark * (1 - w / d.lev + w * t)) / d.liq.ours, worse = d.liq.ours + (0.02 * w * d.mark) / (1 - w * keep), apart = d.liq.phoenix / worse - 1;
    ok(Math.abs(apart) < 0.01, 'our sum, at a fill 2% worse than the mark, is within 1% of Phoenix\'s figure', `${usd(worse)} against ${usd(d.liq.phoenix)} · apart ${(apart * 100).toFixed(3)}% (at the mark ${(d.liq.apart * 100).toFixed(3)}%)`); }
  console.log(`       fees on $${c.does.notional.toFixed(2)}: Phoenix ${usd(c.does.fees.venue.usd)} (${(c.does.fees.venue.rate * 100).toFixed(4)}%) + builder ${usd(c.does.fees.builder.usd)} (${c.does.fees.builder.bps} bps)`);
} else if (holding) ok(ca.code === 409 && c.why === 'position', 'a second line on the same market is refused', c.error);
else { ok(ca.code === 409 && c.why === 'funds' && /insufficient|transferable|greater than 0/i.test(c.said || ''), 'with no collateral on Phoenix the order is refused for lack of funds, in Phoenix\'s own words', `"${c.said}"`);
  ok(c.does && c.does.fees && c.does.fees.builder.bps === s.builder.bps && c.does.liq.ours > 0, '…and the answer still says what the order would be', c.does ? `${c.does.size} SOL at about ${usd(c.does.mark)} · fees ${usd(c.does.fees.usd)} (Phoenix ${(c.does.fees.venue.rate * 100).toFixed(4)}% + builder ${c.does.fees.builder.bps} bps) · our liquidation ${usd(c.does.liq.ours)}` : ''); }

console.log('aim and close');
for (const door of ['aim&tp=999', 'close']) { const r = await ask(`do=${door}&wallet=${W}&sym=SOL`), j = r.j || {};
  if (holding) ok((r.code === 200 && j.txs[0].sim.ok) || (r.code === 409 && j.why), `${door.split('&')[0]}: built for the line that is out`, `${r.code} ${sizes(j)} ${j.error || ''} ${j.said || ''}`);
  else ok(r.code === 409 && j.why === 'position', `${door.split('&')[0]}: refused, there is no line out on SOL`, j.error); }

console.log('what is refused');
for (const [path, code, why] of [['do=status&wallet=abc', 400, 'a wallet that is not one'], ['do=status&wallet=' + W.replace(/^./, '0'), 400, 'a wallet with a letter base58 does not have'], ['do=nosuch&wallet=' + W, 404, 'a door that is not there'],
  [`do=cast&wallet=${W}&sym=..%2Fx&side=long&lev=2&bait=5`, 400, 'a market that is not letters and digits'], [`do=cast&wallet=${W}&sym=NOSUCH1&side=long&lev=2&bait=5`, 404, 'a market Phoenix does not list'],
  [`do=cast&wallet=${W}&sym=SOL&side=long&lev=999&bait=5`, 400, 'leverage past the market\'s most'], [`do=cast&wallet=${W}&sym=SOL&side=long&lev=2&bait=${MOST_BAIT + 1}`, 400, 'a bait over this week\'s cap'],
  [`do=cast&wallet=${W}&sym=SOL&side=long&lev=2&bait=5&tp=1`, 400, 'a TP on the losing side'], [`do=cast&wallet=${W}&sym=SOL&side=long&lev=2&bait=5&sl=99999`, 400, 'an SL on the winning side'],
  [`do=deposit&wallet=${W}&usdc=${MOST_MOVE + 1}`, 400, 'a deposit over the cap'], [`do=sent&wallet=${W}&sig=abc`, 400, 'a signature that is not one']]) { const r = await ask(path); ok(r.code === code, why, `${r.code} ${r.j ? r.j.error : r.text.slice(0, 80)}`); }

console.log('where Phoenix does not serve');
for (const [country, region, shut] of [['US', '', true], ['CA', '', true], ['GB', '', true], ['RU', '', true], ['KP', '', true], ['UA', '43', true], ['UA', '30', false], ['TH', '', false], ['DE', '', false]]) {
  const r = await ask(`do=cast&wallet=${W}&sym=SOL&side=long&lev=2&bait=5`, { headers: { 'x-vercel-ip-country': country, 'x-vercel-ip-country-region': region } });
  ok(shut ? r.code === 451 && r.j.why === 'place' && r.j.served === false : r.code !== 451 && r.j.served === true && r.j.geo === country, `${country}${region ? '-' + region : ''}: ${shut ? 'shut (451)' : 'served'}`, String(r.code)); }
{ const r = await ask('do=status&wallet=' + W, { headers: { 'x-vercel-ip-country': 'US' } }); ok(r.code === 200 && r.j.served === false, 'a reading is still given there, and says real orders are not served'); }

console.log('nothing leaves that should not');
ok(KEY.length > 0 && seen.every((t) => !t.includes(KEY)), `the chain's key is in none of the ${seen.length} answers`);
ok(seen.every((t) => !/api-key=/.test(t)), 'nor is the node\'s address');

console.log(bad ? `\n${bad} FAILED` : '\nall held');
process.exit(bad ? 1 : 0);
