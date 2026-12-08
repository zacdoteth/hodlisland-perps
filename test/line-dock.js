// FUWARI · the dock's line (src/49-angler.js, on trial behind ?perps): the picture holds to the rules. Run through the harness:
//   node test/shot.mjs fuwari.html - --w 402 --h 716 --dpr 3 --touch --gpu --flags isle=oikaze.perps=SOL-long-10-100.line=fish --wait 12000 --steps "$(cat test/line-dock.js)" --quiet
// (line=fish: it holds the fishing picture, the rod and the float. The line is you is the picture since 5 Dec 2026, and test/tackle.mjs holds that one's lens and take)
// and once more with --flags isle=oikaze (no ?perps): then it holds the one thing that matters there, that nothing of the line exists.
// It answers with one line of JSON whose "bad" is the list of what is not as it should be (an empty list is a pass). The process ends 0 either way: read the line.
// What it holds, on the sample sea with play money: the flag cast one line and the bait left the purse; on a phone the water stands on the upper golden line; the float's knot,
// the coin, the crab and the shark's nose each stand on the ruler's own rung for their height (within a pixel and a half: height is truth); the tags say the market's words;
// the shark's mood follows how far the mark is from him; a crab past the shark is refused; and a mark staged past the crab cuts the line, hands back what the rules say, and leaves nothing drawn or saved.
(async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), F = window.__fuwari, A = F.ANGLER, K = F.KANTOKU, L = F.LINE, out = {};
  if (!A || !A.on) { out.withoutTheFlagNothingIsBuilt = !!A && !A.built && !A.parts && !document.querySelector('.tag.ang') && F.HERO.rodOn === undefined && F.STORE.s.line === null; out.bad = Object.keys(out).filter((k) => out[k] === false); return JSON.stringify(out); }
  for (let i = 0; i < 40 && !(A.p && A.m); i++) await wait(250);
  const p = A.p, m = A.m; out.theFlagCastALine = !!p && p.open && p.lev === 10 && p.bait === 100 && p.side === 'long' && p.tp > p.entry && p.sl < p.entry; if (!out.theFlagCastALine) return JSON.stringify({ ...out, bad: ['theFlagCastALine'] });
  const cash0 = (await F.WORLD.harbour.account()).cash; out.theBaitLeftThePurse = Math.abs(cash0 - 900) < 1e-6; out.itIsSaved = !!F.STORE.s.line && !!F.STORE.s.line.ps && F.STORE.s.line.ps.length === 1 && F.STORE.s.line.ps[0].bait === 100;
  await wait(2600); A.snap(); await wait(120);
  const phone = K.W < 560; out.waterY = +A.waterY().toFixed(1); { const B = A.band || [0, 1], g = (B[0] + (B[1] - B[0]) / (1.618034 * 1.618034)) * K.H; out.golden = +g.toFixed(1); out.theWaterIsOnTheUpperGoldenLine = !phone || Math.abs(A.waterY() - g) < 2; }      /* (the golden line of the free band, under the top row and over the caption, since 5 Dec 2026) */
  const W = A.where, S = A.see, pj = {}, rung = (h) => { K.project(W.COL.x, F.skyHeight(Math.max(h, 1e-9)) * 10, W.RULER_Z, pj); return pj.y; }, at = (x, y, z) => { K.project(x, y, z, pj); return pj.y; };
  const h = L.height(p, m.mark), off = { float: at(S.colX, S.knotY, W.NEAR_Z) - rung(h), coin: at(S.colX, S.coinY, W.NEAR_Z) - rung(L.height(p, p.tp)), crab: at(W.COL.x, S.crabY, W.SHARK_Z) - rung(L.height(p, p.sl)), shark: at(S.sharkX, S.sharkY, W.SHARK_Z) - rung(L.deep(p)) };
  out.offRungPx = Object.fromEntries(Object.entries(off).map(([k, v]) => [k, +v.toFixed(2)])); out.everyPartStandsOnItsRung = Object.values(off).every((v) => Math.abs(v) < 1.5);
  const txt = [...document.querySelectorAll('.tag.ang.on')].map((e) => e.textContent).join(' | '); out.tags = txt; out.theTagsSayTheMarketsWords = /SOL ▲ LONG 10×/.test(txt) && /TP\$/.test(txt.replace(/ /g, '')) && /SL\$/.test(txt.replace(/ /g, '')) && /LIQ≈\$/.test(txt.replace(/ /g, ''));
  out.heHoldsTheRod = F.HERO.state !== 'pier' || F.HERO.rodOn === true; out.sharkAwakeAtTenTimes = A.mood === 1;
  // with the crab taken off, the mark can go down to him: inside five percent he is sitting up with his fork
  A.aim('crab', null); await A.stage(-0.045); await wait(300); out.awayPct = A.p ? +(L.away(p, A.m.mark) * 100).toFixed(2) : null; out.fivePercentFromHimHeIsAtTable = !!A.p && Math.abs(L.away(p, A.m.mark)) < 0.05 && A.mood === 2;
  out.aCrabIsSetUnderTheFloat = A.aim('crab', L.markAt(p, 0.45)) && !A.aim('crab', L.shark(p) * 0.99);
  // past the crab: the line is cut at that mark, the purse has what the rules hand back, and nothing is left on the glass but the one line that says so
  const q = { ...p }, mark = p.sl * 0.999, want = L.reel(q, mark, 'cut', Date.now()).back; F.WORLD.harbour.lineStage('SOL', mark); for (let i = 0; i < 24 && A.p; i++) await wait(250); await wait(500);
  const cash1 = (await F.WORLD.harbour.account()).cash; out.pastTheCrabTheLineIsCut = !A.p && !!A.last && A.last.why === 'cut'; out.thePurseHasWhatTheRulesHandBack = Math.abs(cash1 - (900 + want)) < 0.05; out.back = A.last ? +A.last.back.toFixed(2) : null;
  out.nothingIsSaved = F.STORE.s.line === null; const on = [...document.querySelectorAll('.tag.ang.on')]; out.onlyTheEndingIsSaid = on.length === 1 && /SL hit/.test(on[0].textContent) && /play money/.test(on[0].textContent); out.end = on.map((e) => e.textContent).join(' | ');
  out.heLetsGoOfTheRod = F.HERO.rodOn === false;
  out.bad = Object.keys(out).filter((k) => out[k] === false); return JSON.stringify(out); })()
