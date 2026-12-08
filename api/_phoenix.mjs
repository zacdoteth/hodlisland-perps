// THE LINE · Phoenix's perpetual markets, read from Phoenix itself (the Solana perps hackathon, 4 Dec 2026).
//
// What this file is: the office's reading of one venue's public market data, so the page can show a
// perpetual position as a picture before anyone risks anything: where the float sits, and how deep the
// shark waits. It reads; it does not trade. Nothing here builds, signs or sends an order, and nothing
// here needs a key (Phoenix's market data is public; verified 4 Dec 2026 against perp-api.phoenix.trade).
//
// Laws it keeps, the same as the office's:
//   the venue's own figures   max leverage, the maintenance factor and the taker fee are read per market
//                             from Phoenix's market list, never assumed
//   an estimate says so       `cast()` works a liquidation price out from those figures. It is our sum, not
//                             Phoenix's: it leaves out funding and price impact. A real order must show the
//                             figure Phoenix's own order builder returns (estimatedLiquidationPriceUsd)
//   not an open proxy         a symbol is letters and digits, and has to be on Phoenix's own list
//
// Phoenix says of itself that it is not available in the U.S. or sanctioned jurisdictions. Whether a real
// order may be offered to a visitor is decided where orders are built, not here.
//
//   perps(syms)          the asked markets: fixed facts and the latest mark, funding and open interest
//   cast(m, side, lev, bait)   what a position of that size would be: size, fee, where it starts, the shark
//   bars(sym, tf)        candles, oldest first
//   state()              is the exchange up, and is it gated
//
// THE PERPS SEA (the same day, later): every Phoenix market as an island of the app's own sea, answered
// through the office's usual doors in the shapes the listing rail's answers have, as the Flap sea is
// (api/_flap.mjs). A market is written phoenix_<SYMBOL>, as its own coin and as its own pool.
//   feed()               the busiest markets of the last day, whatever their kind, as feed rows
//   island(id)           one market's row, fresh
//   crowd(id)            nobody: a perp has no holders. The market's own description rides along
//   pulse(id)            the venue's public fills of the last five minutes, counted. No trade is passed on
//   chart(id)            a year of daily closes, for the horizon
//   candles(id, tf)      the chart sheet's bars
//   logo(id)             the venue's own mark for that market, from the address the venue gave and no other
//   find(q)              any market by its symbol or its name
// What a row's figures are, so that nothing on the glass is made up: a perp has no market cap, no pool and
// no holders. Its price is the mark, and the row gives the mark as its size too (fdv and mcap), so every
// place the page prints a coin's size prints the mark. `liq` is the open interest in dollars, there only
// because an island's record needs a depth to stand on: the page prints no LIQ for a perp. `created` is
// not known from the venue's API and is a stand-in thirty days back: the page prints no age for a perp.

import { rpc } from './_tx.mjs';      /* (the chain's node, asked one read-only thing: who signed a transaction. WHO IS IN THE WATER, below. Everything else in this file needs no key) */
const API = 'https://perp-api.phoenix.trade';
const SYM = /^[A-Za-z0-9]{1,12}$/;
const TF = { '1m': 60, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400 };

let asked = 0; export const calls = () => asked;
const get = async (path, ms = 7000) => {
  asked++; const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(API + path, { signal: c.signal, headers: { accept: 'application/json' } });
    if (!r.ok) { const e = new Error('phoenix answered ' + r.status + ' for ' + path.split('?')[0]); e.status = r.status; throw e; }
    return await r.json();
  } finally { clearTimeout(t); }
};
const list = (j, ...keys) => { if (Array.isArray(j)) return j; for (const k of keys) if (j && Array.isArray(j[k])) return j[k]; return []; };
const num = (v) => { const n = typeof v === 'string' ? parseFloat(v) : v; return Number.isFinite(n) ? n : null; };

/* The fixed facts change rarely (a listing, a new tier), and the list is a quarter of a megabyte: it is
   read once every five minutes per warm instance and thinned to what a picture needs. */
