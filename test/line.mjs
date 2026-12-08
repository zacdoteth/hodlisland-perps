// node test/line.mjs [--offline] · holds the rules of the line (src/17-line.js): the float, the coin, the crab, the shark.
// No browser. The sums are checked on a made-up market, compared with the office's own copy (api/_phoenix.mjs), and
// then a position is walked through a real stretch of Phoenix's SOL bars (skipped with --offline or if the venue is away).
import fs from 'node:fs';
import * as PHX from '../api/_phoenix.mjs';
const { LINE } = new Function(fs.readFileSync(new URL('../src/17-line.js', import.meta.url), 'utf8') + '\n;return { LINE };')();

let bad = 0;
const ok = (cond, what, extra = '') => { if (!cond) bad++; console.log(`${cond ? '  ok   ' : '  FAIL '} ${what} ${extra}`); };
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const SOL = { s: 'SOL', mark: 67.45, lev: 25, keep: 0.5, fee: 0.00035, fund: 0.0013 };

console.log('the sums');
for (const side of ['long', 'short']) for (const lev of [1, 2, 5, 10, 25]) {
  const p = LINE.cast(SOL, side, lev, 100, 0), o = PHX.cast(SOL, side, lev, 100), sh = LINE.shark(p);
  ok(near(sh, o.shark) && near(LINE.height(p, p.entry), o.start) && near(LINE.even(p), o.even) && near(LINE.deep(p), o.deep, 1e-7), `${side} ${lev}×: the page's sums and the office's agree`, `shark ${sh.toFixed(3)}`);
  ok(near(LINE.height(p, p.entry), 1 - lev * SOL.fee), `${side} ${lev}×: the cast starts the fee under the line`, LINE.height(p, p.entry).toFixed(5) + '×');
  for (const h of [0.3, 1, 1.5, 3]) ok(near(LINE.height(p, LINE.markAt(p, h)), h), `${side} ${lev}×: markAt is height read backwards at ${h}×`);
  const e = LINE.even(p), q = { ...p }; ok(near(LINE.reel(q, e, 'reeled', 0).back, 100, 1e-9), `${side} ${lev}×: reeling in at the even price hands back the bait`, e.toFixed(4));
  if (sh > 0) ok(near(LINE.left(p, sh), p.size * sh * p.k), `${side} ${lev}×: at the shark what is left is the venue's maintenance`);
  else ok(side === 'long' && lev === 1, `${side} ${lev}×: no shark above zero only for a 1× long`);
}

console.log('the coin, the crab and the shark');
{
  const p = LINE.cast(SOL, 'long', 10, 100, 0), sh = LINE.shark(p);
  ok(LINE.aim(p, 67.45, 'coin', 70) && p.tp === 70, 'a coin above the mark is set');
  ok(!LINE.aim(p, 67.45, 'coin', 66) && p.tp === 70, 'a coin below the mark is refused and the old one stays');
  ok(LINE.aim(p, 67.45, 'crab', 65) && p.sl === 65, 'a crab between the mark and the shark is set');
  ok(!LINE.aim(p, 67.45, 'crab', sh - 0.5), 'a crab past the shark is no crab');
  ok(!LINE.aim(p, 67.45, 'crab', 68), 'a crab on the winning side is refused');
  ok(LINE.look(p, 67.0, 1000, null) === null, 'between the crab and the coin nothing happens');
  ok(LINE.look({ ...p }, 70.2, 1000, null) === 'landed', 'at the coin the catch is landed');
  ok(LINE.look({ ...p }, 64.9, 1000, null) === 'cut', 'at the crab the line is cut');
  ok(LINE.look({ ...p }, sh - 0.01, 1000, null) === 'eaten', 'a jump past the crab and the shark both goes to the shark');
  const r = LINE.reel({ ...p }, 64.9, 'cut', 60000);
  ok(r.back > 0 && r.back < 100 && near(r.m, r.back / 100) && r.pnl < 0, 'the crab leaves you most of the bait', `back $${r.back.toFixed(2)} of $100 (the shark would have left $${LINE.reel({ ...p }, sh, 'eaten', 0).back.toFixed(2)})`);
  ok(LINE.reel({ ...p }, 1, 'eaten', 0).back === 0, 'whatever the price, no more than the bait is lost');
  ok(LINE.aim(p, 67.45, 'crab', null) && p.sl === null, 'a crab can be taken off');
}
{
  const s = LINE.cast(SOL, 'short', 10, 100, 0), sh = LINE.shark(s);
  ok(sh > s.entry && LINE.aim(s, 67.45, 'coin', 64) && LINE.aim(s, 67.45, 'crab', 70) && !LINE.aim(s, 67.45, 'crab', sh + 1), 'a short is the same picture the other way up in price');
  ok(LINE.height(s, 64) > 1 && LINE.height(s, 70) < 1 && LINE.look({ ...s }, 63.9, 1, null) === 'landed' && LINE.look({ ...s }, sh + 0.01, 1, null) === 'eaten', 'a short rises as the price falls');
}

