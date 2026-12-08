// THE TRADE OFFICE · real orders on Phoenix, built here and signed in the player's own wallet (4 Dec 2026).
//
// Zac said yes to real orders through Phoenix that day. This is the half of them that needs no signature:
// the office builds a transaction, rehearses it on the chain, and hands the unsigned bytes to the page.
// The page asks the player's wallet to sign and send. Laws:
//   nothing is signed here     every signature slot leaves as zeros. The office holds no key of anyone's and never will
//   nothing is sent from here  except one relay: a NEW trader's registration, already signed by its owner in the
//                              wallet, is passed to Phoenix, which adds its own signature and sends it (do=registered).
//                              That is Phoenix's documented road for onboarding without a referral code
//   rehearsed before asked     a transaction that fails its rehearsal is not handed over: the reason is, in figures
//   the venue's own figures    the liquidation price shown for a real order is the one Phoenix's builder returns; ours
//                              stands beside it and says it is ours. The builder's fee is read from the chain, not assumed
//   nothing is kept            no answer is cached (cache-control: no-store): a balance or a position is the minute's
//   not served everywhere      Phoenix's terms (phoenix.trade/terms-of-service, §2.2, last updated 27 July 2026) shut out
//                              the United States, Canada and the United Kingdom, and Cuba, Iran, North Korea, Syria,
//                              Russia, Belarus, Crimea and the non-government-controlled parts of Donetsk, Luhansk,
//                              Kherson and Zaporizhzhia. Every door that builds answers 451 there, judged by the host's
//                              reading of the visitor's country (and, in Ukraine, its region: the whole of those
//                              regions, since a region is all the host can tell). The terms also shut out citizens and
//                              residents of those places wherever they are: no address check can know that, and the
//                              page must not pretend it does
//   a cap this week            MOST_BAIT dollars on one hook, MOST_MOVE in one deposit or withdrawal
//
//   GET  /api/line?do=status&wallet=…                        what the wallet holds, and what Phoenix says of it
//   GET  /api/line?do=register&wallet=…                      (build) a trader account for a wallet that has none
//   POST /api/line?do=registered   { wallet, tx }            (relay) the registration its owner has signed
//   GET  /api/line?do=deposit&wallet=…&usdc=25               (build) USDC from the wallet into Phoenix
//   GET  /api/line?do=withdraw&wallet=…&usdc=25              (build) USDC from Phoenix back to the wallet
//   GET  /api/line?do=cast&wallet=…&sym=SOL&side=long&lev=5&bait=10[&tp=…][&sl=…]
//                                                            (build) one isolated market order with TP and SL attached
//   GET  /api/line?do=aim&wallet=…&sym=SOL[&tp=…|off][&sl=…|off]   (build) set, move or take off the TP and the SL
//   GET  /api/line?do=close&wallet=…&sym=SOL                 (build) the whole position, reduce-only
//   GET  /api/line?do=sent&wallet=…&sig=…                    has it landed, and what Phoenix says now
//
// THE CONTRACT WITH THE WALLET (the page's half, src/, not here). Wallet Standard, nothing else:
//   connect                  features['standard:connect'].connect() → accounts[0].address is `wallet`
//   every (build) door       answers { txs: [{ tx, size, sim }] }: tx is the unsigned wire transaction in base64.
//                            Decode it to bytes and give them, in order, one at a time, to
//                            features['solana:signAndSendTransaction'].signAndSendTransaction({ account, chain: 'solana:mainnet', transaction })
//                            → [{ signature }] (bytes: base58 them), then ask do=sent with it until it has landed.
//                            A transaction is good until the chain passes block `lastValid`; past it, ask the door again
//   do=register              is the one exception: give its bytes to features['solana:signTransaction'].signTransaction(…)
//                            → [{ signedTransaction }] and POST them, in base64, to do=registered. Phoenix signs second and sends
// A door says no with { error, why }: why is 'funds' (with has and needs), 'sol', 'register', 'position', 'rehearsal'
// (with the chain's own last words), 'place' (451) or absent for a bad request.