let FACTS = null, FACTS_AT = 0;
const thin = (m) => {
  const meta = m.metadata || {}, tier = (m.leverageTiers || [])[0] || {}, risk = m.riskFactors || {}, lots = Math.pow(10, m.baseLotsDecimals || 0);
  return {
    s: m.symbol, name: meta.name || m.symbol, kind: meta.assetClass || (/^(EUR|GBP|USD|JPY|AUD|CAD|CHF|NZD){2}$/.test(m.symbol) ? 'fx' : 'other'), logo: meta.logoUri || '', about: String(meta.description || '').slice(0, 400),
    open: m.marketStatus === 'active', iso: !!m.isolatedOnly,
    /* the most leverage Phoenix gives the smallest size tier, and the biggest position that still gets it */
    lev: num(tier.maxLeverage) || 1, top: tier.maxSizeBaseLots ? tier.maxSizeBaseLots / lots : null,
    /* maintenance margin as a share of initial margin (Phoenix: 50% on every market read on 4 Dec 2026) */
    keep: risk.maintenanceBps != null ? risk.maintenanceBps / 10000 : null,
    fee: num(m.takerFee), step: 1 / lots, every: m.fundingIntervalSeconds || 3600,
  };
};
const facts = async () => {
  if (FACTS && Date.now() - FACTS_AT < 300000) return FACTS;
  const arr = list(await get('/v1/view/exchange/markets', 9000), 'markets', 'data').filter((m) => m && SYM.test(String(m.symbol || '')));
  if (!arr.length) { if (FACTS) return FACTS; throw new Error('phoenix gave no markets'); }
  FACTS = new Map(arr.map((m) => [m.symbol, thin(m)])); FACTS_AT = Date.now();
  return FACTS;
};

export const clean = (sym) => { const s = String(sym || '').trim(); return SYM.test(s) ? s : ''; };
export const forget = () => { FACTS = null; FACTS_AT = 0; };

/* The asked markets with the latest reading. `fund` is Phoenix's current funding rate for one hour, in
   percent (their three figures are the hour, eight hours and the year, and only percent makes them a
   plausible market: 0.0013 an hour is 11.7 a year). A positive rate is paid by longs to shorts. */
export const perps = async (syms) => {
  const F = await facts(), want = (syms && syms.length ? syms : [...F.keys()]).map(clean).filter((s) => F.has(s));
  /* (one market asked for, as the line asks every two seconds: the venue's own door for one, a few hundred bytes where the whole list is tens of thousands) */
  const stats = want.length === 1 ? [await get('/v1/market/' + want[0] + '/stats/latest')] : list(await get('/v1/markets/stats/latest'), 'data', 'markets', 'stats'), by = new Map(stats.map((x) => [x.symbol, x]));
  const fish = [];
  for (const s of want) {
    const f = F.get(s), x = by.get(s);
    /* a market with no reading yet (Phoenix skips a listing until its first price) is passed on without one */
    fish.push(x ? { ...f, mark: num(x.mark_price), index: num(x.oracle_price), was: num(x.prev_day_mark_price), fund: num(x.current_funding_rate), oi: num(x.open_interest), vol: num(x.day_volume_usd), at: Number(x.timestamp_ms) || null } : { ...f, mark: null });
  }
  return { at: Date.now(), venue: 'phoenix', fish };
};

/* WHAT A CAST WOULD BE. One isolated position, opened at the mark with a market order.
     bait   the collateral put on this one hook, in USDC. Isolated: it is all that can be lost here
     lev    the multiple of the bait that is traded, held to what Phoenix allows that market
   Phoenix's rule (docs, "Margin Math" and "Leverage Tiers"): initial margin is notional ÷ the tier's max
   leverage, maintenance is `keep` of that, and a position can be liquidated when what is left of the
   collateral is less than maintenance. With q coins, entry P0, fee rate t and k = keep ÷ max leverage:
     what is left at price P   E = bait − fee + side · q · (P − P0)
     maintenance at price P    M = q · P · k
   and the two meet at
     long    P = P0 · (1 − 1/lev + t) ÷ (1 − k)
     short   P = P0 · (1 + 1/lev − t) ÷ (1 + k)
   The float's height is E ÷ bait, the app's one law for height: what it is worth over what was put in.
   So the cast starts a hair under the line (the fee), and the shark waits at `deep`, which is near
   lev · k: the more leverage, the higher he sits. Funding and price impact are left out, and said so. */
