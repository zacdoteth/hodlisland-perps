// FUWARI · the desk of the line: LONG and SHORT under a finger, the console that casts, and CLOSE (src/49-tackle.js, src/49-angler.js).
//
//   node build.mjs && node test/tackle.mjs [shots-dir] [--soft]        exit code 1 if anything is not as it should be
//
// What it holds the desk to, with real presses (the mouse made into touches, as DevTools' phone view and test/press.mjs do, so the browser's own tap and long press run):
//   the pair      on a market's island LONG and SHORT stand where BUY and SELL stand, each with its arrow and its word, each a finger's 44, on one floor; BUY is away
//   a tap         on LONG opens the desk and it stays open; a held finger gets no menu; nothing has left the purse and nothing is saved
//   the picture   with the desk open the line it would cast is on the glass: the float, and the shark with his LIQ tag, above the desk; the water still on the upper golden line
//   the dial      (?lev=dial) rests at 3×; dragged to its end it is the market's most, and the shark has risen; a tap on a stop goes to that stop
//   the pump      (the default since 5 Dec 2026) one slider on the desk, the slide: leverage is its number, − and +, and the stops as marks; a press is a stop and a stroke,
//                 held it pumps to the most and stops, − lets air out, no menu under a held finger
//   the money     10% of your cash to begin with; a share key sets that share; the pencil opens the keypad and what is typed is the amount
//   which way     the lens turns the line to SHORT, and the float's tag says so with its arrow
//   the small i   the order in figures (collateral, size, LIQ, the thirty days, fees, funding; what TP and SL would pay and cost once either is set) in the keys' place,
//                 the slide still under it
//   TP and SL     each is offered as a chip on its own level; a press sets it there, and the crab or the coin is on the glass; a finger slides it along the ruler and it
//                 stops short of the shark; what the desk has set goes out with the cast; brought back to the float it says "off" and is taken off
//   30 days       the small print counts, from the market's daily bars, the days whose own move was as far as the liquidation price now is: none at 3×, most of them at the
//                 market's most, and the count follows the dial (the bars here are thirty made ones whose reach is known: day n went n half-percents each way)
//   the slide     a thumb resting on the knob gets no menu; slid to its end the line is cast: the bait leaves the purse, the desk is away, the gold key says CLOSE
//   CLOSE         pressed with a finger: the line is in, the purse has what the rules hand back, the ending is said once with "play money", and the pair is back
//   the way out   the x puts the desk away with nothing changed, and so does Escape
//   a mouse       on a wide window opens the desk with a click and keeps its right-click
//   the take      (the default picture since 5 Dec 2026, the line is you) LONG brings the desk's lens in on you at the pump, the x sends it home, and the slide hands it to
//                 the buy's take: it stays on you as you leave the planks, and ends on the reveal, the line with the shark on the glass under you. The runs above hold
//                 the fishing picture (?line=fish)
//   the corner    on a wide window the desk is a plate in the corner LONG and SHORT are pressed in, where a sheet stands (24 px from the right and the foot, 420 wide with its
//                 rim, grown as the sheets grow on a big window); the shark and the line's tags are clear of it; the line does not move when it casts; at 1000 × 700 the
//                 same, and the rail's keys are clear of it; at 768 × 1024 the desk is the phone's, at the foot, and the line it would cast is on the glass above it
// The page here has no office and no venue: one island of the sample sea is marked as a market where the page gets its facts (the harbour's door), and the line's
// mark is the sample sea's made-up SOL (?perps=SOL). What the live venue's marks and a real phone do is not held here. GPU on a Mac by default, as test/press.mjs.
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