import * as PHX from './_phoenix.mjs';
import { isKey, isSig, compile, ready, split, fresh, rpc, rpcUrl, landed, scrub } from './_tx.mjs';

const API = 'https://perp-api.phoenix.trade';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const MOST_BAIT = 250;
const MOST_MOVE = 1000;
/* The house's builder code on Phoenix (Flight), registered by Zac on 4 Dec 2026 from this wallet. A public address, not a secret.
   Its fee and its fee-collecting account are read from the chain each minute: he can change the fee on Phoenix's dashboard. */
const BUILDER = process.env.PHOENIX_BUILDER_AUTHORITY || ''      /* (the house's own builder code is set on the host; this public copy carries none) */;
const SHUT = new Set(['US', 'PR', 'GU', 'VI', 'AS', 'MP', 'UM', 'CA', 'GB', 'CU', 'IR', 'KP', 'SY', 'RU', 'BY']);
const SHUT_UA = new Set(['43', '40', '14', '09', '65', '23']);

const no = (status, error, extra) => { const e = new Error(error); e.status = status; e.say = error; e.extra = extra || {}; return e; };
const num = (v) => { if (v == null) return null; const n = typeof v === 'object' ? parseFloat(v.ui) : parseFloat(v); return Number.isFinite(n) ? n : null; };
const cents = (n) => Math.round(n * 100) / 100;
/* A TP and an SL that fill as market orders. Phoenix's builders want an execution price beside each trigger ("Take-profit requires both trigger and
   execution prices": found on 4 Dec 2026 with the first real position, when a trigger alone was refused). The execution price is how far from the trigger
   the order may still fill, and these are Phoenix's own defaults for it (docs, "Take Profit and Stop Loss"): a quarter of a percent for a TP, ten for an SL,
   so a stop still fills in a fast market. For a long both are below their trigger (it sells); for a short, above (it buys). */
const GIVE = { tp: 0.0025, sl: 0.10 };
const onGrid = (p) => Number(p.toFixed(p >= 10 ? 2 : p >= 1 ? 3 : 5));
const legs = (tp, sl, up) => ({
  ...(tp != null ? { takeProfitTriggerPrice: tp, takeProfitExecutionPrice: onGrid(tp * (up ? 1 - GIVE.tp : 1 + GIVE.tp)) } : {}),
  ...(sl != null ? { stopLossTriggerPrice: sl, stopLossExecutionPrice: onGrid(sl * (up ? 1 - GIVE.sl : 1 + GIVE.sl)) } : {}),
  orderKind: 'ioc',
});

const phx = async (path, body) => {
  /* Phoenix limits how often it is asked and says how long to wait (429, Retry-After): the office waits that long, up to two and a half seconds, and asks once more */
  for (let go = 0; ; go++) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 9000);
    try {
      let r; try { r = await fetch(API + path, body ? { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body), signal: c.signal } : { headers: { accept: 'application/json' }, signal: c.signal }); }
      catch (x) { throw no(502, 'Phoenix did not answer'); }
      if (r.status === 429 && go === 0) { const wait = Math.min(2500, Math.max(300, (Number(r.headers.get('retry-after')) || 1) * 1000)); await new Promise((d) => setTimeout(d, wait)); continue; }
      const text = await r.text(); let j = null; try { j = JSON.parse(text); } catch (x) {}
      return { code: r.status, ok: r.ok, j, said: j && j.error ? String(j.error) : (r.ok ? '' : text.slice(0, 300)) };
    } finally { clearTimeout(t); }
  }
};

/* Phoenix's SDK is asked for the two things its REST builders do not make (a deposit, a withdrawal) and for the builder's
   state (its fee). It is loaded once for each warm instance, the first time any of those is wanted. */