export const cast = (m, side, lev, bait) => {
  const up = side !== 'short', P0 = m.mark, t = m.fee || 0;
  if (!(P0 > 0) || !(bait > 0)) return null;
  const L = Math.min(Math.max(1, +lev || 1), m.lev || 1), k = (m.keep == null ? 0.5 : m.keep) / (m.lev || 1);
  const q = bait * L / P0, notional = bait * L, fee = notional * t;
  const liq = up ? P0 * (1 - 1 / L + t) / (1 - k) : P0 * (1 + 1 / L - t) / (1 + k);
  /* at 1× a long cannot be liquidated above zero, and the sum says so by going to zero or below */
  const shark = liq > 0 ? liq : 0;
  const height = (P) => (bait - fee + (up ? 1 : -1) * q * (P - P0)) / bait;
  /* the price at which closing would hand back exactly the bait: the fee is paid going in and coming out */
  const even = up ? P0 * (1 + t) / (1 - t) : P0 * (1 - t) / (1 + t);
  return {
    s: m.s, side: up ? 'long' : 'short', lev: L, most: m.lev, bait, entry: P0, size: q, notional, fee,
    start: height(P0), even,
    shark, away: shark > 0 ? (shark - P0) / P0 : null, deep: shark > 0 ? height(shark) : 0,
    /* dollars an hour at the current rate: positive is paid by this position, negative is paid to it */
    nibble: m.fund == null ? null : notional * (m.fund / 100) * (up ? 1 : -1),
    estimate: true,
  };
};

export const bars = async (sym, tf = '5m', n = 240) => {
  const s = clean(sym), step = TF[tf]; if (!s || !step) return null;
  const F = await facts(); if (!F.has(s)) return null;
  const to = Date.now(), from = to - step * 1000 * Math.min(Math.max(10, n | 0), 1000);
  const j = await get(`/v1/candles_v2/${s}?timeframe=${tf}&from=${from}&to=${to}&limit=${Math.min(1000, n | 0)}`, 9000);
  /* [when (ms), open, high, low, close, volume in the coin]: the mark's own bar where Phoenix gives one, since TP, SL and liquidation are judged on the mark */
  return { s, tf, rows: list(j, 'bars').map((b) => [b.time, num(b.markOpen ?? b.open), num(b.markHigh ?? b.high), num(b.markLow ?? b.low), num(b.markClose ?? b.close), num(b.volume) || 0]).filter((r) => r[4] > 0).sort((a, b) => a[0] - b[0]) };
};

export const state = async () => { const j = await get('/v1/view/exchange/status'); return { up: !!j.active, gated: !!j.gated, withdrawals: !!j.withdrawalsAvailable }; };