console.log('nibbles');
{
  const p = LINE.cast(SOL, 'long', 10, 100, 0), sh0 = LINE.shark(p);
  LINE.nibble(p, 67.45, 3600000, 0.01);
  ok(near(p.fed, 1000 * 0.0001), 'an hour at 0.01% an hour on $1,000 is ten cents', '$' + p.fed.toFixed(4));
  ok(LINE.shark(p) > sh0, 'funding paid brings the shark nearer');
  const s = LINE.cast(SOL, 'short', 10, 100, 0), sh1 = LINE.shark(s); LINE.nibble(s, 67.45, 3600000, 0.01);
  ok(s.fed < 0 && LINE.shark(s) > sh1, 'the short is paid it, and its shark moves off');
}

console.log('the last days');
{
  /* thirty-one made bars and one still being made: day n (1 to 31) opened at 100, went n half-percents up and down and closed at 100 + n / 10. The bar being made is wild, and
     must be left out of every count */
  const rows = Array.from({ length: 31 }, (_, i) => [1e12 + i * 864e5, 100, 100 + (i + 1) * 0.5, 100 - (i + 1) * 0.5, 100 + (i + 1) / 10, 1]).concat([[1e12 + 31 * 864e5, 100, 400, 20, 250, 1]]);
  const D = LINE.days(rows, 104);
  ok(D && D.n === 30 && D.list.length === 30 && D.list[0][2] === 101 && D.list[29][2] === 115.5, 'the thirty whole days are counted, and the bar still being made is left out', D && `${D.n} days`);
  ok(near(D.usual, 0.165), 'a usual day is the middle one of the thirty, top to bottom over its open (16.5% here)', (D.usual * 100).toFixed(2) + '%');
  ok(near(D.hi, 115.5) && near(D.lo, 84.5), 'the high and the low are the thirty days\' own', `${D.lo} to ${D.hi}`);
  ok(near(D.avg, 102.15) && near(D.over, 104 / 102.15 - 1), 'the average is the last twenty closes, and the mark is read against it', D.avg.toFixed(3));
  ok(D.rsi === 100, 'closes that only ever rose make the strength figure 100', String(D.rsi));
  { const fall = rows.slice(0, 31).map((r, i) => [r[0], 100, 101, 99, 100 - i / 10, 1]).concat([rows[31]]), F = LINE.days(fall, 96.9); ok(F.rsi === 0, 'and closes that only ever fell make it 0', String(F.rsi)); }
  { const day = 864e5, t0 = Date.UTC(2026, 11, 8), mk = (i, o, h, l, c) => [t0 - (31 - i) * day, o, h, l, c, 1], calm = Array.from({ length: 31 }, (_, i) => mk(i, 100, 102, 98, 100)), W = (today, hrs) => LINE.weather(LINE.days(calm.concat([[t0, ...today, 1]]), today[3]), t0 + hrs * 36e5);
    const a = W([100, 100.5, 99.5, 100], 24), b = W([100, 102, 98, 101], 24), c = W([100, 103, 97, 99], 24), d = W([100, 104, 96, 97], 24), e = W([100, 101, 99, 100], 6);
    ok(a.k === 'calm' && b.k === 'chop' && c.k === 'chop' && d.k === 'storm', 'the weather: a quarter of a usual day is calm, a usual one choppy at its close, twice one a storm');
    ok(near(b.r, 1) && e.k === 'chop' && near(e.r, 1), 'and half a usual swing six hours in is a usual day at that hour (the root of the time)');
    ok(a.week.length === 7 && a.week.every((x) => x.k === 'chop') && W([100, 101, 99, 100], 24).up === true && LINE.weather(null) === null, 'its week is the last seven whole days, and with no days there is no weather'); }
  { const flat = rows.slice(0, 31).map((r) => [r[0], 100, 101, 99, 100, 1]).concat([rows[31]]), F = LINE.days(flat, 100); ok(F.rsi === 50 && near(F.over, 0), 'closes that never moved make it 50, and the mark stands at its average', String(F.rsi)); }
  ok(LINE.days(rows.slice(0, 8), 100) === null && LINE.days(null, 100) === null, 'with too few days nothing is said');
  // how many of the thirty reached a line's liquidation distance: a long is counted from each day's low, a short from its high
  const count = (side, lev) => { const p = LINE.cast({ ...SOL, mark: 100 }, side, lev, 100, 0), d = Math.abs(LINE.away(p, p.entry)), want = D.list.filter((r) => (side === 'short' ? r[2] - r[1] : r[1] - r[3]) / r[1] >= d).length, r = LINE.reach(p, D.list); return { r, want, d }; };
  for (const [side, lev] of [['long', 3], ['long', 10], ['long', 25], ['short', 10], ['short', 25]]) { const c = count(side, lev); ok(c.r && c.r.of === 30 && c.r.n === c.want, `${side} ${lev}×: the days that reached the liquidation price are counted (${(c.d * 100).toFixed(1)}% away)`, c.r ? `${c.r.n} of ${c.r.of}` : 'none'); }
  { const a = count('long', 3).r.n, b = count('long', 10).r.n, c = count('long', 25).r.n; ok(a <= b && b <= c && c > a, 'and more leverage never counts fewer days', `${a} ≤ ${b} ≤ ${c}`); }
  ok(LINE.reach(LINE.cast({ ...SOL, mark: 100 }, 'long', 10, 100, 0), D.list.slice(0, 5)) === null && LINE.reach(null, D.list) === null, 'with fewer than ten days, or no line, nothing is counted');
}