let SDK = null, CLIENT = null;
const sdk = async () => SDK || (SDK = await import('@ellipsis-labs/rise'));
const client = async () => { if (!CLIENT) { const R = await sdk(); CLIENT = R.createPhoenixClient({ apiUrl: API, rpcUrl: rpcUrl(), exchangeMetadata: { stream: false } }); } return CLIENT; };

let HOUSE = null, HOUSE_AT = 0;
const house = async () => {
  if (HOUSE && Date.now() - HOUSE_AT < 60000) return HOUSE;
  const R = await sdk(), at = String(await R.flight.getFlightBuilderStateAddress(BUILDER)), acc = await rpc('getAccountInfo', [at, { encoding: 'base64', commitment: 'confirmed' }]);
  if (!acc || !acc.value) throw no(502, 'the house has no builder code on Phoenix');
  const st = R.flight.decodeBuilderState(Uint8Array.from(Buffer.from(acc.value.data[0], 'base64')));
  if (!st.isActive) throw no(502, 'the house\'s builder code is not active on Phoenix');
  HOUSE = { authority: BUILDER, trader: String(st.traderKey), bps: Number(st.feeBps), onboardings: Number(st.onboarderNumOnboardingRemaining) }; HOUSE_AT = Date.now();
  return HOUSE;
};

const placeOf = (req) => {
  const h = (req && req.headers) || {}, c = String(h['x-vercel-ip-country'] || '').toUpperCase(), r = String(h['x-vercel-ip-country-region'] || '').toUpperCase();
  if (!c) return { geo: 'unknown', served: true };
  return { geo: c, served: !(SHUT.has(c) || (c === 'UA' && SHUT_UA.has(r))) };
};

const market = async (sym) => { const s = PHX.clean(sym); if (!s) throw no(400, 'a market is letters and digits'); const m = ((await PHX.perps([s])).fish || [])[0]; if (!m || !(m.mark > 0)) throw no(404, 'Phoenix does not list that market, or it has no price yet'); if (m.open === false) throw no(409, 'that market is not open'); return m; };

/* WHERE PHOENIX SAYS A TP AND AN SL ARE (5 Dec 2026). The only TP and SL the chain takes on an isolated line come from the position-conditional builder (see
   aim), and Phoenix reports those in the position's conditionalTakeProfitTriggers and conditionalStopLossTriggers, and again in the subaccount's triggers for the
   symbol; takeProfitTriggers and stopLossTriggers carry only the old stop-loss builder's. On 4 Dec the office read only those two, so a TP and an SL that had
   landed read as none. All four are read now, the conditional ones first, and a trigger that is done (cancelled, triggered, filled, expired) is not one. Its id
   goes with it: a conditional one is taken off by its index, through cancel-conditional-order. (And what a close leaves: read on the chain the same night, the
   conditional-orders account of the subaccount his first line was in holds no order since it was closed; test/line-office.mjs asks that of every closed line) */
const GONE = /^(cancel|triggered|filled|expired|inactive|done|closed|executed)/i;
export const stopsOf = (sub, row) => {
  const t = ((sub && sub.triggers) || []).find((x) => x && row && x.symbol === row.symbol) || {};
  const pick = (name) => { const N = name[0].toUpperCase() + name.slice(1);
    for (const [kind, list, key] of [['conditional', 'conditional' + N + 'Triggers', 'conditional' + N + 'Id'], ['stop', name + 'Triggers', name + 'Id']])
      for (const x of [...((row && row[list]) || []), ...(t[list] || [])]) { if (!x || GONE.test(String(x.status || ''))) continue; const tr = x.trigger || x, ticks = Number(tr.triggerPriceTicks); if (ticks > 0) return { ticks, id: x[key] != null ? String(x[key]) : null, kind }; }
    return null; };
  return { tp: pick('takeProfit'), sl: pick('stopLoss') };
};