// ── THE PERPS SEA ─────────────────────────────────────────────────────────────────
export const is = (h) => /^phoenix_[A-Za-z0-9]{1,12}$/.test(String(h || '')), bare = (h) => String(h || '').slice(8);
const HOME = 'SOL', TIDE5 = ['BTC', 'ETH', 'SOL', 'HYPE', 'BNB'], WIDE = 21;
const row = (f, x, rank) => {
  const mark = num(x.mark_price), was = num(x.prev_day_mark_price), vol = num(x.day_volume_usd) || 0, oi = (num(x.open_interest) || 0) * mark, day = was > 0 ? (mark / was - 1) * 100 : null;
  return { id: 'phoenix_' + f.s, net: 'phoenix', pool: 'phoenix_' + f.s, dex: 'phoenix-perps', ticker: f.s, name: f.name, rank,
    price: mark, fdv: mark, mcap: mark, liq: Math.max(oi, 1), created: Date.now() - 2592000000,
    ch: { m5: null, h1: null, h6: null, h24: day }, tx: { m5: [0, 0, 0, 0], h1: [0, 0, 0, 0], h24: [0, 0, 0, 0] }, vol: { m5: null, h1: null, h24: vol },
    logo: /^https:\/\/phoenixcdn\.trade\//.test(f.logo), logoFocus: null, dev: null, holdersN: null,
    /* what the page reads for a perp, and the line's rules with it (17-line.js takes this as its market) */
    perp: { s: f.s, name: f.name, kind: f.kind, open: f.open, mark, index: num(x.oracle_price), was, day: day === null ? null : day / 100, oi, vol, fund: num(x.current_funding_rate), lev: f.lev, keep: f.keep, fee: f.fee, every: f.every } };
};
const stats = async () => new Map(list(await get('/v1/markets/stats/latest'), 'data', 'markets', 'stats').map((x) => [x.symbol, x]));
/* the home market first (this is Solana's venue, and its own coin trades every hour of every day), then the busiest of the last day; the five big fish are always among them,
   because they swim under every island and a tap on one has to have somewhere to go */
export const feed = async () => {
  const F = await facts(), S = await stats(), live = [...F.values()].filter((f) => f.open && S.has(f.s) && num(S.get(f.s).mark_price) > 0);
  const byVol = live.slice().sort((a, b) => (num(S.get(b.s).day_volume_usd) || 0) - (num(S.get(a.s).day_volume_usd) || 0)), pick = byVol.slice(0, WIDE);
  for (const s of TIDE5) { const f = F.get(s); if (f && live.includes(f) && !pick.includes(f)) pick.push(f); }
  pick.sort((a, b) => (b.s === HOME) - (a.s === HOME));
  return { at: Date.now(), nets: ['phoenix'], wide: true, all: live.length, isles: pick.map((f, i) => row(f, S.get(f.s), i + 1)) };
};
const one = async (id) => { const s = bare(id), F = await facts(), f = F.get(s); if (!f) { const e = new Error('phoenix does not list ' + s); e.status = 404; throw e; } return f; };
export const island = async (id) => { const f = await one(id), x = await get('/v1/market/' + f.s + '/stats/latest'); return { at: Date.now(), isle: row(f, x, 0) }; };
/* WHO IS IN THE WATER (8 Dec 2026, Zac: "we want to give the same or more epic info on perps as we do for the trenches ... the idea is that our info gives you EDGE"). What
   makes a trenches island worth looking at is people: who is up, who is under water. A perps island had nobody, because the venue's public fills name no trader. But each
   fill is a transaction, and a transaction says who signed it. So, read-only and a little at a time:
     who signed   the biggest orders of the last 200 fills not asked about yet, a few each reading: one getTransaction each (the chain's node, the house's key; an answer never
                  changes, so it is kept and never asked twice)
     what they hold   the venue's own public answer for that wallet (/v1/trader/state): its position on this market, if it still has one. Its side, its size, its entry; and
                  its leverage as the venue's own figures give it: everything the account holds, at entry, over what the account is worth (a cross account's positions
                  share one purse, so that is the truth of how hard each is pulled). A wallet with no account at the venue (a router, a market maker's key) is marked once
                  and not asked again
     the roster   who was found holding is kept and read again every minute and a half; who has gone flat is dropped. It fills over a few readings and is never complete:
                  it is the takers of the last hours who still hold, and it says so (snapshotAt, max)
   Handed to the page in the shape a coin's crowd has (addr, pct of the open interest, avg: the entry), each row carrying `line` so the page hangs it by a line's rule, not a
   coin's: a short rises as the price falls. Nothing here signs, sends or needs a wallet: the node is asked to read, the venue to answer what it publishes */
