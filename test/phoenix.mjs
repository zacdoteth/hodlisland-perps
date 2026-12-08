// node test/phoenix.mjs · holds the office's reading of Phoenix (api/_phoenix.mjs) to the live venue.
// It asks Phoenix's public market data and nothing else: no key, no wallet, no order.
// Ends with exit code 1 if a figure a picture would stand on is missing or a sum does not hold.
import * as PHX from '../api/_phoenix.mjs';

let bad = 0;
const ok = (cond, what) => { if (!cond) { bad++; console.log('  FAIL  ' + what); } else console.log('  ok    ' + what); };
const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1e-9, Math.abs(b));
const usd = (n) => '$' + (n >= 1000 ? n.toFixed(0) : n >= 10 ? n.toFixed(2) : n.toPrecision(4));

const st = await PHX.state();
console.log(`exchange: up ${st.up} · gated ${st.gated} · withdrawals ${st.withdrawals}`);
ok(st.up === true, 'the exchange says it is up');

const FIVE = ['BTC', 'ETH', 'SOL', 'HYPE', 'BNB'];
const { fish } = await PHX.perps(FIVE);
ok(fish.length === 5, 'the five big fish are all listed on Phoenix');
for (const f of fish) {
  console.log(`  ${f.s.padEnd(5)} mark ${usd(f.mark).padStart(9)} · was ${usd(f.was).padStart(9)} · up to ${String(f.lev).padStart(2)}× · keep ${f.keep} · fee ${(f.fee * 100).toFixed(3)}% · funding ${f.fund == null ? '?' : f.fund.toFixed(5)}%/h · OI ${f.oi}`);
  ok(f.mark > 0 && f.was > 0, `${f.s} has a mark and a yesterday`);
  ok(f.lev >= 2 && f.keep > 0 && f.keep < 1 && f.fee > 0 && f.fee < 0.01, `${f.s} has its leverage, maintenance factor and fee from the venue`);
}

const sol = fish.find((f) => f.s === 'SOL');
console.log(`\na $100 bait on SOL at ${usd(sol.mark)} (max ${sol.lev}×):`);
console.log('  side   lev   size      fee     starts   shark at    away     shark height   funding/h');
let lastAway = Infinity;
for (const side of ['long', 'short']) for (const lev of [2, 5, 10, sol.lev]) {
  const c = PHX.cast(sol, side, lev, 100);
  console.log(`  ${side.padEnd(5)}  ${String(c.lev).padStart(2)}×  ${c.size.toFixed(3).padStart(7)}  ${usd(c.fee).padStart(7)}  ${c.start.toFixed(4)}×  ${usd(c.shark).padStart(8)}  ${(c.away * 100).toFixed(2).padStart(6)}%   ${c.deep.toFixed(3)}×        ${c.nibble == null ? '?' : (c.nibble >= 0 ? '−' : '+') + usd(Math.abs(c.nibble))}`);
  if (side === 'long') { ok(c.shark < c.entry, `long ${lev}×: the shark is below the entry`); ok(Math.abs(c.away) < lastAway, `long ${lev}×: more leverage brings him nearer`); lastAway = Math.abs(c.away); }
  else ok(c.shark > c.entry, `short ${lev}×: the shark is above the entry in price`);
  ok(c.start < 1 && c.start > 0.98, `${side} ${lev}×: the cast starts a hair under the line (the fee)`);
  ok(near(c.deep, c.lev * (sol.keep / sol.lev) * (c.shark / c.entry), 1e-9), `${side} ${lev}×: at the shark what is left equals maintenance`);
  ok(c.deep > 0 && c.deep <= 0.52, `${side} ${lev}×: the shark is never above half the bait`);
}
const over = PHX.cast(sol, 'long', 999, 100);
ok(over.lev === sol.lev, 'leverage past the venue\'s limit is held to it');
ok(PHX.cast(sol, 'long', 5, 0) === null, 'no bait, no cast');
ok(PHX.clean('SOL;drop') === '' && PHX.clean('../x') === '', 'a symbol that is not letters and digits is refused');
ok((await PHX.perps(['NOSUCHCOIN1'])).fish.length === 0, 'a symbol Phoenix does not list is not passed on');

const b = await PHX.bars('SOL', '5m', 60);
ok(b && b.rows.length >= 30, `candles: ${b ? b.rows.length : 0} five-minute bars of SOL`);
ok(b.rows.every((r, i) => i === 0 || r[0] > b.rows[i - 1][0]), 'candles are oldest first');
ok(near(b.rows[b.rows.length - 1][4], sol.mark, 0.02), 'the last bar closes within 2% of the mark');

console.log(bad ? `\n${bad} FAILED` : '\nall held');
process.exit(bad ? 1 : 0);