/* WHAT THE WALLET HOLDS AND WHAT PHOENIX SAYS OF IT. A position's liquidation price here is our own sum on what Phoenix
   reports (what is left of that account's collateral at the mark, against maintenance by Phoenix's published rule), and it
   says so: `ours`. Phoenix's own per-market margin figures are passed on untouched beside it (`venue`). */
const standing = async (W) => {
  const [sol, tok, st] = await Promise.all([rpc('getBalance', [W, { commitment: 'confirmed' }]), rpc('getTokenAccountsByOwner', [W, { mint: USDC }, { encoding: 'jsonParsed', commitment: 'confirmed' }]), phx('/v1/trader/state/' + W)]);
  if (!st.ok) throw no(st.code === 429 ? 429 : 502, st.code === 429 ? 'Phoenix is busy: ask again in a moment' : 'Phoenix did not say how this wallet stands');
  const usdc = ((tok && tok.value) || []).reduce((a, x) => a + (Number(x.account.data.parsed.info.tokenAmount.uiAmount) || 0), 0);
  const snap = (st.j && st.j.snapshot) || {}, state = (snap.capabilities && snap.capabilities.state) || 'unknown', subs = snap.subaccounts || [];
  const registered = st.ok && state !== 'uninitialized' && state !== 'unknown';
  const rows = []; for (const s of subs) for (const p of s.positions || []) if (Number(p.basePositionLots)) rows.push([s, p]);
  const facts = rows.length ? new Map(((await PHX.perps([...new Set(rows.map(([, p]) => p.symbol))])).fish || []).map((m) => [m.s, m])) : new Map();
  const positions = rows.map(([s, p]) => {
    const m = facts.get(p.symbol), lots = Number(p.basePositionLots), size = m ? Math.abs(lots) * m.step : null, up = lots > 0, entry = num(p.entryPriceUsd), perTick = entry && Number(p.entryPriceTicks) ? entry / Number(p.entryPriceTicks) : null;
    const stops = stopsOf(s, p), price = (k) => (perTick && k ? k.ticks * perTick : null);
    const g = s.margin || {}, left = num(g.effectiveCollateral), k = m ? (m.keep == null ? 0.5 : m.keep) / (m.lev || 1) : null;
    const isolated = s.subaccountIndex !== 0, ours = isolated && m && size && left != null ? (up ? (size * m.mark - left) / (size * (1 - k)) : (size * m.mark + left) / (size * (1 + k))) : null;
    return { s: p.symbol, side: up ? 'long' : 'short', lots: Math.abs(lots), size, entry, mark: m ? m.mark : null, sub: s.subaccountIndex, isolated,
      collateral: (num(s.collateral) || 0) / 1e6, left, pnl: num(g.unrealizedPnl), keep: num(g.maintenanceMargin), tier: g.riskTier || null,
      tp: price(stops.tp), sl: price(stops.sl), stops: { tp: stops.tp && { id: stops.tp.id, kind: stops.tp.kind }, sl: stops.sl && { id: stops.sl.id, kind: stops.sl.kind } },
      liq: { ours: ours != null && ours > 0 ? ours : null, estimate: true }, venue: (g.positions && g.positions[p.symbol]) || null };
  });
  const cross = subs.find((s) => s.subaccountIndex === 0) || {}, cg = cross.margin || {};
  return { wallet: W, sol: sol.value / 1e9, usdc, phoenix: { registered, state, collateral: (num(cross.collateral) || 0) / 1e6, free: num(cg.withdrawableQuoteCollateral) || 0, takerTimes: num(snap.takerFeeOverrideMultiplier) || 1, positions } };
};

/* One or more transactions from one list of instructions: compiled, and the first rehearsed. When a list does not fit one
   transaction it is cut in order, and only the first can be rehearsed (the others stand on its having landed): said in the answer. */