const ROSTER = new Map(), CROWD = { sigs: 10, reads: 10, keep: 90e3, most: 60, least: 50 },      /* (least: a position under fifty dollars is dust and is not hung) */
  uiNum = (x) => (x && typeof x === 'object' ? num(x.ui) : num(x));
const pool = async (items, n, fn) => { let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; try { await fn(items[k]); } catch (e) { /* one that did not answer is asked next time */ } } })); };
const traders = async (f, kv) => { const key = 'phx:roster:' + f.s, now = Date.now(); let R = ROSTER.get(f.s) || null; if (!R && kv) { try { R = await kv.get(key); } catch (e) {} } if (!R || !R.sig || !R.w) R = { sig: {}, w: {} };
  const [j, st] = await Promise.all([get('/v1/trades/' + f.s + '/fills?limit=200'), get('/v1/market/' + f.s + '/stats/latest').catch(() => null)]), tx = new Map();
  for (const r of list(j, 'data')) { if (/uncross|liquidat/i.test(String(r.instructionType || ''))) continue; const q = Math.abs(num(r.quoteQty) || 0), k = String(r.transactionSignature || ''); if (!q || k.length < 40) continue; tx.set(k, (tx.get(k) || 0) + q); }
  const orders = [...tx.entries()].sort((a, b) => b[1] - a[1]);
  await pool(orders.filter(([s]) => R.sig[s] === undefined).slice(0, CROWD.sigs).map(([s]) => s), 5, async (s) => { const g = await rpc('getTransaction', [s, { maxSupportedTransactionVersion: 0, encoding: 'json', commitment: 'confirmed' }], 4000), m = g && g.transaction && g.transaction.message, keys = m ? m.accountKeys || m.staticAccountKeys || [] : [], n = m && m.header ? m.header.numRequiredSignatures : 0; R.sig[s] = keys.slice(0, Math.min(n, 3)).join(','); });
  const took = new Map(); for (const [s, q] of orders) for (const W of String(R.sig[s] || '').split(',').filter(Boolean)) took.set(W, (took.get(W) || 0) + q);
  for (const [W, q] of took) { const o = R.w[W] || (R.w[W] = { at: 0 }); o.q = Math.round(q); o.seen = now; }
  const due = Object.entries(R.w).filter(([, o]) => !o.none && now - (o.at || 0) > CROWD.keep).sort((a, b) => (a[1].at ? 1 : 0) - (b[1].at ? 1 : 0) || (b[1].p ? 1 : 0) - (a[1].p ? 1 : 0) || (b[1].q || 0) - (a[1].q || 0)).slice(0, CROWD.reads).map(([W]) => W);
  await pool(due, 5, async (W) => { const o = R.w[W]; o.at = now; const s = await get('/v1/trader/state/' + W, 5000), snap = (s && s.snapshot) || {}, state = (snap.capabilities && snap.capabilities.state) || 'unknown';
    if (state === 'uninitialized') { o.none = 1; delete o.p; return; } let best = null;
    for (const sub of snap.subaccounts || []) { const P = sub.positions || [], mine = P.find((p) => p.symbol === f.s && Number(p.basePositionLots)); if (!mine) continue;
      const lots = Number(mine.basePositionLots), size = Math.abs(lots) * f.step, entry = num(mine.entryPriceUsd), g = sub.margin || {}, worth = uiNum(g.portfolioValue) || uiNum(g.effectiveCollateral) || (num(sub.collateral) || 0) / 1e6, gross = P.reduce((a, p) => a + Math.abs(num(p.virtualQuotePositionLots) || 0) / 1e6, 0);
      if (!(size > 0) || !(entry > 0) || !(worth > 0) || size * entry < CROWD.least) continue; const c = { side: lots > 0 ? 'long' : 'short', size, entry, lev: Math.round(Math.min(Math.max((gross || size * entry) / worth, 0.05), (f.lev || 25) * 1.5) * 100) / 100, coll: Math.round(worth * 100) / 100, cross: sub.subaccountIndex === 0, n: P.filter((p) => Number(p.basePositionLots)).length };
      if (!best || c.size > best.size) best = c; }
    if (best) { o.p = best; o.flat = 0; } else { delete o.p; o.flat = (o.flat || 0) + 1; } });
  for (const [W, o] of Object.entries(R.w)) if (!o.p && !o.none && (o.flat || 0) >= 2 && now - (o.seen || 0) > 3600e3) delete R.w[W];      /* (flat twice and not seen taking for an hour: off the roster) */
  { const ws = Object.entries(R.w); if (ws.length > 400) for (const [W] of ws.sort((a, b) => (a[1].seen || 0) - (b[1].seen || 0)).slice(0, ws.length - 400)) delete R.w[W]; const ss = Object.keys(R.sig); if (ss.length > 400) for (const k of ss.slice(0, ss.length - 400)) if (!tx.has(k)) delete R.sig[k]; }      /* (four hundred signatures and as many wallets at most: what is kept stays a small thing to keep) */
  ROSTER.set(f.s, R); if (kv) { try { await kv.set(key, R); } catch (e) {} }
  const oi = st ? num(st.open_interest) || 0 : 0, rows = Object.entries(R.w).filter(([, o]) => o.p).sort((a, b) => b[1].p.size - a[1].p.size).slice(0, CROWD.most), all = Math.max(oi, rows.reduce((a, [, o]) => a + o.p.size, 0)) || 1;
  return { rows: rows.map(([W, o]) => ({ addr: W, pct: Math.max(0.0001, (o.p.size / all) * 100), avg: o.p.entry, buys: 1, sells: 0, rpnl: null, label: '', line: { ...o.p, read: o.at } })), known: Object.values(R.w).filter((o) => !o.none).length, asked: Object.keys(R.sig).length, orders: orders.length }; };
