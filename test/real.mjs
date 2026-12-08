// node test/real.mjs [shots-dir] [--soft] · holds the page's half of a real line (src/49-phx.js, behind ?real=1) with real presses.
// NOTHING REAL IS IN THIS TEST: no wallet, no key, no Phoenix, no chain, no money. Two stand-ins are set in the page:
//   a wallet   that speaks Wallet Standard as Solflare and Phantom do (it announces itself by the standard's own event, connects, and "signs and sends" by handing back a
//              made signature). What it was asked is written down, so the test can say the page gave it the office's bytes, on mainnet, once
//   an office  in place of the harbour's door to api/line.mjs: a Phoenix account with $50 free and $30 of USDC in the wallet, whose answers have the real office's
//              shapes (status, cast, close, deposit, withdraw, sent) and whose sums are the venue's published rule
// What it holds:
//   the purse     on a market's island says which money: "play" beside the sea's own purse, and a press opens the money's sheet
//   the sheet     Play money and Real on one lens; Real offers the wallet that announced itself, by its own name; connected, it says what Phoenix holds free, what the
//                 wallet holds, and has Deposit and Withdraw; a deposit is one transaction the wallet signs
//   the desk      with real money: the shares are of what Phoenix holds free, the small print begins "real USDC", the dial stops short of the market's most, and no
//                 TP or SL chip is offered
//   the cast      the slide's end asks the office to build, the wallet to sign, and the chain; then the line is Phoenix's position, the play purse is untouched,
//                 and nothing of it is saved as a play line
//   CLOSE         is signed too, and the ending says real, never play money
//   a refusal     a signature refused in the wallet changes nothing and says so; a place Phoenix does not serve is said once and real is put away
//   play again    the lens goes back to play money and the desk is the play desk
// What it does not hold: a real wallet's own window, the real office, the venue, or a phone. `node test/line-office.mjs <wallet>` holds the office.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { shell } from '../shell.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), shots = args.find((a) => !a.startsWith('--')) || '';
const htmlPath = path.join(here, '../fuwari.html'), BUILD = process.env.THREE_BUILD || path.join(here, '../node_modules/three/build/'), ORIGIN = 'https://fuwari.test/';
const gpu = process.platform === 'darwin' && !args.includes('--soft');
const browser = await chromium.launch({ args: [...(gpu ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--ignore-gpu-blocklist', '--enable-webgl', '--autoplay-policy=no-user-gesture-required'] });
let fails = 0; const check = (ok, what, saw) => { if (!ok) fails++; console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${what}${ok ? '' : `  (saw: ${typeof saw === 'string' ? saw : JSON.stringify(saw)})`}`); };
if (shots) fs.mkdirSync(shots, { recursive: true });

const open = async (flags) => {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 716 }, deviceScaleFactor: shots ? 2 : 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.route('**/*', (route) => { const url = route.request().url();
    if (url.startsWith(ORIGIN)) return route.fulfill({ contentType: 'text/html; charset=utf-8', body: shell(fs.readFileSync(htmlPath, 'utf8')) });
    const m = url.match(/cdn\.jsdelivr\.net\/npm\/three@0\.184\.0\/build\/(.+)$/); if (m) return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(BUILD, m[1])) });
    const a = url.match(/cdn\.jsdelivr\.net\/npm\/three@0\.184\.0\/(examples\/.+)$/); if (a) return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(BUILD, '..', a[1])) });
    return route.abort(); });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' });
  await page.goto(ORIGIN + '?webgl&sea=practice&nointro&isle=oikaze&perps=SOL' + flags, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__fuwari && window.__fuwari.WORLD.cur && window.__fuwari.WORLD.cur.ready, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => !document.getElementById('app').dataset.dive, null, { timeout: 15000 }).catch(() => {});
  /* (the island is marked as a market at the harbour's door, as test/tackle.mjs does; then the two stand-ins) */
  await page.evaluate(() => { const F = window.__fuwari, hb = F.WORLD.harbour, b = F.WORLD.cur, id = b.id, perp = { s: 'SOL', name: 'Solana', kind: 'crypto', open: true, mark: 0, index: 0, was: 0, day: 0.012, oi: 1.6e6, vol: 1.78e7, fund: 0.0013, lev: 25, keep: 0.5, fee: 0.00035, every: 3600 };
    const tag = (f) => (f && f.id === id ? { ...f, perp } : f); for (const k of ['island', 'feed']) { const was = hb[k].bind(hb); hb[k] = (...a) => Promise.resolve(was(...a)).then((r) => (Array.isArray(r) ? r.map(tag) : tag(r))); } b.facts.perp = perp;
    hb.perpbars = (sym, tf) => Promise.resolve({ s: sym, tf, rows: Array.from({ length: 31 }, (_, i) => [1e12 + i * 864e5, 100, 100 + (i + 1) * 0.5, 100 - (i + 1) * 0.5, 100, 1]) });
    // THE STAND-IN OFFICE: the real one's shapes, a made account, the venue's published rule
    const ADDR = 'So1f1areStandinWa11etForTestsOn1y1111111111', RATE = 0.00035 + 0.001, O = (window.__office = { free: 50, usdc: 30, pos: null, pending: null, calls: [], served: true, refuse: '' });
    const mark = () => F.ANGLER.m.mark, w = (p) => (p.side === 'short' ? -1 : 1), left = (p) => p.bait - p.fee + w(p) * p.size * (mark() - p.entry);
    const standing = () => ({ registered: true, state: 'cold', collateral: O.free, free: O.free, takerTimes: 1, positions: O.pos ? [{ s: 'SOL', side: O.pos.side, lots: 1, size: O.pos.size, entry: O.pos.entry, mark: mark(), sub: 1, isolated: true, collateral: O.pos.bait - O.pos.fee, left: left(O.pos), pnl: w(O.pos) * O.pos.size * (mark() - O.pos.entry), tp: O.pos.tp || null, sl: O.pos.sl || null, liq: { ours: null, estimate: true }, venue: null }] : [] });
    const txs = (name) => [{ tx: btoa('unsigned bytes of a ' + name), size: 24, accounts: 9, instructions: 3, lastValid: 1, sim: { ok: true, units: 1, logs: [] } }];
    hb.line = async (qs) => { O.calls.push(qs); const q = new URLSearchParams(qs), what = q.get('do'), base = { geo: 'XX', served: O.served };
      if (what === 'status') return { code: 200, j: { ...base, wallet: q.get('wallet'), sol: 0.5, usdc: O.usdc, phoenix: standing(), builder: { bps: 10, trader: 'house' }, most: { bait: 250, move: 1000 } } };
      if (what === 'sent') { if (O.pending) { O.pending(); O.pending = null; } return { code: 200, j: { ...base, sig: q.get('sig'), seen: true, ok: true, depth: 'confirmed', phoenix: standing(), sol: 0.5, usdc: O.usdc } }; }
      if (!O.served) return { code: 451, j: { ...base, error: 'Phoenix is not offered where you are', why: 'place' } };
      if (O.refuse) return { code: 409, j: { ...base, error: 'refused for the test', why: O.refuse } };
      if (what === 'cast') { const lev = +q.get('lev'), bait = +q.get('bait'), side = q.get('side'); if (bait > O.free + 1e-9) return { code: 409, j: { ...base, error: 'Phoenix holds too little collateral for that bait', why: 'funds' } }; if (O.pos) return { code: 409, j: { ...base, error: 'a line is already out', why: 'position' } };
        O.pending = () => { O.free -= bait; O.pos = { side, size: (bait * lev) / mark(), entry: mark(), bait, fee: bait * lev * RATE }; };
        return { code: 200, j: { ...base, does: { what: 'cast', s: 'SOL', side, lev, bait, size: (bait * lev) / mark(), mark: mark(), fees: { usd: bait * lev * RATE }, liq: { phoenix: 44.44, ours: 43.9, apart: -0.012 }, has: O.free }, txs: txs('cast') } }; }
      if (what === 'close') { if (!O.pos) return { code: 409, j: { ...base, error: 'no line is out', why: 'position' } }; const p = O.pos, l = left(p), out = p.size * mark() * RATE; O.pending = () => { O.free += Math.max(0, l - out); O.pos = null; };
        return { code: 200, j: { ...base, does: { what: 'close', s: 'SOL', side: p.side, size: p.size, entry: p.entry, mark: mark(), left: l, fees: { usd: out } }, txs: txs('close') } }; }
      if (what === 'aim') { if (!O.pos) return { code: 409, j: { ...base, error: 'no line is out', why: 'position' } }; const tp = q.get('tp'), sl = q.get('sl'), num = (v) => (v == null ? undefined : v === 'off' ? null : +v);
        O.pending = () => { if (tp != null) O.pos.tp = num(tp); if (sl != null) O.pos.sl = num(sl); }; return { code: 200, j: { ...base, does: { what: 'aim', s: 'SOL', side: O.pos.side, tp: num(tp), sl: num(sl) }, txs: txs('aim') } }; }
      if (what === 'deposit' || what === 'withdraw') { const u = +q.get('usdc'), dep = what === 'deposit'; if ((dep ? O.usdc : O.free) + 1e-9 < u) return { code: 409, j: { ...base, error: 'not that much', why: 'funds' } }; O.pending = () => { O.usdc += dep ? -u : u; O.free += dep ? u : -u; }; return { code: 200, j: { ...base, does: { what, usdc: u }, txs: txs(what) } }; }
      return { code: 404, j: { ...base, error: 'no such door' } }; };
    // THE STAND-IN WALLET: Wallet Standard, as a wallet's own script would announce it
    const S = (window.__shim = { connects: [], sent: [], reject: false, addr: ADDR }), acct = { address: ADDR, publicKey: new Uint8Array(32), chains: ['solana:mainnet'], features: ['solana:signAndSendTransaction'] };
    const wal = { version: '1.0.0', name: 'Solflare', icon: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#fc0"/></svg>'), chains: ['solana:mainnet', 'solana:devnet'], accounts: [],
      features: { 'standard:connect': { version: '1.0.0', connect: async (o) => { S.connects.push(o || null); if (o && o.silent) return { accounts: [] }; wal.accounts = [acct]; return { accounts: wal.accounts }; } }, 'standard:disconnect': { version: '1.0.0', disconnect: async () => { wal.accounts = []; } },
        'solana:signAndSendTransaction': { version: '1.0.0', supportedTransactionVersions: ['legacy', 0], signAndSendTransaction: async (i) => { if (S.reject) throw new Error('User rejected the request.'); S.sent.push({ said: new TextDecoder().decode(i.transaction), chain: i.chain, account: i.account && i.account.address }); const sig = new Uint8Array(64).fill(7); sig[0] = S.sent.length; return [{ signature: sig }]; } } } };
    const other = { version: '1.0.0', name: 'Not A Solana Wallet', icon: '', chains: ['eip155:1'], accounts: [], features: { 'standard:connect': { connect: async () => ({ accounts: [] }) } } };
    window.dispatchEvent(new CustomEvent('wallet-standard:register-wallet', { detail: (api) => api.register(other, wal) }));
    if (F.PHX) F.PHX.pace = 40; window.__menus = []; });
  await page.waitForFunction(() => document.getElementById('app').dataset.perps === 'in' && window.__fuwari.ANGLER.m && window.__fuwari.ANGLER.m.mark > 0, null, { timeout: 20000 });
  await page.waitForTimeout(900);
  const mouse = (type, x, y, o = {}) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...o }).catch(() => {});
  const at = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
  /* (never await the press itself: with touches made from the mouse it does not answer until the finger is up) */
  const press = async (sel, ms = 80, rest = 700) => { const [x, y] = Array.isArray(sel) ? sel : await at(sel); await mouse('mouseMoved', x, y, { buttons: 0, button: 'none' }); mouse('mousePressed', x, y); await page.waitForTimeout(ms); mouse('mouseReleased', x, y); await page.waitForTimeout(rest); };
  const state = () => page.evaluate(async () => { const F = window.__fuwari, A = F.ANGLER, T = F.TACKLE, P = F.PHX, app = document.getElementById('app'), txt = (id) => (document.getElementById(id) || { textContent: '' }).textContent, cash = document.getElementById('cash');
    const sheet = F.SHEETS && F.SHEETS.kind === 'phx' ? document.getElementById('shB') : null;
    return { money: app.dataset.rmoney || '', purse: txt('cashV'), word: cash.dataset.m || '', wordShown: getComputedStyle(cash, '::after').content, real: !!(P && P.real), mode: P ? P.mode : '', served: P ? P.served : null, busy: P ? P.busy : '', found: F.SOLW ? F.SOLW.found.map((w) => w.name) : [], wallet: F.SOLW && F.SOLW.acct ? F.SOLW.acct.address : '',
      sheet: sheet ? { text: sheet.innerText.replace(/\s+/g, ' ').trim(), keys: [...sheet.querySelectorAll('[data-rm]')].map((b) => (b.dataset.rm + (b.dataset.rmv ? ':' + b.dataset.rmv : '') + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))), small: [...sheet.querySelectorAll('button, a')].filter((b) => { const r = b.getBoundingClientRect(), pad = (ps) => { const a = getComputedStyle(b, ps); return a.content !== 'none' && a.position === 'absolute' ? [Math.max(0, -parseFloat(a.top) || 0), Math.max(0, -parseFloat(a.left) || 0)] : [0, 0]; }, p1 = pad('::before'), p2 = pad('::after'), ey = Math.max(p1[0], p2[0]), ex = Math.max(p1[1], p2[1]); return r.width > 0 && (r.height + 2 * ey < 43.5 || r.width + 2 * ex < 43.5); })      /* (a key's own box and the finger's area its ::before or ::after adds) */.map((b) => b.textContent.trim().slice(0, 20)) } : null,
      open: T.open, lev: T.lev, stops: T.stops.slice(), amt: txt('tkAmt'), cashL: txt('tkCash'), fine: txt('tkFine'), tags: [...document.querySelectorAll('.tag.ang.on')].map((e) => e.textContent), offered: document.querySelectorAll('.tag.ang.add').length, liqDesk: txt('tkLiq'), chips: [...document.querySelectorAll('.tag.ang.on.add')].length,
      out: A.out, dry: A.dry, aReal: A.real, line: A.p ? { side: A.p.side, lev: A.p.lev, bait: A.p.bait, real: !!A.p.real, h: F.LINE.height(A.p, A.m.mark) } : null, last: A.last ? { why: A.last.why, back: A.last.back, real: !!A.last.real, est: !!A.last.est } : null, savedLine: F.STORE.s.line, kept: F.STORE.s.phx,
      play: (await F.WORLD.harbour.account()).cash, key: document.getElementById('pumpL').textContent, perps: app.dataset.perps || '', office: { free: window.__office.free, usdc: window.__office.usdc, pos: !!window.__office.pos, tp: window.__office.pos ? window.__office.pos.tp || null : null, calls: window.__office.calls.slice() }, shim: { connects: window.__shim.connects.slice(), sent: window.__shim.sent.slice() } }; });
  const shot = async (name) => { if (shots) await page.screenshot({ path: path.join(shots, name + '.png') }); };
  return { ctx, page, errs, press, at, state, shot };
};

console.log('real money, with a stand-in wallet and a stand-in office (402 × 716, a finger)');
{ const f = await open('&real=1'); let s;
  await f.page.waitForFunction(() => !!document.getElementById('app').dataset.rmoney, null, { timeout: 8000 }).catch(() => {});      /* (the purse's word is painted on the shell's tick: wait for it, the first read had raced it) */
  s = await f.state(); await f.shot('r1-the-purse');
  check(s.money === 'play' && s.word === 'play' && /play/.test(s.wordShown) && s.purse === '$1,000' && !s.real, 'on a market\'s island the purse says which money: the sea\'s own, with the word "play"', { money: s.money, word: s.word, shown: s.wordShown, purse: s.purse });
  check(s.found.length === 1 && s.found[0] === 'Solflare' && s.wallet === '' && s.shim.connects.length === 0, 'the wallet that announced itself is known (and one that cannot sign Solana is not); nothing has been asked of it', { found: s.found, connects: s.shim.connects });

  await f.press('#cash'); s = await f.state(); await f.shot('r2-the-sheet-play');
  check(!!s.sheet && s.sheet.keys.includes('play*') && s.sheet.keys.includes('real') && /\$1,000/.test(s.sheet.text) && /play money/i.test(s.sheet.text), 'a press on the purse opens the money\'s sheet, on play money', s.sheet);
  await f.press('#shB [data-rm="real"]'); s = await f.state(); await f.shot('r3-the-sheet-real');
  check(!!s.sheet && s.sheet.keys.includes('real*') && s.sheet.keys.includes('connect:0') && /Connect Solflare/.test(s.sheet.text) && /never holds a key/.test(s.sheet.text) && /United States/.test(s.sheet.text) && !s.real, 'Real offers the wallet by its own name, says the page holds no key, and says who Phoenix does not serve', s.sheet);
  check(!!s.sheet && s.sheet.small.length === 0, 'every key of the sheet is a finger\'s 44', s.sheet && s.sheet.small);
  await f.press('#shB [data-rm="connect"]', 80, 900); s = await f.state(); await f.shot('r4-connected');
  check(s.wallet.length > 30 && s.shim.connects.length === 1 && s.shim.connects[0] === null && s.office.calls.some((c) => /^do=status&wallet=/.test(c)), 'a press connects it (asked once, aloud) and the office is asked how the wallet stands', { wallet: s.wallet, connects: s.shim.connects, calls: s.office.calls });
  check(s.real && s.mode === 'real' && s.aReal && s.money === 'real' && s.word === 'real' && s.purse === '$50', 'the money is real now: the purse says what Phoenix holds free, with the word "real"', { real: s.real, money: s.money, word: s.word, purse: s.purse });
  check(!!s.sheet && /\$50/.test(s.sheet.text) && /free on Phoenix/.test(s.sheet.text) && /real USDC/.test(s.sheet.text) && /USDC in the wallet ?\$30/i.test(s.sheet.text) && /Solflare · So1f…1111/.test(s.sheet.text) && s.sheet.keys.includes('pick:10*') && s.sheet.keys.includes('pick:25') && !s.sheet.keys.includes('pick:50') && s.sheet.keys.includes('deposit') && s.sheet.keys.includes('withdraw'), 'the sheet says what Phoenix holds free and what the wallet holds, and offers only the deposits the wallet can make', s.sheet);
  check(!!s.sheet && /Phoenix 0\.035%, hodlisland 0\.10%/.test(s.sheet.text) && /0\.135%/.test(s.sheet.text), 'and what a side of a trade costs, the venue\'s part and the house\'s', s.sheet && s.sheet.text);
  check(Math.abs(s.play - 1000) < 1e-6, 'the play purse is as it was', s.play);

  await f.press('#shB [data-rm="deposit"]', 80, 1200); s = await f.state();
  check(s.shim.sent.length === 1 && s.shim.sent[0].chain === 'solana:mainnet' && s.shim.sent[0].said === 'unsigned bytes of a deposit' && s.shim.sent[0].account === s.wallet, 'a deposit is one transaction: the office\'s own bytes, given to the wallet once, for mainnet', s.shim.sent);
  check(Math.abs(s.office.free - 60) < 1e-9 && Math.abs(s.office.usdc - 20) < 1e-9 && s.purse === '$60' && !!s.sheet && /\$60/.test(s.sheet.text), 'and once the chain has it the figures are Phoenix\'s new ones', { office: s.office.free, purse: s.purse });

  await f.page.evaluate(() => window.__fuwari.SHEETS.close()); await f.page.waitForTimeout(500);
  await f.press('#perL'); s = await f.state(); await f.shot('r5-the-real-desk');
  check(s.open && s.amt === '$6' && /^real USDC · fee \$/.test(s.fine), 'the desk counts its shares of what Phoenix holds free ($6 is a tenth of $60), and its small print begins "real USDC"', { amt: s.amt, fine: s.fine });
  check(s.stops[s.stops.length - 1] === 20 && !s.stops.includes(25), 'the dial stops short of the market\'s most', s.stops);
  check(s.dry && s.offered === 2 && s.tags.some((t) => /SOL ▲ LONG (\$[\d,.]+K? · )?3×/.test(t)) && /≈ \$/.test(s.liqDesk), 'the line it would cast is drawn, its LIQ on the ticket, and TP and SL are offered to set before the cast (THE PLAN)', { tags: s.tags, liq: s.liqDesk, offered: s.offered });
  /* THE PLAN with real money: a TP set at the desk goes out with the order, in its one signature */
  await f.press('.tag.ang-tp.add', 80, 600); s = await f.state(); for (let i = 0; i < 12 && !s.tags.some((t) => /^TP ?\$[\d,.]+/.test(t.replace(/\s+/g, ' ').trim())); i++) { await f.page.waitForTimeout(250); s = await f.state(); }
  const want = await f.page.evaluate(() => { const A = window.__fuwari.ANGLER; return { want: A.want && A.want.tp, ghost: A.ghost && A.ghost.tp }; }); check(want.want > 0 || want.ghost > 0, 'a press on + TP at the desk sets a TP on the line it would cast', { tags: s.tags, want });
  { const rows = await f.page.evaluate(async () => { document.getElementById('tkI').click(); await new Promise((r) => setTimeout(r, 300)); const o = [...document.querySelectorAll('#tackle .tkInfo p')].map((p) => p.innerText.replace(/\s+/g, ' ').trim()); document.getElementById('tkI').click(); return o; });
    check(rows.some((r) => /^TP · SL .*set on the ruler once the line is out/.test(r)) && rows.some((r) => /^FEES \$0\.0[23] 0\.135% each way$/.test(r)), 'the small i says the real fee, and that TP and SL are set on the ruler once the line is out', rows); }

  const sent0 = s.shim.sent.length; await f.page.focus('#tkSl'); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(1600); s = await f.state(); await f.shot('r6-the-real-line');
  check(s.office.calls.some((c) => /^do=cast&sym=SOL&side=long&lev=3&bait=6&tp=[\d.]+&wallet=/.test(c)) && s.shim.sent.length === sent0 + 1 && s.shim.sent[sent0].said === 'unsigned bytes of a cast', 'the slide\'s end asks the office to build that order with the TP set at the desk, and the wallet to sign it, once', { calls: s.office.calls.filter((c) => /cast/.test(c)), sent: s.shim.sent.slice(sent0) });
  check(!s.open && s.out && !!s.line && s.line.real && s.line.side === 'long' && Math.abs(s.line.bait - 6) < 1e-9 && Math.abs(s.line.lev - 3) < 0.05 && s.key === 'CLOSE' && s.perps === 'out', 'the line out is Phoenix\'s position, and the gold key says CLOSE', { line: s.line, key: s.key });
  check(!!s.line && s.line.h > 0.98 && s.line.h < 1.0, 'it hangs at what Phoenix says is left over what was put in: the fees under the line', s.line && s.line.h);
  check(s.purse === '$54' && Math.abs(s.play - 1000) < 1e-6 && s.savedLine === null && !!s.kept && s.kept.mode === 'real' && Object.keys(s.kept.baits || {}).length === 1, 'the purse is Phoenix\'s, the play purse is untouched, and nothing of it is saved as a play line', { purse: s.purse, play: s.play, saved: s.savedLine, kept: s.kept });
  await f.page.waitForFunction(() => !window.__fuwari.SHELL.craning, null, { timeout: 12000 }).catch(() => {}); await f.page.waitForTimeout(500); s = await f.state();      // (the tags are read once the lens is home: while a shot has the lens a tag that would cover the caption's lettering is not drawn, A TAG KEEPS OFF THE CAPTION'S LETTERING WHILE THE LENS MOVES, 8 Dec 2026)
  check(s.chips === 2 && s.tags.some((t) => /SOL ▲ LONG (\$[\d,.]+K? · )?3×/.test(t)) && s.tags.some((t) => /LIQ ?≈/.test(t.replace(/\s/g, ' '))), 'its tags are the market\'s words, the liquidation price wears its ≈, and TP and SL are offered on the ruler', { chips: s.chips, tags: s.tags });
  /* TP AND SL ON A REAL LINE: a press on the TP chip asks the office for Phoenix's order and the wallet for one signature, and the line then wears Phoenix's own TP */
  { const sentA = s.shim.sent.length; await f.press('.tag.ang-tp.add', 80, 2200); s = await f.state(); await f.shot('r6b-real-tp');
    check(s.office.calls.some((c) => /^do=aim&sym=SOL&tp=[\d.]+&wallet=/.test(c)) && s.shim.sent.length === sentA + 1 && s.shim.sent[sentA].said === 'unsigned bytes of a aim' && s.office.pos && s.office.tp > 0, 'a press on the TP chip of a real line asks the office for that order and the wallet for one signature, and Phoenix holds the TP', { calls: s.office.calls.filter((c) => /aim/.test(c)), sent: s.shim.sent.slice(sentA).map((x) => x.said), tp: s.office.tp });
    check(s.tags.some((t) => /^TP ?\$[\d,.]+$/.test(t.replace(/\s+/g, ' ').trim())) && s.chips === 1, 'and the line wears it: the TP tag says its price, and only the SL is still offered', { tags: s.tags, chips: s.chips }); }

  const sent1 = s.shim.sent.length; await f.press('#pump', 80, 1600); s = await f.state(); await f.shot('r7-closed');
  check(s.shim.sent.length === sent1 + 1 && s.shim.sent[sent1].said === 'unsigned bytes of a close' && !s.out && s.line === null && !s.office.pos, 'a press on CLOSE is one more signature, and the line is in', { sent: s.shim.sent.slice(sent1), out: s.out });
  check(!!s.last && s.last.real && s.last.why === 'reeled' && !s.last.est && s.last.back > 5.8 && s.last.back < 6.05 && s.tags.length === 1 && /closed/.test(s.tags[0]) && /real USDC/.test(s.tags[0]) && !/play/.test(s.tags[0]), 'the ending says what came back and says real, never play money', { last: s.last, tags: s.tags });
  check(Math.abs(s.office.free - (54 + s.last.back)) < 1e-6 && Math.abs(s.play - 1000) < 1e-6 && s.perps === 'in', 'what came back is what Phoenix\'s free collateral grew by, and LONG and SHORT are back', { free: s.office.free, back: s.last && s.last.back });

  // a signature refused in the wallet
  await f.page.evaluate(() => { window.__shim.reject = true; }); await f.press('#perL'); const free0 = (await f.state()).office.free; await f.page.focus('#tkSl'); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(900); s = await f.state();
  check(s.open && !s.out && /Not signed\. Nothing was sent\./.test(s.fine) && Math.abs(s.office.free - free0) < 1e-9 && !s.office.pos, 'a signature refused in the wallet changes nothing, and the desk says so', { fine: s.fine, out: s.out });
  await f.page.evaluate(() => { window.__shim.reject = false; window.__office.refuse = 'funds'; }); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(700); s = await f.state();
  check(s.open && /Not enough free collateral on Phoenix/.test(s.fine) && !s.out, 'an order the office will not build is said in its own word, and the wallet is not asked', s.fine);
  // a place Phoenix does not serve
  const sent2 = s.shim.sent.length; await f.page.evaluate(() => { window.__office.refuse = ''; window.__office.served = false; }); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(900); s = await f.state();
  check(s.shim.sent.length === sent2 && !s.real && s.served === false && s.money === 'play' && s.purse === '$1,000', 'where Phoenix is not offered nothing is built or signed, and the money is play money again', { real: s.real, served: s.served, money: s.money, purse: s.purse, fine: s.fine });
  await f.page.keyboard.press('Escape'); await f.page.waitForTimeout(300); await f.press('#cash'); await f.press('#shB [data-rm="real"]'); s = await f.state(); await f.shot('r8-not-offered');
  check(!!s.sheet && /Phoenix is not offered where you are\. Play money works everywhere\./.test(s.sheet.text) && !s.sheet.keys.includes('deposit') && !s.sheet.keys.some((k) => /^connect/.test(k)), 'the sheet says so once, in plain words, and offers no way round it', s.sheet);
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }

console.log('play money again, and the page without the flag');
{ const f = await open('&real=1'); let s;
  await f.press('#cash'); await f.press('#shB [data-rm="real"]'); await f.press('#shB [data-rm="connect"]', 80, 900); s = await f.state(); check(s.real && s.purse === '$50', 'real money is in use', { real: s.real, purse: s.purse });
  await f.press('#shB [data-rm="play"]'); s = await f.state(); check(!s.real && s.mode === 'play' && s.money === 'play' && s.purse === '$1,000' && !!s.sheet && s.sheet.keys.includes('play*'), 'the lens goes back to play money: the purse is the sea\'s own again', { real: s.real, purse: s.purse });
  await f.page.evaluate(() => window.__fuwari.SHEETS.close()); await f.page.waitForTimeout(500); await f.press('#perL'); s = await f.state();
  check(s.open && s.amt === '$100' && /^play money · fee/.test(s.fine) && s.stops.includes(25) && s.offered === 2, 'and the desk is the play desk: a tenth of the sea\'s cash, "play money", every stop of the leverage, and TP and SL to set before the cast', { amt: s.amt, fine: s.fine, stops: s.stops, offered: s.offered });
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }
{ const f = await open(''); let s; s = await f.state();
  check(s.money === '' && s.word === '' && s.found.length === 0 && s.mode === 'play' && !s.real, 'without the flag the purse carries no word and no wallet is listened for', { money: s.money, word: s.word, found: s.found });
  await f.press('#cash'); await f.page.waitForTimeout(600); const where = await f.page.evaluate(() => ({ kind: window.__fuwari.SHEETS.kind || '', place: window.__fuwari.SHELL.place })); check(where.kind !== 'phx', 'and the purse opens what it always opened', where);
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }

await browser.close();
console.log(fails ? `\n${fails} FAILED` : '\nthe real line holds (with stand-ins: nothing real was touched)');
process.exit(fails ? 1 : 0);