const made = async (ixs, W) => {
  const h = await fresh(), one = await ready(ixs, W, h);
  if (one.fits) return [one];
  const groups = split(ixs, W, h.blockhash), out = [];
  for (let i = 0; i < groups.length; i++) { if (i === 0) { out.push(await ready(groups[i], W, h)); continue; } const t = compile(groups[i], W, h.blockhash); out.push({ fits: true, tx: Buffer.from(t.wire).toString('base64'), size: t.size, accounts: t.accounts, instructions: t.instructions, signers: t.signers, lastValid: h.lastValid, sim: { ok: null, after: 'the one before it', units: 0, logs: [] } }); }
  return out;
};
const handed = (txs) => txs.map((t) => ({ tx: t.tx, size: t.size, accounts: t.accounts, instructions: t.instructions, lastValid: t.lastValid, sim: t.sim }));
const refused = (txs) => txs.map((t) => ({ size: t.size, accounts: t.accounts, instructions: t.instructions, sim: t.sim }));

const body = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  if (req.method !== 'POST' || typeof req.on !== 'function') return {};
  return await new Promise((done) => { let s = ''; req.on('data', (d) => { s += d; if (s.length > 8000) s = s.slice(0, 8000); }); req.on('end', () => { try { done(JSON.parse(s)); } catch (e) { done({}); } }); req.on('error', () => done({})); });
};