export const crowd = async (id, kv) => { const f = await one(id), base = { at: Date.now(), snapshotAt: null, max: 0, source: 'phoenix', perp: true, holdersN: null, dev: null, about: f.about, mintAuth: null, freezeAuth: null, honeypot: null, holders: [] };
  try { const t = await traders(f, kv); base.holders = t.rows; base.max = CROWD.most; base.snapshotAt = Date.now(); base.roster = { known: t.known, asked: t.asked, orders: t.orders }; } catch (e) { base.why = String((e && e.message) || e).slice(0, 120); } return base; };
/* The venue's public fills name no trader, and no side is documented for them (the quantity comes signed, and what the sign means is not written down in the pages read on
   4 Dec 2026). So no trade is passed to the page's tape: only what is certain of the last five minutes. How many fills, how many dollars, and how many of them were liquidations,
   which the venue does say (the instruction that made each fill). */
/* THE INTEL (6 Dec 2026, Zac: "we need INTEL to make u take GOOD perps trades"): what the venue's public book and fills say, counted, never a forecast.
     flow    who has been taking, in dollars, over the window the last 200 fills cover. A fill's base quantity comes signed and its quote quantity with the
             opposite sign: the taker's own books (gave coin, got dollars: sold). Read that way, the side with the bigger dollars is the side that crossed the
             spread; an auction's uncrossing has no taker and is left out. Checked against the mark the day it was written: the window that fell was sellers'
     book    the depth on each side: dollars of bids from the middle down to 1% under it, and of asks up to 1% over it
     out     the market's open interest closed at once into the book on one side (every long selling, every short buying), walked level by level: the move it
             would make, or the book's own end if it ran out (said as more than) */