if (!process.argv.includes('--offline')) {
  console.log('a real stretch of Phoenix\'s SOL bars');
  try {
    const { fish } = await PHX.perps(['SOL']), b = await PHX.bars('SOL', '5m', 288), rows = b.rows;
    for (const [side, lev] of [['long', 5], ['long', 20], ['short', 20]]) {
      const m = { ...fish[0], mark: rows[0][1] }, p = LINE.cast(m, side, lev, 100, rows[0][0]), w = side === 'short' ? -1 : 1;
      LINE.aim(p, m.mark, 'coin', m.mark * (1 + w * 0.02)); LINE.aim(p, m.mark, 'crab', LINE.markAt(p, 0.75));
      let what = null, at = null, px = null, lo = 9, hi = 0;
      for (const r of rows) {
        /* inside a bar the unkind end is looked at first: the low for a long, the high for a short */
        /* (and a bar only says the mark passed a level somewhere inside it, so the walk reels in at the level itself: the coin's price, the crab's, the shark's. The page looks every two seconds and reels in at the mark it sees) */
        for (const mark of w > 0 ? [r[3], r[2], r[4]] : [r[2], r[3], r[4]]) { what = LINE.look(p, mark, r[0], m.fund); if (what) { at = r[0]; px = what === 'landed' ? p.tp : what === 'cut' ? p.sl : LINE.shark(p); break; } const h = LINE.height(p, mark); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        if (what) break;
      }
      const last = rows[rows.length - 1], res = LINE.reel(p, what ? px : last[4], what || 'reeled', what ? at : last[0]);
      console.log(`  ${side} ${lev}× from $${m.mark.toFixed(2)}, coin +2% in price, crab at 0.75×, shark at $${LINE.shark({ ...p, open: true }).toFixed(2)}: ${res.why} after ${(res.held / 3600000).toFixed(1)} h at $${res.exit.toFixed(2)} · back $${res.back.toFixed(2)} (${res.m.toFixed(3)}×) · float ranged ${lo.toFixed(2)}× to ${hi.toFixed(2)}×`);
      ok(res.back >= 0 && Number.isFinite(res.m) && lo > 0, `${side} ${lev}×: the walk ends with a true figure`);
      ok(res.why !== 'eaten' || lo <= LINE.deep({ ...p, open: true }) + 0.02, `${side} ${lev}×: nobody is eaten above the shark`);
    }
  } catch (e) { console.log('  skipped: the venue did not answer (' + e.message + ')'); }
}

console.log(bad ? `\n${bad} FAILED` : '\nall held');
process.exit(bad ? 1 : 0);