export default async function handler(req, res) {
  const q = new URL(req.url, 'http://office').searchParams, what = q.get('do') || '', place = placeOf(req);
  const send = (code, obj) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.setHeader('x-robots-tag', 'noindex, nofollow'); res.end(scrub(JSON.stringify({ ...obj, geo: place.geo, served: place.served }))); };
  try {
    const BUILDS = ['register', 'registered', 'deposit', 'withdraw', 'cast', 'aim', 'close'];
    if (![...BUILDS, 'status', 'sent'].includes(what)) return send(404, { error: 'the trade office has no such door' });
    if (BUILDS.includes(what) && !place.served) return send(451, { error: 'Phoenix is not offered where you are', why: 'place' });
    const post = what === 'registered' ? await body(req) : null, W = String((post ? post.wallet : q.get('wallet')) || '');
    if (!isKey(W)) return send(400, { error: 'a wallet is a Solana address' });

    if (what === 'status') { const s = await standing(W); let h = null; try { h = await house(); } catch (e) {} return send(200, { ...s, builder: h ? { bps: h.bps, trader: h.trader } : null, most: { bait: MOST_BAIT, move: MOST_MOVE } }); }

    if (what === 'sent') { const sig = String(q.get('sig') || ''); if (!isSig(sig)) return send(400, { error: 'a signature is 64 bytes in base58' }); const [l, s] = await Promise.all([landed(sig), standing(W)]); return send(200, { sig, ...l, phoenix: s.phoenix, sol: s.sol, usdc: s.usdc }); }

    if (what === 'registered') {
      const tx = String(post.tx || ''); if (!/^[A-Za-z0-9+/]{200,1700}={0,2}$/.test(tx) || Buffer.from(tx, 'base64').length > 1232) return send(400, { error: 'a signed transaction, in base64' });
      const r = await phx('/v1/exchange/send-register-ixs', { traderAuthority: W, txFeePayer: W, transaction: tx });
      if (!r.ok) return send(r.code === 429 ? 429 : 409, { error: 'Phoenix did not take the registration', said: r.said });
      return send(200, { signature: r.j.signature, trader: r.j.traderPda });
    }

    /* What can be refused without asking anyone is refused first, and what needs only the market's own figures next:
       a bad request costs the venue one question or none. */
    const usd = Number(q.get('usdc')), lev = Number(q.get('lev')), bait = Number(q.get('bait')), side = q.get('side') === 'short' ? 'short' : 'long', up = side === 'long';
    const tp = q.get('tp') && q.get('tp') !== 'off' ? Number(q.get('tp')) : null, sl = q.get('sl') && q.get('sl') !== 'off' ? Number(q.get('sl')) : null;
    if ((what === 'deposit' || what === 'withdraw') && !(usd >= 1 && usd <= MOST_MOVE)) return send(400, { error: 'an amount of USDC from 1 to ' + MOST_MOVE });
    if (what === 'cast' && !(lev >= 1)) return send(400, { error: 'leverage from 1 up' });
    if (what === 'cast' && !(bait >= 1 && bait <= MOST_BAIT)) return send(400, { error: 'a bait from 1 to ' + MOST_BAIT + ' dollars this week' });
    if ((tp != null && !(tp > 0)) || (sl != null && !(sl > 0))) return send(400, { error: 'TP and SL are prices' });
    const m = ['cast', 'aim', 'close'].includes(what) ? await market(q.get('sym')) : null;
    if (what === 'cast') {
      if (!(lev <= m.lev)) return send(400, { error: 'leverage from 1 to ' + m.lev + ' on ' + m.s });
      if (tp != null && !(up ? tp > m.mark : tp < m.mark)) return send(400, { error: 'TP goes on the winning side of the mark' });
      if (sl != null && !(up ? sl < m.mark : sl > m.mark)) return send(400, { error: 'SL goes on the losing side of the mark' });
    }

    const s = await standing(W);

    if (what === 'register') {
      if (s.phoenix.registered) return send(409, { error: 'this wallet already has a trader account on Phoenix', why: 'registered' });
      const r = await phx('/v1/exchange/build-register-ixs', { traderAuthority: W, txFeePayer: W }); if (!r.ok) return send(r.code === 429 ? 429 : 409, { error: 'Phoenix would not build the registration', said: r.said });
      const txs = await made(r.j.instructions, W), does = { what: 'register', trader: r.j.traderPda, signs: 'the wallet first, then Phoenix (its onboarder ' + String(r.j.traderOnboarder).slice(0, 6) + '…)', relay: true };
      if (!txs[0].sim.ok) return send(409, { error: s.sol < 0.01 ? 'the wallet needs a little SOL to open the account' : 'the registration did not pass its rehearsal', why: s.sol < 0.01 ? 'sol' : 'rehearsal', has: s.sol, does, txs: refused(txs) });
      return send(200, { does, txs: handed(txs) });
    }

    if (!s.phoenix.registered) return send(409, { error: 'this wallet has no trader account on Phoenix yet', why: 'register' });

    if (what === 'deposit' || what === 'withdraw') {
      const C = await client(), amount = BigInt(Math.round(usd * 1e6)), args = { authority: W, traderPdaIndex: 0, traderSubaccountIndex: 0, amount };
      const built = what === 'deposit' ? await C.ixs.buildDepositIxs(args) : await C.ixs.buildWithdrawIxs(args), txs = await made(built.instructions, W);
      const has = what === 'deposit' ? s.usdc : s.phoenix.free, does = { what, usdc: usd, from: what === 'deposit' ? 'the wallet' : 'Phoenix', to: what === 'deposit' ? 'Phoenix' : 'the wallet', has: cents(has), sol: s.sol };
      if (has + 1e-9 < usd) return send(409, { error: what === 'deposit' ? 'the wallet does not hold that much USDC' : 'Phoenix holds less than that free to withdraw', why: 'funds', has: cents(has), needs: usd, does, txs: refused(txs) });
      if (!txs[0].sim.ok) return send(409, { error: 'the ' + what + ' did not pass its rehearsal', why: s.sol < 0.005 ? 'sol' : 'rehearsal', does, txs: refused(txs) });
      return send(200, { does, txs: handed(txs) });
    }

    const h = await house(), flight = { flightBuilderAuthority: h.authority, flightFeeCollectorTrader: h.trader };
    const rate = (m.fee || 0) * s.phoenix.takerTimes, add = h.bps / 10000, mine = s.phoenix.positions.find((p) => p.s === m.s && p.isolated) || null;
    const fees = (notional) => ({ venue: { rate, usd: notional * rate }, builder: { bps: h.bps, usd: notional * add }, usd: notional * (rate + add) });

    if (what === 'cast') {
      if (mine) return send(409, { error: 'a line is already out on ' + m.s, why: 'position' });
      const size = Math.floor((bait * lev / m.mark) / m.step + 1e-9) * m.step; if (!(size > 0)) return send(400, { error: 'that is less than the smallest size Phoenix trades on ' + m.s });
      const ours = PHX.cast({ ...m, fee: rate + add }, side, lev, bait);
      if (sl != null && ours && ours.shark > 0 && (up ? sl <= ours.shark : sl >= ours.shark)) return send(400, { error: 'that SL is past the liquidation price: it would never be reached' });
      const ask = { authority: W, symbol: m.s, side: up ? 'bid' : 'ask', quantity: Number(size.toFixed(8)), transferAmount: Math.round(bait * 1e6), ...flight };
      if (tp != null || sl != null) ask.tpSl = legs(tp, sl, up);
      const does = { what: 'cast', s: m.s, side, lev, bait, size, notional: size * m.mark, mark: m.mark, tp, sl, fees: fees(size * m.mark), liq: { phoenix: null, ours: ours ? ours.shark : null, apart: null }, has: cents(s.phoenix.free) };
      const r = await phx('/v1/ix/place-isolated-market-order-enhanced', ask);
      if (!r.ok) { const funds = /insufficient|transferable funds|collateral transfer must be greater/i.test(r.said); return send(r.code === 429 ? 429 : 409, { error: r.code === 429 ? 'Phoenix is busy: ask again in a moment' : funds ? 'Phoenix holds too little collateral for that bait' : 'Phoenix would not build that order', why: r.code === 429 ? 'busy' : funds ? 'funds' : 'venue', said: r.said, has: cents(s.phoenix.free), needs: bait, does }); }
      const est = num(r.j.estimatedLiquidationPriceUsd); does.liq.phoenix = est; does.liq.apart = est && ours && ours.shark ? ours.shark / est - 1 : null;
      const txs = await made(r.j.instructions, W);
      if (!txs[0].sim.ok) return send(409, { error: 'the order did not pass its rehearsal', why: 'rehearsal', does, txs: refused(txs) });
      return send(200, { does, txs: handed(txs) });
    }

    if (!mine) return send(409, { error: 'no line is out on ' + m.s, why: 'position' });
    const closing = mine.side === 'long' ? 'ask' : 'bid', where = { authority: W, symbol: m.s, isIsolated: true, traderPdaIndex: 0, traderSubaccountIndex: mine.sub };

    if (what === 'close') {
      const does = { what: 'close', s: m.s, side: mine.side, size: mine.size, entry: mine.entry, mark: m.mark, pnl: mine.pnl, left: mine.left, fees: fees((mine.size || 0) * m.mark) };
      const r = await phx('/v1/ix/place-isolated-market-order-enhanced', { authority: W, symbol: m.s, side: closing, numBaseLots: mine.lots, isReduceOnly: true, transferAmount: 0, ...flight });
      if (!r.ok) return send(r.code === 429 ? 429 : 409, { error: 'Phoenix would not build the close', why: 'venue', said: r.said, does });
      const txs = await made(r.j.instructions, W);
      if (!txs[0].sim.ok) return send(409, { error: 'the close did not pass its rehearsal', why: 'rehearsal', does, txs: refused(txs) });
      return send(200, { does, txs: handed(txs) });
    }

    if (what === 'aim') {
      /* For a long the TP is met from below (the mark at or over it) and the SL from above; a short is the other way round.
         To move one, the old one is taken off and the new one set in the same transaction. */
      const want = (k) => { const v = q.get(k); if (v == null || v === '') return undefined; if (v === 'off') return null; const n = Number(v); if (!(n > 0)) throw no(400, k.toUpperCase() + ' is a price, or off'); return n; };
      const tp = want('tp'), sl = want('sl'), up = mine.side === 'long'; if (tp === undefined && sl === undefined) return send(400, { error: 'a TP, an SL, or both' });
      if (tp != null && !(up ? tp > m.mark : tp < m.mark)) return send(400, { error: 'TP goes on the winning side of the mark' });
      if (sl != null && !(up ? sl < m.mark : sl > m.mark)) return send(400, { error: 'SL goes on the losing side of the mark' });
      if (sl != null && mine.liq.ours && (up ? sl <= mine.liq.ours : sl >= mine.liq.ours)) return send(400, { error: 'that SL is past the liquidation price: it would never be reached' });
      /* (a conditional trigger is taken off by its index in the line's conditional orders, one leg at a time; an old stop-loss one by its direction. Not yet done
         on a live line, 5 Dec 2026: whether Phoenix's id is that index is to be seen, and the rehearsal refuses the transaction if it is not) */
      const ixs = [], off = async (dir, k) => { const at = k && k.kind === 'conditional' && /^\d+$/.test(k.id || '') ? Number(k.id) : 0;
        const r = at >= 1 && at <= 191 ? await phx('/v1/ix/cancel-conditional-order', { ...where, conditionalOrderIndex: at, executionDirection: dir }) : await phx('/v1/ix/cancel-stop-loss-order', { ...where, executionDirection: dir });
        if (!r.ok) throw no(409, 'Phoenix would not take that one off', { why: 'venue', said: r.said }); ixs.push(...(Array.isArray(r.j) ? r.j : r.j.instructions || [])); };
      if (tp !== undefined && mine.tp != null) await off(up ? 'greater_than' : 'less_than', mine.stops && mine.stops.tp);
      if (sl !== undefined && mine.sl != null) await off(up ? 'less_than' : 'greater_than', mine.stops && mine.stops.sl);
      /* (Phoenix's position-conditional builder, not its stop-loss one: rehearsed against the first real position on 4 Dec 2026, the stop-loss builder's
         instruction was refused by the chain ("Stop loss order direction must oppose the position") whichever way it was asked with the closing side, and this
         one passed. Each trigger is an order on the closing side: the one met from below is `greaterTrigger`, the one met from above `lessTrigger`.) */
      if (tp != null || sl != null) { const leg = (at, kind) => ({ side: closing, triggerPrice: at, executionPrice: onGrid(at * (up ? 1 - GIVE[kind] : 1 + GIVE[kind])), orderKind: 'ioc' });
        const over = up ? (tp != null ? leg(tp, 'tp') : null) : (sl != null ? leg(sl, 'sl') : null), under = up ? (sl != null ? leg(sl, 'sl') : null) : (tp != null ? leg(tp, 'tp') : null);
        const r = await phx('/v1/ix/place-position-conditional-order', { ...where, sizePercent: 100, ...(over ? { greaterTrigger: over } : {}), ...(under ? { lessTrigger: under } : {}), ...flight }); if (!r.ok) return send(r.code === 429 ? 429 : 409, { error: 'Phoenix would not set that', why: 'venue', said: r.said }); ixs.push(...(Array.isArray(r.j) ? r.j : r.j.instructions || [])); }
      const does = { what: 'aim', s: m.s, side: mine.side, tp: tp === undefined ? mine.tp : tp, sl: sl === undefined ? mine.sl : sl, was: { tp: mine.tp, sl: mine.sl } };
      if (!ixs.length) return send(409, { error: 'there was nothing to take off', why: 'position', does });
      const txs = await made(ixs, W);
      if (!txs[0].sim.ok) return send(409, { error: 'that did not pass its rehearsal', why: 'rehearsal', does, txs: refused(txs) });
      return send(200, { does, txs: handed(txs) });
    }
    return send(404, { error: 'the trade office has no such door' });
  } catch (e) { return send(e.status || 502, { error: e.say || 'the trade office could not finish that', ...(e.extra || {}) }); }
}

export { MOST_BAIT, MOST_MOVE, placeOf };