const intel = (fills, book, oi) => { const o = {};
  const rows = list(fills, 'data').filter((r) => !/uncross/i.test(String(r.instructionType || ''))); let buy = 0, sell = 0, t0 = Infinity, t1 = 0;
  for (const r of rows) { const b = num(r.baseQty), q = Math.abs(num(r.quoteQty) || 0), ts = Date.parse(r.timestamp); if (!b || !q || !(ts > 0)) continue; if (b > 0) buy += q; else sell += q; t0 = Math.min(t0, ts); t1 = Math.max(t1, ts); }
  if (buy + sell > 0 && t1 > t0) o.flow = { buy, sell, mins: Math.max(1, Math.round((t1 - t0) / 60000)) };
  /* WHO IS TRADING (7 Dec 2026, Zac, with a whale-flow tracker's pages: "do we need more epic perps alpha details?"). The venue's public fills name no wallet, so the honest
     version is by size: the fills of one transaction are one taker order; each order is sorted by what it was worth, whales from $25K, dolphins from $2.5K, fish from $250 and
     minnows under, and each class's buying and selling over the same window. Liquidations are left out: nobody chose them */
  { const tx = new Map(); for (const r of rows) { if (/liquidat/i.test(String(r.instructionType || ''))) continue; const b = num(r.baseQty), q = Math.abs(num(r.quoteQty) || 0), k = String(r.transactionSignature || r.timestamp); if (!b || !q) continue; const t = tx.get(k) || { b: 0, q: 0 }; t.b += b; t.q += q; tx.set(k, t); }
    const C = [['whale', 25000], ['dolphin', 2500], ['fish', 250], ['minnow', 0]].map(([k, at]) => ({ k, at, buy: 0, sell: 0, n: 0 }));
    for (const t of tx.values()) { const c = C.find((x) => t.q >= x.at); c.n++; if (t.b > 0) c.buy += t.q; else c.sell += t.q; }
    if (tx.size && o.flow) o.who = C.map((c) => ({ k: c.k, at: c.at, buy: Math.round(c.buy), sell: Math.round(c.sell), n: c.n })); }
  const bids = (book && Array.isArray(book.bids) ? book.bids : []).map((x) => [num(x[0]), num(x[1])]).filter((x) => x[0] > 0 && x[1] > 0), asks = (book && Array.isArray(book.asks) ? book.asks : []).map((x) => [num(x[0]), num(x[1])]).filter((x) => x[0] > 0 && x[1] > 0);
  if (bids.length && asks.length) { const mid = (bids[0][0] + asks[0][0]) / 2, upTo = (L, edge, below) => L.reduce((u, [p, z]) => ((below ? p >= edge : p <= edge) ? u + p * z : u), 0);
    o.book = { mid, down1: upTo(bids, mid * 0.99, true), up1: upTo(asks, mid * 1.01, false) };
    const walk = (L) => { let left = oi, at = L[0][0]; for (const [p, z] of L) { const t = Math.min(left, z); left -= t; at = p; if (left <= 1e-9) break; } return { move: at / mid - 1, more: left > 1e-9 }; };
    if (oi > 0) o.out = { oi, longs: walk(bids), shorts: walk(asks) }; }
  return o; };
export const pulse = async (id) => {
  const f = await one(id), now = Date.now(), [j, book, st] = await Promise.all([get('/v1/trades/' + f.s + '/fills?limit=200'), get('/v1/view/orderbook/' + f.s).catch(() => null), get('/v1/market/' + f.s + '/stats/latest').catch(() => null)]); let n = 0, usd = 0, liq = 0, liqUsd = 0, last = null;
  for (const r of list(j, 'data')) { const ts = Date.parse(r.timestamp); if (!(ts > 0)) continue; if (!last) last = { ts, price: num(r.price) }; if (now - ts > 300000) continue;
    const q = Math.abs(num(r.quoteQty) || 0); n++; usd += q; if (/liquidat/i.test(String(r.instructionType || ''))) { liq++; liqUsd += q; } }
  return { at: now, trades: [], fills: { n, usd, liq, liqUsd, last, full: list(j, 'data').length >= 200 && n >= 200, ...intel(j, book, st ? num(st.open_interest) || 0 : 0) } };
};
/* (no all-time high is said: a year of bars is a year's high, and the page would letter it ATH) */
export const chart = async (id) => { const f = await one(id), b = await bars(f.s, '1d', 365), rows = (b && b.rows) || [];
  return { at: Date.now(), frame: 'day', line: rows.map((r) => [r[0], r[4]]), ath: 0, athAt: null }; };