const open = async (finger, w, h, more = '') => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: shots ? 2 : 1, hasTouch: finger, isMobile: finger });
  const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.route('**/*', (route) => { const url = route.request().url();
    if (url.startsWith(ORIGIN)) return route.fulfill({ contentType: 'text/html; charset=utf-8', body: shell(fs.readFileSync(htmlPath, 'utf8')) });
    const m = url.match(/cdn\.jsdelivr\.net\/npm\/three@0\.184\.0\/build\/(.+)$/); if (m) return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(BUILD, m[1])) });
    const a = url.match(/cdn\.jsdelivr\.net\/npm\/three@0\.184\.0\/(examples\/.+)$/); if (a) return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(BUILD, '..', a[1])) });
    return route.abort(); });
  const cdp = await ctx.newCDPSession(page);
  if (finger) await cdp.send('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' });
  await page.goto(ORIGIN + '?webgl&sea=practice&nointro&isle=oikaze&perps=SOL' + more, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__fuwari && window.__fuwari.WORLD.cur && window.__fuwari.WORLD.cur.ready, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => document.getElementById('app').dataset.crane === undefined, null, { timeout: 15000 }).catch(() => {});      /* (THE KEYS COME LAST: LONG and SHORT wait for the landing, as a person does) */
  await page.waitForFunction(() => !document.getElementById('app').dataset.dive, null, { timeout: 15000 }).catch(() => {});
  /* (the island is marked as a market where the page gets its facts, at the harbour's door, so every reading of it says so) */
  await page.evaluate(() => { const F = window.__fuwari, hb = F.WORLD.harbour, b = F.WORLD.cur, id = b.id, perp = { s: 'SOL', name: 'Solana', kind: 'crypto', open: true, mark: 0, index: 0, was: 0, day: 0.012, oi: 1.6e6, vol: 1.78e7, fund: 0.0013, lev: 25, keep: 0.5, fee: 0.00035, every: 3600 };
    const tag = (f) => (f && f.id === id ? { ...f, perp } : f); for (const k of ['island', 'feed']) { const was = hb[k].bind(hb); hb[k] = (...a) => Promise.resolve(was(...a)).then((r) => (Array.isArray(r) ? r.map(tag) : tag(r))); } b.facts.perp = perp;
    /* (thirty whole days of made bars and one still being made: day n opened at 100 and went n half-percents up and down, so how many reached a given distance is known) */
    hb.perpbars = (sym, tf) => Promise.resolve({ s: sym, tf, rows: Array.from({ length: 31 }, (_, i) => [1e12 + i * 864e5, 100, 100 + (i + 1) * 0.5, 100 - (i + 1) * 0.5, 100, 1]) });
    window.__menus = []; addEventListener('contextmenu', (e) => window.__menus.push({ on: e.target.id || e.target.tagName, kept: !e.defaultPrevented })); });
  await page.waitForFunction(() => document.getElementById('app').dataset.perps === 'in' && window.__fuwari.ANGLER.m && window.__fuwari.ANGLER.m.mark > 0, null, { timeout: 20000 });
  await page.waitForTimeout(900);
  const mouse = (type, x, y, o = {}) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...o }).catch(() => {});
  const at = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
  const settle = async (sel) => { let last = ''; for (let i = 0; i < 40; i++) { const r = await page.evaluate((q) => { const e = document.querySelector(q); if (!e) return ''; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width].map(Math.round).join(','); }, sel); if (r && r === last) return; last = r; await page.waitForTimeout(80); } };
  /* (never await the press itself: with touches made from the mouse it does not answer until the finger is up) */
  const press = async (sel, ms = 80) => { const [x, y] = Array.isArray(sel) ? sel : await at(sel); await mouse('mouseMoved', x, y, { buttons: 0, button: 'none' }); mouse('mousePressed', x, y); await page.waitForTimeout(ms); mouse('mouseReleased', x, y); await page.waitForTimeout(700); };
  const drag = async (from, to, rest = 250) => { const [x0, y0] = from, [x1, y1] = to; await mouse('mouseMoved', x0, y0, { buttons: 0, button: 'none' }); mouse('mousePressed', x0, y0); await page.waitForTimeout(rest);
    for (let i = 1; i <= 20; i++) { mouse('mouseMoved', x0 + ((x1 - x0) * i) / 20, y0 + ((y1 - y0) * i) / 20); await page.waitForTimeout(16); } mouse('mouseReleased', x1, y1); await page.waitForTimeout(900); };
  const state = () => page.evaluate(async () => { const F = window.__fuwari, A = F.ANGLER, T = F.TACKLE, app = document.getElementById('app'), R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, vis = (e) => !!e && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
    const tags = [...document.querySelectorAll('.tag.ang.on')].map((e) => e.textContent), liqTag = document.querySelector('.tag.ang-liq.on');
    return { perps: app.dataset.perps || '', open: T.open, side: T.side, lev: T.lev, typed: T.typed, pad: T.pad, amt: (document.getElementById('tkAmt') || { textContent: '' }).textContent, liq: (document.getElementById('tkLiq') || { textContent: '' }).textContent, fine: (document.getElementById('tkFine') || { textContent: '' }).textContent,
      slideOff: !!(document.getElementById('tkSl') && document.getElementById('tkSl').classList.contains('off')), slideWords: (document.getElementById('tkSlT') || { textContent: '' }).textContent,
      out: A.out, dry: A.dry, line: A.p ? { side: A.p.side, lev: A.p.lev, bait: A.p.bait } : null, last: A.last ? { why: A.last.why, back: A.last.back } : null, saved: F.STORE.s.line, shark: A.parts ? A.parts.sharks.some((s) => s.visible) : false, sharkY: A.see.sharkY, mood: A.mood, tags, liqTag: R(liqTag),
      cash: (await F.WORLD.harbour.account()).cash, desk: R(document.getElementById('tackle')), longKey: vis(document.getElementById('perL')) ? R(document.getElementById('perL')) : null, shortKey: vis(document.getElementById('perS')) ? R(document.getElementById('perS')) : null,
      buy: vis(document.getElementById('pump')) ? R(document.getElementById('pump')) : null, buyWord: document.getElementById('pumpL').textContent, capShown: vis(document.getElementById('cap')), waterY: A.waterY(), H: F.KANTOKU.H, W: F.KANTOKU.W, rod: F.HERO.rodOn, fr: A.fr, hero: { state: F.HERO.state, bal: F.HERO.balOn, radT: F.HERO.radT, y: F.HERO.pos.y }, lineOn: !!F.VERBS.line, deskOn: !!F.VERBS.lineDeskOn,
      risk: (T.risk || []).map((k) => Math.round(k * 30)), marks: [...document.querySelectorAll('#tkDots i')].map((e) => [e.classList.contains('risk') ? 1 : 0, Math.round(e.getBoundingClientRect().height * 10) / 10]), endRed: [...document.querySelectorAll('#tkDots b')].map((e) => e.classList.contains('risk')) }; });
  const menus = () => page.evaluate(() => window.__menus), noMenus = () => page.evaluate(() => { window.__menus = []; });
  const shot = async (name) => { if (shots) await page.screenshot({ path: path.join(shots, name + '.png') }); };
  return { ctx, page, errs, press, drag, at, settle, state, menus, noMenus, shot };
};

/* (where things stand on the glass, for the wide windows: the desk's plate with its rim, the float, the shark's whole body as drawn, the line's tags, the rail's lowest key) */
const geo = (f) => f.page.evaluate(() => { const F = window.__fuwari, A = F.ANGLER, K = F.KANTOKU, R = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom }; }, vis = (e) => !!e && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0;
  const dk = document.getElementById('tackle'), z = parseFloat(getComputedStyle(document.getElementById('app')).getPropertyValue('--z')) || 1, rim = 16 * z, d = vis(dk) ? R(dk) : null, pj = {};
  const plate = d && { left: d.x - rim, top: d.y - rim, right: Math.round(innerWidth - d.r - rim), foot: Math.round(innerHeight - d.b - rim), w: Math.round(d.r - d.x + 2 * rim), want: Math.round(420 * z), z };
  const S = A.see, W = A.where; let float = null; if (S.knotY) { K.project(S.colX, S.knotY, W.NEAR_Z, pj); float = [Math.round(pj.x), Math.round(pj.y)]; }
  let shark = null; const sh = A.parts && A.parts.sharks.find((o) => o.visible); if (sh) { sh.updateWorldMatrix(true, true); const v = sh.position.clone(), b = { x: 1e9, y: 1e9, r: -1e9, b: -1e9 };
    sh.traverse((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const q = o.geometry.boundingBox; for (const x of [q.min.x, q.max.x]) for (const y of [q.min.y, q.max.y]) for (const zz of [q.min.z, q.max.z]) { v.set(x, y, zz).applyMatrix4(o.matrixWorld); K.project(v.x, v.y, v.z, pj); b.x = Math.min(b.x, pj.x); b.r = Math.max(b.r, pj.x); b.y = Math.min(b.y, pj.y); b.b = Math.max(b.b, pj.y); } });
    shark = Object.fromEntries(Object.entries(b).map(([k, n]) => [k, Math.round(n)])); }
  const tags = [...document.querySelectorAll('.tag.ang.on')].map(R), keys = [...document.querySelectorAll('#rail > *')].filter(vis).map(R), rail = keys.length ? { b: Math.max(...keys.map((k) => k.b)) + 13 } : null;      /* (+13: the search key's word hangs under it) */
  return { W: innerWidth, H: innerHeight, desk: d, plate, float, shark, tags, rail }; });
