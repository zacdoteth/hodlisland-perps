
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// THE LINE · the rules of a perpetual position, told as a fishing line (4 Dec 2026)
// A perp is not the coin. You do not hold the fish: you have a line on it.
//   the bait    the collateral on this one hook. Isolated: it is all this line can lose
//   the float   what the position is worth ÷ the bait. That is the app's one law for height, so
//               the float rides the same ruler as every balloon: on the water line at break-even,
//               over it in profit, under it at a loss. (Traders already call it floating profit.)
//   the coin    take profit: a price on the winning side of the float. Reach it, the catch is landed
//   the crab    stop loss: a price between the float and the shark. He cuts the line first
//   the shark   liquidation: where what is left of the bait equals the venue's maintenance margin.
//               He is the liquidator. The more leverage, the higher he waits
//   nibbles     funding: paid or received by the hour, out of or into what is left
// Pure sums: no clock, no dice, no DOM. The page and node test/line.mjs run this same code.
// The venue's figures come in on the market `m` as the office read them from Phoenix
// (api/_phoenix.mjs: mark, lev = the most leverage, keep = maintenance ÷ initial, fee, fund).
// What is left out, and said wherever a figure is shown: price impact, and the venue's own
// liquidation fee (not in the pages read on 4 Dec 2026). A real order shows the venue's figures.
// This block is not in build.mjs's list yet: nothing in the page uses it until the dock does.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const LINE = (() => {
  const way = (p) => (p.side === 'short' ? -1 : 1);

  // the cast: a market order at the mark, sized by the bait and the leverage, held to what the venue allows that market
  const cast = (m, side, lev, bait, now) => {
    if (!m || !(m.mark > 0) || !(bait > 0)) return null;
    const most = m.lev || 1, L = Math.min(Math.max(1, +lev || 1), most), rate = m.fee || 0;
    return { s: m.s, side: side === 'short' ? 'short' : 'long', lev: L, most, bait, entry: m.mark, size: bait * L / m.mark, rate,
      k: (m.keep == null ? 0.5 : m.keep) / most, fee: bait * L * rate, fed: 0, tp: null, sl: null, at: now || 0, seen: now || 0, open: true };
  };

  // what is left of the bait at this mark. The fee going in and the funding so far are already gone
  const left = (p, mark) => p.bait - p.fee - p.fed + way(p) * p.size * (mark - p.entry);
  const height = (p, mark) => left(p, mark) / p.bait;
  // the ruler's question asked backwards: the mark at which the float is at height h (drag the coin, read a price)
  const markAt = (p, h) => p.entry + way(p) * (h * p.bait - p.bait + p.fee + p.fed) / p.size;

  // the shark: left(P) = size · P · k. Funding paid brings him nearer; funding received pushes him off
  const shark = (p) => { const c = (p.bait - p.fee - p.fed) / p.size, P = p.side === 'short' ? (p.entry + c) / (1 + p.k) : (p.entry - c) / (1 - p.k); return P > 0 ? P : 0; };
  // how high he waits on the ruler, and how far the mark has to travel to reach him (as a share of the mark, signed)
  const deep = (p) => { const P = shark(p); return P > 0 ? Math.max(0, height(p, P)) : 0; };
  const away = (p, mark) => { const P = shark(p); return P > 0 ? (P - mark) / mark : null; };
  // the price at which reeling in hands back exactly the bait: both fees and the funding so far are in it
  const even = (p) => { const c = (p.fee + p.fed) / p.size; return p.side === 'short' ? (p.entry - c) / (1 + p.rate) : (p.entry + c) / (1 - p.rate); };

  // funding between two looks, at the rate and the mark of the later one (a tab that was away an hour is charged the hour)
  const nibble = (p, mark, now, fundPctHour) => { const dt = Math.max(0, (now || 0) - p.seen); p.seen = now || p.seen; if (fundPctHour != null && dt > 0) p.fed += p.size * mark * (fundPctHour / 100) * (dt / 3600000) * way(p); return p.fed; };

  // set the coin or the crab. The coin goes on the winning side of the mark and the crab between the mark and the shark:
  // anything else would fire at once or never, so it is refused and what was set before stays. null takes it off
  const aim = (p, mark, kind, price) => {
    if (price == null) { p[kind === 'coin' ? 'tp' : 'sl'] = null; return true; }
    const d = way(p) * (price - mark), sh = shark(p);
    if (kind === 'coin') { if (!(d > 0)) return false; p.tp = price; return true; }
    if (!(d < 0) || (sh > 0 && way(p) * (price - sh) <= 0)) return false; p.sl = price; return true;
  };

  // one look at the venue's mark. The order of judgement is the unkind one: if a jump carried the mark past the
  // crab and the shark both, the shark has it. Says what happened, or null; the caller reels in at this mark
  const look = (p, mark, now, fundPctHour) => {
    if (!p.open || !(mark > 0)) return null;
    nibble(p, mark, now, fundPctHour);
    const w = way(p), sh = shark(p);
    if (sh > 0 && w * (mark - sh) <= 0) return 'eaten';
    if (left(p, mark) <= 0) return 'eaten';
    if (p.sl != null && w * (mark - p.sl) <= 0) return 'cut';
    if (p.tp != null && w * (mark - p.tp) >= 0) return 'landed';
    return null;
  };

  // reel in at this mark, for whatever reason. The fee on the way out comes from what is left, and what is handed
  // back is never less than nothing: the bait is the most this line can lose. m is the multiple, the app's own figure
  const reel = (p, mark, why, now) => {
    const out = p.size * mark * p.rate, back = Math.max(0, left(p, mark) - out); p.open = false;
    return { s: p.s, side: p.side, lev: p.lev, why: why || 'reeled', entry: p.entry, exit: mark, bait: p.bait, back, pnl: back - p.bait, m: back / p.bait, fees: p.fee + out, fed: p.fed, held: (now || p.seen) - p.at };
  };

  // what a market's last days say (the venue's daily bars: [time, open, high, low, close, volume], oldest first, the
  // bar still being made last, and it is left out of every count). Facts for the caption and the desk, never a
  // forecast: the size of a usual day (the middle one of thirty, top to bottom over its open), the average of the
  // last twenty closes and how far the mark stands from it, the high and the low of the thirty days, and the figure
  // traders call RSI (Wilder's, fourteen days, the mark as today's close). With too few days a figure is null
  const days = (rows, mark) => {
    const R = (rows || []).filter((r) => r && r[1] > 0 && r[2] >= r[3] && r[3] > 0 && r[4] > 0); if (R.length < 11) return null;
    const whole = R.slice(0, -1), list = whole.slice(-30), px = mark > 0 ? mark : R[R.length - 1][4];
    const rg = list.map((r) => (r[2] - r[3]) / r[1]).sort((a, b) => a - b), usual = rg.length % 2 ? rg[(rg.length - 1) / 2] : (rg[rg.length / 2 - 1] + rg[rg.length / 2]) / 2;
    const c20 = whole.slice(-20), avg = c20.length >= 10 ? c20.reduce((s, r) => s + r[4], 0) / c20.length : null;
    let hi = -Infinity, lo = Infinity; for (const r of list) { if (r[2] > hi) hi = r[2]; if (r[3] < lo) lo = r[3]; }
    const C = whole.map((r) => r[4]).concat(px); let rsi = null;
    if (C.length >= 16) { let g = 0, l = 0; for (let i = 1; i <= 14; i++) { const d = C[i] - C[i - 1]; if (d > 0) g += d; else l -= d; } g /= 14; l /= 14;
      for (let i = 15; i < C.length; i++) { const d = C[i] - C[i - 1]; g = (g * 13 + Math.max(d, 0)) / 14; l = (l * 13 + Math.max(-d, 0)) / 14; } rsi = l === 0 ? (g === 0 ? 50 : 100) : 100 - 100 / (1 + g / l); }
    return { n: list.length, list, usual, avg, over: avg ? px / avg - 1 : null, hi, lo, rsi, today: R[R.length - 1] };      /* (today: the bar still being made, for the weather below) */
  };
  // on how many of those days the day's own move, on the losing side, was as far from its open as this line's shark is from its entry
  const reach = (p, list) => { if (!p || !list || list.length < 10) return null; const d = Math.abs(away(p, p.entry) || 0); if (!(d > 0)) return null; let n = 0; for (const r of list) if ((p.side === 'short' ? r[2] - r[1] : r[1] - r[3]) / r[1] >= d) n++; return { n, of: list.length }; };

  // THE WEATHER (8 Dec 2026, Zac: "should we do a thing with a weather forecast too that could be epic?!"). A report, never a forecast: how hard the market has swung
  // today so far against a usual day at this hour of it (a range grows as the root of the time, so nine hours in a usual day has made about six tenths of its swing), and
  // each of the last seven whole days against a usual one. On the golden steps: calm under 0.618 of usual, fair under 1, choppy under 1.618, a storm from there. `up` is
  // whether that day closed over its open. The page draws it (41-sheets.js) and the caption says it (40-shell.js); the wind is the takers', which the page knows
  const WX = ['calm', 'fair', 'chop', 'storm'], wxOf = (r) => WX[r < 0.618 ? 0 : r < 1 ? 1 : r < 1.618 ? 2 : 3], ms = (t) => (t < 1e12 ? t * 1000 : t);
  const weather = (D, now) => { if (!D || !(D.usual > 0) || !D.today || !D.list || D.list.length < 7) return null; const t = D.today, hours = Math.min(24, Math.max(1, ((now || Date.now()) - ms(t[0])) / 36e5)), swing = (t[2] - t[3]) / t[1], r = swing / (D.usual * Math.sqrt(hours / 24));
    return { k: wxOf(r), r, swing, hours, usual: D.usual, up: t[4] >= t[1], week: D.list.slice(-7).map((d) => ({ k: wxOf((d[2] - d[3]) / d[1] / D.usual), up: d[4] >= d[1], t: ms(d[0]) })) }; };
  return { cast, left, height, markAt, shark, deep, away, even, nibble, aim, look, reel, days, reach, weather };
})();