/* the chart sheet's bars: the venue's own, with the bar's volume said in dollars as every other sea's is (the venue gives it in the coin: times that bar's close) */
export const candles = async (id, tf) => { const f = await one(id), b = await bars(f.s, tf, 240); if (!b) return null; return { at: Date.now(), tf, rows: b.rows.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5] * r[4]]) }; };
/* the picture: fetched from the address the venue's own list gave for that market, on the venue's own picture host, and from nowhere else */
export const logo = async (id) => { const f = await one(id); if (!/^https:\/\/phoenixcdn\.trade\/[A-Za-z0-9/._-]+\.(svg|png|webp)$/.test(f.logo)) return null;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
  try { const r = await fetch(f.logo, { signal: c.signal }); if (!r.ok) return null; const type = String(r.headers.get('content-type') || '').split(';')[0].trim(); if (!/^image\/(svg\+xml|png|webp)$/.test(type)) return null;
    const buf = Buffer.from(await r.arrayBuffer()); return buf.length > 0 && buf.length < 400000 ? { type, buf } : null; } catch (e) { return null; } finally { clearTimeout(t); } };
export const find = async (q) => { const ask = String(q || '').trim().replace(/^\$+/, '').toLowerCase(); if (!ask || !/^[a-z0-9 .&'-]{1,40}$/.test(ask)) return { at: Date.now(), isle: null };
  const F = await facts(), all = [...F.values()].filter((f) => f.open), f = all.find((m) => m.s.toLowerCase() === ask) || all.find((m) => m.name.toLowerCase() === ask) || all.find((m) => m.s.toLowerCase().startsWith(ask)) || all.find((m) => m.name.toLowerCase().includes(ask));
  if (!f) return { at: Date.now(), isle: null }; const S = await stats(), x = S.get(f.s); return { at: Date.now(), isle: x && num(x.mark_price) > 0 ? row(f, x, 99) : null }; };
/* the five big fish, on the perps sea, in the shape the tide's answer has: the venue's own mark and its day. What the venue does not say (a week, a rank, a supply, an all-time
   high) is null, and the page prints nothing for it */
export const tide = async () => { const F = await facts(), S = await stats();
  return { at: Date.now(), venue: 'phoenix', fish: TIDE5.map((id) => { const f = F.get(id), x = S.get(id), mark = x ? num(x.mark_price) : null, was = x ? num(x.prev_day_mark_price) : null;
    return { id, price: mark, change: mark > 0 && was > 0 ? mark / was - 1 : null, ch1h: null, ch7d: null, name: f ? f.name : '', rank: null, mc: x ? num(x.market_cap) : null, fdv: null, vol: x ? num(x.day_volume_usd) : null, hi: null, lo: null, ath: null, athPct: null, athAt: null, circ: x ? num(x.circulating_supply) : null, max: null, spark: null }; }) }; };
/* a big fish's chart there: the venue's bars over the day, the week, the month or the year, at most about ninety of them, as [when, open, high, low, close] */
export const fishChart = async (id, days) => { const want = { 1: ['15m', 96], 7: ['1h', 168], 30: ['4h', 180], 365: ['1d', 365] }[days], s = clean(id); if (!want || !TIDE5.includes(s)) return null;
  const b = await bars(s, want[0], want[1]), src = (b && b.rows) || [], k = Math.max(1, Math.ceil(src.length / 92)), rows = [];
  for (let i = src.length % k; i < src.length; i += k) { const g = src.slice(i, i + k); rows.push([g[0][0], g[0][1], Math.max(...g.map((r) => r[2])), Math.min(...g.map((r) => r[3])), g[g.length - 1][4]]); }
  return { at: Date.now(), id: s, days, rows }; };