const inCorner = (g) => !!g.plate && Math.abs(g.plate.right - 24) <= 1 && Math.abs(g.plate.foot - 24) <= 1 && Math.abs(g.plate.w - g.plate.want) <= 1;
const clearOf = (g) => !!g.plate && !!g.shark && g.shark.r + 8 <= g.plate.left && g.tags.every((t) => t.r <= g.plate.left || t.b <= g.plate.top);

console.log('a finger on a phone (402 × 716; the mouse becomes touches)');
{ const f = await open(true, 402, 716, '&line=fish&lev=dial'); let s, m;      /* (the fishing picture and the dial, as they were: ?line=fish, ?lev=dial) */
  await f.page.waitForFunction(() => ['perL', 'perS'].every((id) => { const e = document.getElementById(id); return e && !(e.getAnimations && e.getAnimations().some((a) => a.playState === 'running')); }), null, { timeout: 6000 }).catch(() => {});      /* (the pair pops up last, a beat apart: measured once it has landed, THE KEYS COME LAST. One run in four had read them mid-pop) */
  s = await f.state(); await f.shot('1-the-pair');
  check(!!s.longKey && !!s.shortKey && !s.buy, 'LONG and SHORT stand on a market\'s island, and BUY is away', { long: s.longKey, short: s.shortKey, buy: s.buy });
  check(!!s.longKey && !!s.shortKey && Math.min(s.longKey.w, s.longKey.h, s.shortKey.w, s.shortKey.h) >= 44 && Math.abs(s.longKey.b - s.shortKey.b) < 0.5 && s.shortKey.r < s.longKey.x && Math.abs(s.longKey.w - s.shortKey.w) < 0.5, 'each is a finger\'s 44, the two one size on one floor, SHORT then LONG', { long: s.longKey, short: s.shortKey });
  { const words = await f.page.evaluate(() => [document.getElementById('perS').innerText.replace(/\s+/g, ' ').trim(), document.getElementById('perL').innerText.replace(/\s+/g, ' ').trim()]); check(words[0] === '▼ SHORT' && words[1] === '▲ LONG', 'each wears its arrow and its word', words); }
  check(!s.open && !s.out && !s.dry && s.saved === null && Math.abs(s.cash - 1000) < 1e-6, 'before a press: no desk, no line, the purse whole', { open: s.open, out: s.out, cash: s.cash });

  await f.press('#perL', 80); s = await f.state(); await f.shot('2-the-desk-at-3x');
  check(s.open && s.perps === 'desk' && s.side === 'long', 'a tap on LONG opens the desk, and it stays open', { open: s.open, perps: s.perps, side: s.side });
  check(s.lev === 3 && /^3×/.test(await f.page.evaluate(() => document.getElementById('tkKn').textContent)), 'the dial rests at 3×', s.lev);
  check(s.amt === '$100', 'the collateral begins at a tenth of your cash', s.amt);
  check(s.dry && !s.out && s.shark && !!s.liqTag && s.tags.some((t) => /SOL ▲ LONG (\$[\d,.]+K? · )?3×/.test(t)) && s.tags.some((t) => /LIQ≈ ?\$/.test(t.replace(/\s/g, ''))), 'the line it would cast is on the glass: the float\'s tag, and the shark with his LIQ', { dry: s.dry, shark: s.shark, tags: s.tags });
  check(Math.abs(s.cash - 1000) < 1e-6 && s.saved === null, 'nothing has left the purse and nothing is saved', { cash: s.cash, saved: s.saved });
  check(!!s.liqTag && !!s.desk && s.liqTag.b <= s.desk.y + 1, 'the shark\'s tag stands above the desk', { tag: s.liqTag, desk: s.desk });
  { await f.page.waitForTimeout(2600); const w = await f.state(); { const [B, dT] = await f.page.evaluate(() => [window.__fuwari.ANGLER.band || [0, 1], window.__fuwari.ANGLER.deskTop || 0]), bb = dT > 0 ? Math.min(B[1], (dT - 30) / w.H) : B[1], g = (B[0] + (bb - B[0]) / (1.618034 * 1.618034)) * w.H;      /* (down to the desk's top where it stands) */ check(Math.abs(w.waterY - g) < 2, 'once the lens has come to rest the water is on the upper golden line of the free glass (under the top row, over the caption)', { waterY: w.waterY, golden: g, band: B }); } check(!!w.liqTag && w.liqTag.b <= w.desk.y + 1, 'and the shark\'s tag is above the desk there too', { tag: w.liqTag, desk: w.desk }); }
  check(!s.capShown && s.rod === true, 'the caption has made room, and he is at the rod', { cap: s.capShown, rod: s.rod });
  check(/LIQ/.test(s.liq) && /≈/.test(s.liq) && /▼/.test(s.liq) && /play money/.test(s.fine) && /fee \$/.test(s.fine), 'the desk says the liquidation price with ≈ and how far off it is; the small print says play money and the fee', { liq: s.liq, fine: s.fine });
  check(/0 of 30 days hit LIQ/.test(s.fine), 'and that at 3× no day of the last thirty moved as far as the liquidation price is', s.fine);
  /* (the made days: day n moved n half-percents each way, so from the dial's stops 1 to 25 the days that reach a long's liquidation price are known, 14 of them at 10× and 26 at 25×) */
  { const r = s.risk, mk = s.marks, n = r.length; check(n === 14 && r[0] === 0 && r[2] === 0 && r[9] === 14 && r[n - 1] === 26 && r.every((v, i) => i === 0 || v >= r[i - 1]), 'the dial knows, stop by stop, how many of the thirty days would have reached the liquidation price', r);
    check(mk.length === n - 2 && mk.every(([red, h], i) => (r[i + 1] > 0) === (red === 1) && (red ? h > 4.5 && h <= 20.5 : Math.abs(h - 4) < 0.6)) && mk.every(([, h], i) => i === 0 || h >= mk[i - 1][1] - 0.01) && mk[mk.length - 1][1] > mk.find(([red]) => red)[1] + 3, 'and draws it: a dot where none would, a red bar where some would, taller with every day more', mk);
    check(s.endRed.length === 2 && s.endRed[0] === false && s.endRed[1] === true, 'the last stop\'s own figure is red too, and 1× is not', s.endRed); }
  { const keys = await f.page.evaluate(() => [...document.querySelectorAll('#tackle button, #tkLev, #tkSk')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(); return { k: e.dataset.tk || e.id, w: Math.round(r.width), h: Math.round(r.height) }; })); const small = keys.filter((k) => k.w < 44 || k.h < 44); check(keys.length >= 9 && !small.length, 'every key of the desk is a finger\'s 44', small.length ? small : keys.length); }
  { const fits = await f.page.evaluate(() => { const r = document.getElementById('tackle').getBoundingClientRect(); return { l: r.left, r: innerWidth - r.right, b: innerHeight - r.bottom, over: [...document.querySelectorAll('#tackle *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible' && e.id !== 'tkFine').map((e) => e.id || e.className) }; }); check(fits.l >= 15 && fits.r >= 15 && fits.b >= 9 && !fits.over.length, 'the desk stands inside the glass and nothing in it is cut', fits); }

  // the dial
  const y0 = s.sharkY, liq0 = s.liq, fr0 = s.fr; { const [kx, ky] = await f.at('#tkKn'), r = await f.page.evaluate(() => { const b = document.getElementById('tkLev').getBoundingClientRect(); return b.right - 6; }); await f.drag([kx, ky], [r, ky]); }
  s = await f.state(); await f.shot('3-the-desk-at-25x');
  check(s.lev === 25, 'dragged to its end, the dial is the market\'s most', s.lev);
  check(/26 of 30 days hit LIQ/.test(s.fine), 'and the small print counts the days that would have reached it there (26 of these 30)', s.fine);
  check(s.sharkY > y0 + 1 && s.liq !== liq0 && s.mood >= 1 && s.tags.some((t) => /LONG (\$[\d,.]+K? · )?25×/.test(t)), 'and the shark has risen, awake, with a nearer price', { before: y0, after: s.sharkY, mood: s.mood, liq: s.liq });
  check(!!s.liqTag && !!s.desk && s.liqTag.b <= s.desk.y + 1, 'he is still above the desk', { tag: s.liqTag, desk: s.desk });
  check(Math.abs(fr0 - 0.7) < 0.02 && s.fr > fr0 * 1.4 && s.fr < fr0 * 1.6, 'and the float has taken the air: half as big again at 25× as at 3×', { at3: fr0, at25: s.fr });
  { const x10 = await f.page.evaluate(() => { const T = window.__fuwari.TACKLE, b = document.getElementById('tkLev').getBoundingClientRect(), i = T.stops.indexOf(10); return [b.left + 25 + (b.width - 50) * (i / (T.stops.length - 1)), b.top + b.height / 2]; }); await f.press(x10, 80); s = await f.state(); check(s.lev === 10, 'a tap on a stop takes the dial to that stop', s.lev); check(/14 of 30 days hit LIQ/.test(s.fine), 'and the count follows the dial (14 of 30 at 10×)', s.fine); }

  // the money
  await f.press('#tackle [data-tkv="0.25"]', 80); s = await f.state(); check(s.amt === '$250', 'a share key sets that share of your cash', s.amt);
  await f.press('#tackle .tkLad .pen', 80); s = await f.state(); check(s.pad === true, 'the pencil opens the keypad', s.pad);
  await f.press('#tackle [data-tkv="4"]', 80); await f.press('#tackle [data-tkv="2"]', 80); s = await f.state(); check(s.amt === '$42', 'what is typed is the amount', s.amt); await f.shot('4-the-keypad');
  await f.press('#tackle [data-tk="ok"]', 80); s = await f.state(); check(s.pad === false && s.amt === '$42' && !s.slideOff, 'OK puts the keypad away and keeps the amount', { pad: s.pad, amt: s.amt });

  // the small i: the order in figures, in the keys' place, with the slide still under it
  await f.press('#tkI', 80); { const d = await f.page.evaluate(() => { const r = document.getElementById('tackle'), vis = (q) => { const e = r.querySelector(q); return !!e && e.getBoundingClientRect().height > 0; }; return { on: r.dataset.tki !== undefined, rows: [...r.querySelectorAll('.tkInfo p')].map((p) => p.innerText.replace(/\s+/g, ' ').trim()), slide: vis('.slide'), keys: vis('.tkLad'), dial: vis('.tkLev'), top: r.getBoundingClientRect().top }; }); await f.shot('4b-the-small-i');
    check(d.on && d.rows.length === 6 && /^COLLATERAL \$42$/.test(d.rows[0]) && /^SIZE \$420 /.test(d.rows[1]) && /^LIQ ≈ \$.+▼/.test(d.rows[2]) && /^30 DAYS a day reached LIQ on 14 of 30$/.test(d.rows[3]) && /^FEES \$.+each way$/.test(d.rows[4]) && /^FUNDING \+0\.00\d\d%\/h you pay \$0\.1\d a day$/.test(d.rows[5]), 'the small i says the order in figures: collateral, size, LIQ, the thirty days, fees, and funding as what a day of it costs', d.rows);
    check(d.slide && !d.keys && !d.dial, 'in the keys\' place, with the slide still under it', d); }
  await f.press('#tkI', 80); s = await f.state(); check(!(await f.page.evaluate(() => document.getElementById('tackle').dataset.tki !== undefined)) && s.amt === '$42' && s.lev === 10, 'pressed again, the keys are back as they were', { amt: s.amt, lev: s.lev });

  // which way
  await f.press('#tackle [data-tk="short"]', 80); s = await f.state(); await f.shot('5-short');
  check(s.side === 'short' && s.tags.some((t) => /SOL ▼ SHORT (\$[\d,.]+K? · )?10×/.test(t)) && /▲/.test(s.liq) && /short/i.test(s.slideWords), 'the lens turns the line to SHORT: the float\'s tag, the price over the mark, the slide\'s words', { side: s.side, tags: s.tags, liq: s.liq, slide: s.slideWords });

  // TP and SL, on the glass: the chips that offer them, a press, a slide along the ruler
  { const line = () => f.page.evaluate(() => { const F = window.__fuwari, A = F.ANGLER, L = F.LINE, p = A.p && A.p.open ? A.p : A.ghost, R = (q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: e.textContent, add: e.classList.contains('add'), on: e.classList.contains('on') }; };
      return { tp: p ? p.tp : null, sl: p ? p.sl : null, entry: p ? p.entry : 0, shark: p ? L.shark(p) : 0, want: A.want, tpTag: R('.tag.ang-tp'), slTag: R('.tag.ang-sl'), crab: A.parts.crab.visible, coin: A.parts.coin.visible, slH: p && p.sl != null ? L.height(p, p.sl) : null, deep: p ? L.deep(p) : 0 }; });
    let l = await line(); check(!!l.tpTag && !!l.slTag && l.tpTag.on && l.slTag.on && l.tpTag.add && l.slTag.add && /＋\s*TP/.test(l.tpTag.t) && /＋\s*SL/.test(l.slTag.t) && l.tp === null && l.sl === null && !l.crab && !l.coin, 'with nothing set, TP and SL are each offered as a chip on its own level', { tp: l.tpTag, sl: l.slTag });
    await f.press([l.slTag.x, l.slTag.y], 80); l = await line(); await f.shot('5b-the-crab');
    check(l.sl !== null && l.sl > l.entry && l.sl < l.shark && l.crab && !l.slTag.add && /^SL\$/.test(l.slTag.t.replace(/\s/g, '')), 'a press on ＋ SL sets the stop: the crab is on the glass between the float and the shark', { sl: l.sl, entry: l.entry, shark: l.shark, tag: l.slTag });
    const sl0 = l.sl; await f.drag([l.slTag.x, l.slTag.y], [l.slTag.x, l.slTag.y + 26]); l = await line(); check(l.sl > sl0 && l.sl < l.shark, 'a finger slides him along the ruler, and the price follows', { before: sl0, after: l.sl, shark: l.shark });
    await f.drag([l.slTag.x, l.slTag.y], [l.slTag.x, l.slTag.y + 300]); l = await line(); check(l.sl !== null && l.sl < l.shark && l.slH > l.deep, 'slid past the shark, he stops short of him', { sl: l.sl, shark: l.shark, slH: l.slH, deep: l.deep });
    await f.page.evaluate(() => { const T = window.__fuwari.TACKLE; T.lev = 25; T.paint(); }); await f.page.waitForTimeout(500); l = await line(); check(l.sl === null || (l.sl < l.shark && l.slH > l.deep), 'and when the dial brings the shark up, the crab is never left past him', { sl: l.sl, shark: l.shark });
    await f.page.evaluate(() => { const T = window.__fuwari.TACKLE; T.lev = 10; T.paint(); }); await f.page.waitForTimeout(2600); }

  // a held finger, then the slide
  await f.noMenus(); await f.press('#tackle .tkSeg [data-tk="short"]', 1500); m = await f.menus(); check(!m.some((x) => x.kept), 'a finger held on the desk gets no menu', m);
  if (gpu) { await f.settle('#tkSk'); await f.noMenus(); const [x, y] = await f.at('#tkSk'), r = await f.page.evaluate(() => document.getElementById('tkSl').getBoundingClientRect().right - 16); await f.drag([x, y], [r, y], 900); await f.page.waitForTimeout(900); s = await f.state(); m = await f.menus(); await f.shot('6-cast');
    check(!m.some((x) => x.kept), 'a thumb resting on the slide gets no menu', m);
    check(!s.open && s.out && !!s.line && s.line.side === 'short' && s.line.lev === 10 && Math.abs(s.line.bait - 42) < 1e-6, 'slid to its end, the line is cast as the desk said', { open: s.open, out: s.out, line: s.line });
    { const q = () => f.page.evaluate(() => { const A = window.__fuwari.ANGLER, L = window.__fuwari.LINE, p = A.p, R = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: e.textContent, add: e.classList.contains('add') }; }; return p ? { tp: p.tp, sl: p.sl, entry: p.entry, shark: L.shark(p), saved: window.__fuwari.STORE.s.line.ps[0], tpTag: R('.tag.ang-tp.on'), slTag: R('.tag.ang-sl.on'), floatY: window.__fuwari.KANTOKU.fracOf(window.__fuwari.skyHeight(L.height(p, A.m.mark))) * window.__fuwari.KANTOKU.H } : null; });
      let l = await q(); check(!!l && l.sl !== null && l.sl > l.entry && l.sl < l.shark && l.tp === null && l.saved.sl === l.sl, 'the stop the desk had set went out with the line, and is saved with it', l && { sl: l.sl, tp: l.tp });
      await f.press([l.tpTag.x, l.tpTag.y], 80); l = await q(); check(l.tp !== null && l.tp < l.entry && !l.tpTag.add && l.saved.tp === l.tp, 'with the line out, a press on ＋ TP sets the take profit (under the mark, for a short)', { tp: l.tp, entry: l.entry });
      await f.drag([l.tpTag.x, l.tpTag.y], [l.tpTag.x, l.floatY + 5]); l = await q(); check(l.tp === null && l.tpTag.add && l.saved.tp === null, 'brought back to the float and let go, it is taken off', { tp: l.tp, tag: l.tpTag }); }
    check(Math.abs(s.cash - 958) < 1e-6 && !!s.saved, 'the bait has left the purse, and the line is saved', { cash: s.cash, saved: !!s.saved });
    check(s.perps === 'out' && !!s.buy && s.buyWord === 'CLOSE' && !s.longKey && !s.shortKey && s.capShown, 'the desk is away, the caption is back, and the gold key says CLOSE', { perps: s.perps, word: s.buyWord, long: s.longKey });

    // CLOSE, with a finger
    await f.noMenus(); await f.press('#pump', 80); await f.page.waitForTimeout(700); { const d = await f.page.evaluate(() => ({ open: window.__fuwari.TACKLE.open, mode: window.__fuwari.TACKLE.mode, part: window.__fuwari.TACKLE.part })); check(d.open && d.mode === 'close' && d.part === 1, 'a press on CLOSE opens the desk on the line, resting on ALL', d); }
    await f.page.focus('#tkSl'); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(1200); s = await f.state(); m = await f.menus(); await f.shot('7-closed');
    check(!s.out && s.line === null && !!s.last && s.last.why === 'reeled' && s.saved === null, 'and the slide reels the whole line in', { out: s.out, last: s.last, saved: s.saved });
    check(!!s.last && Math.abs(s.cash - (958 + s.last.back)) < 0.005 && s.last.back > 30 && s.last.back < 54, 'the purse has what the rules hand back, and no more', { cash: s.cash, back: s.last && s.last.back });
    check(s.tags.length === 1 && /closed/.test(s.tags[0]) && /play money/.test(s.tags[0]), 'the ending is said once, with "play money"', s.tags);
    check(s.perps === 'in' && !!s.longKey && !!s.shortKey && !s.buy, 'and LONG and SHORT are back', { perps: s.perps, buy: s.buy }); }
  else console.log('  skip  the slide and CLOSE  (a software renderer blocks the page between frames and the drag arrives as a tap; run it on a GPU)');

  // THE CARD AFTER THE CLOSE (40-shell.js): when a line ends the result card comes up, as a sale's does in the trenches, and DONE puts it away
  if (s.last) { const cd = await f.page.waitForFunction(() => { const c = document.getElementById('card'); return c && !c.hidden ? { poster: c.classList.contains('poster'), img: !!c.querySelector('img#shot'), alt: (c.querySelector('img#shot') || {}).alt || '', text: c.innerText.replace(/\s+/g, ' ') } : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue(), () => null);
    check(!!cd && ((cd.poster && cd.img && /closed/i.test(cd.alt) && /Share/.test(cd.text)) || (/closed/i.test(cd.text) && /back/.test(cd.text))), 'the result comes up after the close by itself: the postcard, with Share (THE POSTCARD COMES BY ITSELF)', cd); if (cd) { await f.press(cd.poster ? '#card [data-c="done"]' : '#card [data-c="done"]', 80); await f.page.waitForTimeout(600); } }
  // the way out
  await f.press('#perS', 80); s = await f.state(); const cashIn = s.cash; check(s.open && s.side === 'short', 'a tap on SHORT opens the desk on SHORT', { open: s.open, side: s.side });
  await f.press('#tackle [data-tk="x"]', 80); s = await f.state(); check(!s.open && !s.out && !s.dry && s.perps === 'in' && Math.abs(s.cash - cashIn) < 1e-6 && s.capShown, 'the x puts the desk away with nothing changed', { open: s.open, dry: s.dry, cash: s.cash });
  await f.press('#perL', 80); await f.page.keyboard.press('Escape'); await f.page.waitForTimeout(500); s = await f.state(); check(!s.open && s.perps === 'in', 'and so does Escape', { open: s.open });
  await f.noMenus(); await f.press('#perL', 1500); m = await f.menus(); s = await f.state(); check(!m.some((x) => x.kept) && s.open, 'a finger held on LONG gets no menu, and the desk opens when it lifts', { menus: m, open: s.open });
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }

console.log('a mouse on a wide window (1440 × 900)');
{ const f = await open(false, 1440, 900, '&line=fish'); let s;
  s = await f.state(); await f.shot('8-wide-the-pair'); check(!!s.longKey && !!s.shortKey && !s.buy, 'LONG and SHORT stand there too', { long: s.longKey, short: s.shortKey });
  await f.page.click('#perL'); await f.page.waitForTimeout(1600); s = await f.state(); await f.shot('9-wide-the-desk');
  check(s.open && s.dry && s.shark && s.lev === 3, 'a click on LONG opens the desk, with the shark on the glass', { open: s.open, dry: s.dry, shark: s.shark });
  let g = await geo(f); check(inCorner(g), 'the desk stands in the corner LONG and SHORT were pressed in, edge for edge where a sheet stands (24 px from the right and the foot, 420 wide with its rim, grown as the sheets grow)', g.plate);
  check(clearOf(g), 'the shark and the line\'s tags stand clear of the desk', { shark: g.shark, tags: g.tags, plate: g.plate });
  const x0 = g.float && g.float[0];
  /* (TP with a mouse: on a wide window the tags stand to the left of the column; a click on the chip sets it, a drag moves it, as a finger does on a phone) */
  { const line = () => f.page.evaluate(() => { const F = window.__fuwari, A = F.ANGLER, p = A.p && A.p.open ? A.p : A.ghost, R = (q) => { const e = document.querySelector(q); if (!e || !e.classList.contains('on')) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, t: e.textContent, add: e.classList.contains('add') }; }; return { tp: p ? p.tp : null, entry: p ? p.entry : 0, tpTag: R('.tag.ang-tp'), coin: A.parts.coin.visible }; });
    let l = await line(); check(!!l.tpTag && l.tpTag.add && l.tp === null, 'on a wide window TP is offered as a chip too', l.tpTag);
    if (l.tpTag) { await f.press([l.tpTag.x, l.tpTag.y], 80); l = await line(); check(l.tp !== null && l.tp > l.entry && l.coin && !!l.tpTag && !l.tpTag.add, 'a mouse click on ＋ TP sets the take profit: the coin is on the glass', { tp: l.tp, entry: l.entry, tag: l.tpTag });
      const tp0 = l.tp; if (l.tpTag) { await f.drag([l.tpTag.x, l.tpTag.y], [l.tpTag.x, l.tpTag.y - 40]); l = await line(); await f.shot('9a-wide-tp'); check(l.tp > tp0, 'a mouse drags it up the ruler, and the price follows', { before: tp0, after: l.tp }); } } }
  await f.page.focus('#tkLev'); for (let i = 0; i < 4; i++) await f.page.keyboard.press('ArrowRight'); await f.page.waitForTimeout(500); s = await f.state(); check(s.lev === 7, 'the arrow keys turn the dial a stop at a time', s.lev);
  await f.page.keyboard.press('Escape'); await f.page.waitForTimeout(400);
  await f.noMenus(); await f.page.click('#perL', { button: 'right' }); await f.page.waitForTimeout(400); const m = await f.menus(); s = await f.state(); check(m.length > 0 && m.every((x) => x.kept) && !s.open, 'a right-click on LONG keeps the browser\'s menu, and opens nothing', { menus: m, open: s.open });
  await f.page.click('#perL'); await f.page.waitForTimeout(900); await f.page.focus('#tkSl'); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(2600); s = await f.state(); g = await geo(f); await f.shot('9b-wide-cast');
  check(s.out && !s.open && !!g.float && Math.abs(g.float[0] - x0) <= 2, 'cast from the desk, the line stays where it stood while the desk was open (the lens does not move sideways)', { out: s.out, desk: x0, cast: g.float });
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }

console.log('a mouse on a smaller wide window (1000 × 700)');
{ const f = await open(false, 1000, 700, '&line=fish'); let s;
  await f.page.click('#perL'); await f.page.waitForTimeout(1600); s = await f.state(); const g = await geo(f); await f.shot('9c-1000-the-desk');
  check(s.open && s.shark && inCorner(g), 'the desk stands in the same corner, at the size a sheet has here', g.plate);
  check(clearOf(g), 'the shark and the line\'s tags stand clear of it', { shark: g.shark, tags: g.tags, plate: g.plate });
  check(!g.rail || g.rail.b + 4 <= g.plate.top, 'the rail\'s keys stand clear of it', { rail: g.rail, plate: g.plate });
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }

console.log('a window between a phone and a wide one (768 × 1024)');
{ const f = await open(false, 768, 1024, '&line=fish'); let s;
  await f.page.click('#perL'); await f.page.waitForTimeout(1600); s = await f.state(); const g = await geo(f); await f.shot('9d-768-the-desk');
  check(s.open && !!g.desk && g.desk.b >= g.H - 20 && g.desk.y > g.H * 0.5, 'the desk is the phone\'s, at the foot', g.desk);
  check(!!g.float && g.float[0] > 0 && g.float[0] < g.W && !!g.shark && g.shark.x >= 0 && g.shark.r <= g.W && g.shark.y < g.desk.y, 'the line it would cast is on the glass, the shark above the desk', { float: g.float, shark: g.shark, desk: g.desk, W: g.W });
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }

console.log('the line is you (the picture since 5 Dec 2026; ?line=fish is the fishing picture): the desk\'s lens, the pump, and the cast as a buy\'s take');
{ const f = await open(true, 402, 716); let s, m;
  /* (where the lens is: the camera posed on you or not, the take running, how tall you stand on the glass, and whether the shark is on the glass) */
  const lens = () => f.page.evaluate(() => { const F = window.__fuwari, K = F.KANTOKU, H = F.HERO, A = F.ANGLER, pj = {}, a = K.project(H.pos.x, H.pos.y, H.pos.z, {}), b = K.project(H.pos.x, H.pos.y + 1, H.pos.z, {});
    let shark = null; if (A.see && A.see.sharkY) { K.project(A.see.sharkX, A.see.sharkY, A.where.SHARK_Z, pj); shark = { x: Math.round(pj.x), y: Math.round(pj.y), on: !pj.behind && pj.x > 0 && pj.x < K.W && pj.y > 0 && pj.y < K.H } }
    return { pose: !!K.pose, take: !!(F.SHEETS.take && F.SHEETS.take.on), ph: F.SHEETS.take ? F.SHEETS.take.ph : '', unitPx: Math.round(Math.abs(b.y - a.y)), state: H.state, shark }; });
  s = await f.state(); check(s.hero.state === 'pier' && !s.hero.bal && !s.deskOn, 'before a press he stands on the planks with no balloon', s.hero);
  await f.press('#perL', 80); await f.page.waitForTimeout(700); s = await f.state(); const r3 = s.hero.radT;
  check(s.open && s.dry && s.deskOn && s.hero.state === 'pumping' && s.hero.bal && !s.rod, 'the desk is open: he is at the pump, his balloon on the nozzle, and there is no rod', { hero: s.hero, deskOn: s.deskOn, rod: s.rod });
  check(Math.abs(r3 - 0.36 * Math.cbrt(3)) < 0.01, 'the balloon is the size of 3× (its volume is the leverage)', r3);
  /* THE PLAN (since 6 Dec 2026; ?deskcam=close is the close-up at the pump): the glass shows the whole trade being set, the shark on it, and TP and SL to set before the cast */
  { await f.page.waitForTimeout(900); const l = await lens(); await f.shot('10-you-the-desk'); const c = await f.page.evaluate(() => [...document.querySelectorAll('.tag.ang.on.add')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
    check(!l.pose && !l.take && !!l.shark && l.shark.on && c.length === 2, 'the desk shows the whole trade being set: the shark on the glass, and TP and SL offered before the cast', { l, chips: c }); }
  { const deep = () => f.page.evaluate(() => { const A = window.__fuwari.ANGLER; return { y: A.see.sharkY, mood: A.mood }; }); const d3 = await deep(); await f.page.focus('#tkLev'); for (let i = 0; i < 9; i++) await f.page.keyboard.press('ArrowRight'); await f.page.waitForTimeout(1600); const dHi = await deep();
    check(dHi.y > d3.y + 0.3 && dHi.mood > d3.mood, 'pump the leverage and the shark rises toward you and wakes (the frame holds still while you choose)', { at3: d3, after: dHi }); for (let i = 0; i < 9; i++) await f.page.keyboard.press('ArrowLeft'); await f.page.waitForTimeout(500); }
  await f.page.focus('#tkLev'); for (let i = 0; i < 7; i++) await f.page.keyboard.press('ArrowRight'); await f.page.waitForTimeout(600); s = await f.state();
  check(s.lev === 10 && Math.abs(s.hero.radT - 0.36 * Math.cbrt(10)) < 0.01 && s.hero.radT > r3 * 1.4, 'seven stops up, the balloon is the size of 10×', { lev: s.lev, radT: s.hero.radT });
  for (let i = 0; i < 4; i++) await f.page.keyboard.press('ArrowLeft'); await f.page.waitForTimeout(400); s = await f.state(); check(s.lev === 6 && Math.abs(s.hero.radT - 0.36 * Math.cbrt(6)) < 0.01, 'and four stops down it has let the air out again', { lev: s.lev, radT: s.hero.radT });
  /* THE TICKET AND ITS PUMP (the default since 5 Dec 2026; ?lev=dial is the dial): the order's three figures in one row, the amount picked first; the one row of keys under
     them is the picked figure's; leverage is a pump, − and + with the stops as marks; one slider on the desk, the slide */
  { const tk = () => f.page.evaluate(() => { const r = document.getElementById('tackle'), F = [...r.querySelectorAll('.tkS:not(.tkMS) .tkF')].map((e) => { const b = e.getBoundingClientRect(); return { k: e.dataset.tk || 'liq', y: Math.round(b.top), h: Math.round(b.height), on: e.getAttribute('aria-pressed') === 'true' }; }), vis = (q) => { const e = r.querySelector(q); return !!e && e.getBoundingClientRect().height > 0; };
      return { f: r.dataset.tkf, fields: F, shares: vis('.tkK .tkLad'), pump: vis('#tkPm'), pad: vis('.tkCalc'), amtPx: parseFloat(getComputedStyle(document.getElementById('tkAmt')).fontSize), levPx: parseFloat(getComputedStyle(document.getElementById('tkKn')).fontSize) }; });
    let t = await tk(); check(t.fields.length === 3 && t.fields.every((x) => Math.abs(x.y - t.fields[0].y) <= 1) && t.levPx < t.amtPx, 'the ticket: collateral, leverage and LIQ in one row, the leverage a size smaller than the money', t);
    await f.press('#tackle [data-tk="fa"]', 80); t = await tk(); check(t.pad && !t.shares, 'a tap on the amount brings the calculator, as a spot buy\'s does', t); await f.press('#tackle [data-tk="fa"]', 80); t = await tk(); check(!t.pad && t.shares, 'and a tap on it again puts it away for the shares', t);
    await f.press('#tackle [data-tk="fl"]', 80); t = await tk(); check(t.f === 'lev' && t.fields.find((x) => x.k === 'fl').on && t.pump && !t.shares, 'a tap on the leverage picks it, and the row of keys under the figures is its pump', t); }
  { const row = () => f.page.evaluate(() => { const T = window.__fuwari.TACKLE, ds = [...document.querySelectorAll('#tkDots i')], ks = [...document.querySelectorAll('#tkPm [data-lv]')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
      return { lev: T.lev, stops: T.stops.slice(), risk: (T.risk || []).map((k) => Math.round(k * 30)), marks: ds.map((e) => [e.classList.contains('risk') ? 1 : 0, Math.round(e.getBoundingClientRect().height * 10) / 10]), on: ds.map((e, j) => (e.classList.contains('on') ? j : -1)).filter((j) => j >= 0), red: document.getElementById('tkKn').classList.contains('risk'), num: document.getElementById('tkKn').textContent, keys: ks, sliders: document.querySelectorAll('#tackle [role=slider]').length, radT: window.__fuwari.HERO.radT }; });
    let r = await row(); check(r.sliders === 1 && r.keys.length === 2 && r.keys.every(([w, h]) => w >= 44 && h >= 44) && r.num === '6×', 'one slider on the desk, the slide: leverage is its number with a − and a + key, each a finger\'s 44', r);
    check(r.marks.length === r.stops.length && r.marks.every(([red], j) => (r.risk[j] > 0) === (red === 1)) && r.on.length === 1 && r.stops[r.on[0]] === r.lev, 'the stops are marks beside it, a dot where no day of the thirty would have reached the liquidation price and a red bar where some would, the stop you are on ringed', r);
    const n0 = r.stops.indexOf(r.lev); await f.press('#tkPm [data-lv="1"]', 80); r = await row(); check(r.stops.indexOf(r.lev) === n0 + 1 && r.on[0] === n0 + 1 && r.radT > 0.36 * Math.cbrt(6) + 0.005, 'a press on + is one stop up and one stroke of the pump: the balloon takes the air', { lev: r.lev, radT: r.radT });
    await f.noMenus(); await f.press('#tkPm [data-lv="1"]', 2600); r = await row(); m = await f.menus(); check(r.lev === r.stops[r.stops.length - 1] && r.red, 'held, it keeps pumping to the market\'s most and stops there, the number in the warning red', { lev: r.lev, red: r.red }); check(!m.some((x) => x.kept), 'a finger held on it gets no menu', m);
    await f.press('#tkPm [data-lv="-1"]', 80); r = await row(); check(r.lev === r.stops[r.stops.length - 2], 'a press on − lets one stop of air out', r.lev);
    for (let i = 0; i < 20 && r.lev !== 6; i++) { await f.press('#tkPm [data-lv="-1"]', 60); r = await row(); } await f.shot('10b-you-the-pump'); }
  await f.press('#tackle [data-tk="x"]', 80); await f.page.waitForTimeout(500); s = await f.state(); check(!s.open && !s.deskOn && s.hero.state === 'pier' && !s.hero.bal && !s.lineOn, 'the x puts the desk away: he is back on the planks and the balloon is gone', { hero: s.hero, deskOn: s.deskOn });
  { await f.page.waitForTimeout(400); const l = await lens(); check(!l.pose && !l.take, 'and the lens goes home with it', l); }
  await f.press('#perL', 80); await f.page.waitForTimeout(600); await f.page.focus('#tkSl'); await f.page.keyboard.press('Enter');
  { await f.page.waitForTimeout(450); const l = await lens(); check(l.state === 'aloft' || l.state === 'pumping' || l.state === 'strained', 'the slide lifts you off the planks (the sea lens plays the take: THE PLAN keeps the whole trade on the glass)', l); }
  await f.page.waitForTimeout(2150); s = await f.state(); await f.shot('11-you-the-lift');
  check(!s.open && s.out && s.lineOn && !s.deskOn && s.hero.state === 'aloft' && s.hero.bal && Math.abs(s.hero.radT - 0.36 * Math.cbrt(3)) < 0.01, 'the cast lifts him with the balloon he filled, and the line is out', { out: s.out, hero: s.hero, lineOn: s.lineOn });
  check(s.hero.y < 0 && s.hero.y > -0.3, 'he hangs a hair under the line (a cast starts the fee under it)', s.hero.y);
  { let l = await lens(); for (let i = 0; i < 40 && (l.pose || l.take); i++) { await f.page.waitForTimeout(250); l = await lens(); } await f.page.waitForTimeout(2600); l = await lens(); await f.shot('12-you-the-reveal');
    check(!l.pose && !l.take && l.state === 'aloft' && !!l.shark && l.shark.on, 'the take ends on the reveal: the lens draws back to the line, you aloft, the shark on the glass under you', l); }
  /* MANAGING A LINE: YOUR LINE at the caption's foot; CLOSE opens the desk on it, and half of it closed hands back half and leaves the multiple and the shark where they were;
     ADD beside it puts more behind it, the leverage comes down and the shark sinks */
  { const ln = () => f.page.evaluate(() => { const F = window.__fuwari, A = F.ANGLER, p = A.p; return p ? { bait: p.bait, size: p.size, lev: p.lev, liq: F.LINE.shark(p), h: F.LINE.height(p, A.m.mark), open: F.TACKLE.open, mode: F.TACKLE.mode } : null; }), cash = () => f.page.evaluate(async () => (await window.__fuwari.WORLD.harbour.account()).cash);
    const a = await ln(), c0 = await cash(), pill = await f.page.evaluate(() => { const e = document.getElementById('cMine'); return e.classList.contains('on') && !!e.querySelector('#cMineK.kf img, #cMineK.kf svg') && /\$[\d,.]+/.test(e.textContent); });
    check(!!a && pill, 'with a line out, your trade\'s pill stands at the caption\'s foot: your face, then what CLOSE would hand back', a);
    await f.press('#pump', 80); await f.page.waitForTimeout(600); let b = await ln(); check(!!b && b.open && b.mode === 'close', 'a press on CLOSE opens the desk on the line', b);
    await f.press('#tackle [data-tk="mpart"][data-tkv="0.5"]', 80); await f.page.focus('#tkSl'); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(1400); b = await ln(); const c1 = await cash(); await f.shot('13-you-half-closed');
    check(!!b && !b.open && Math.abs(b.bait - a.bait / 2) < 1e-6 && Math.abs(b.liq - a.liq) < 1e-6 && Math.abs(b.h - a.h) < 0.01 && c1 > c0 + a.bait * 0.4, 'half of it closed: about half the collateral back in the purse, the multiple and the shark where they were', { before: a, after: b, cash: [c0, c1] });
    await f.press('#pop', 80); await f.page.waitForTimeout(600); let d = await ln(); check(!!d && d.open && d.mode === 'add', 'ADD beside CLOSE opens the desk to put more behind it', d);
    await f.press('#tackle .tkLadA [data-tkv="0.25"]', 80); await f.page.focus('#tkSl'); await f.page.keyboard.press('Enter'); await f.page.waitForTimeout(1400); d = await ln(); await f.shot('14-you-added');
    check(!!d && !d.open && d.bait > b.bait && d.lev < b.lev && d.liq < b.liq, 'collateral added: the leverage comes down and the shark sinks (a long\'s liquidation price falls)', { before: b, after: d }); }
  check(f.errs.length === 0, 'no page errors', f.errs.slice(0, 3)); await f.ctx.close(); }

await browser.close();
console.log(fails ? `\n${fails} FAILED` : '\nthe desk holds');
process.exit(fails ? 1 : 0);
