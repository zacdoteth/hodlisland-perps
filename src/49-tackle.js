
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// THE DESK OF THE LINE · LONG and SHORT, and the console that casts (4 Dec 2026)
// On a market's island (the perps sea) nothing is bought, so BUY and SELL are away and LONG and
// SHORT stand in their place, each with its arrow. A press on either opens this desk: a console
// in the caption's place, never a sheet over the water, because the water is where the answer
// is drawn.
//   which way    the pair again, as a lens: the side you pressed is lit, and one press turns it.
//                Beside it the market and its mark, which is where the line would open
//   how much     the collateral, as the four shares of your cash every buy has (10% · 25% · 50% ·
//                MAX) and the pencil for any amount. Gold: it is your money
//   leverage     one dial, from 1× to the most the venue gives that market, resting at 3×. Beside
//                its word stands the liquidation price it makes, and how far off that is. Each stop's
//                mark in the track is as tall, and as red, as the days of the last thirty that
//                would have reached the liquidation price from there: the danger is drawn on the
//                dial before the knob is touched. A stop up is a breath into the balloon (a squeak
//                a note higher, ANGLER.pump); a stop down lets one out
//   the slide    casts. Until it reaches its end nothing has left the purse
//   the small i  what an order form says in a column (size, entry, LIQ, fees, funding), in the keys'
//                place while it is pressed. The slide stays: read, then cast
//   30 days      the one figure that keeps a first line alive: on how many of the market's last thirty
//                days a day's own move was as far as the liquidation price now is. Read from the
//                venue's daily bars, said in the small print, and it changes as the dial turns
// The picture answers every key as it is pressed (ANGLER.preview, 49-angler.js: the line this
// desk would cast, drawn as if it were out): turn the dial and the shark rises. So the shark is
// on the glass before anything is pressed, and leverage rests low.
// Play money unless the player has chosen real (49-phx.js, behind ?real=1): then the collateral is
// what the wallet's Phoenix account holds free, the small print begins with the word real, the dial
// stops short of the market's most (Phoenix refuses an order there), and the slide's end is the
// office's build and the wallet's own signature. Words on the glass are the market's own. Nothing
// here rewards how much or how often anyone trades.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const TACKLE = (() => {
  const TK = { open: false, side: 'long', lev: 3, share: 0.1, typed: '', pad: false, info: false, cash: 0, sym: '', stops: [1], busy: false, built: false, why: '', timer: 0, dotsFor: '', slT: '' };
  const REST = 3, SHARES = [[0.1, '10%'], [0.25, '25%'], [0.5, '50%'], [1, 'MAX']], STOPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100];
  /* LEVERAGE IS A PUMP (5 Dec 2026, Zac: "doing a leverage slider above the slide to long slider is weird like a double slider is bad ui ux … we want to make it as simple
     as possilbe"). Two sliders one over the other asked the thumb which one it was on. Now there is one: the slide that casts. Leverage is the number, a key that lets air
     out and a key that pumps it in, each press one stop and one stroke of the pump you are watching your animal work (hold the key and it keeps pumping); and the stops
     are a row of marks beside the number, a dot where no day of the last thirty would have reached the liquidation price from that stop and a red bar where some would,
     the stop you are on ringed. Read only: the keys do the work. ?lev=dial is the dial it was */
  const DIAL = String(flagVal('lev', '')) === 'dial';
  const NAMED = String(flagVal('slidename', '')) !== '0';      /* (THE SLIDE NAMES THE WHOLE TRADE, below) */
  const root = $('tackle'), kL = $('perL'), kS = $('perS');
  const sound = (fn, ...a) => { if (typeof VOICE !== 'undefined' && VOICE[fn]) VOICE[fn](...a); };
  const market = () => (typeof ANGLER !== 'undefined' && ANGLER.on ? ANGLER.m : null);
  const keys = () => { if (typeof SHELL !== 'undefined' && SHELL.perpKeys) SHELL.perpKeys(); };
  /* (the desk's own lens is for the line that is you: the subject is your animal at the pump. ?line=fish keeps the fishing picture's frame, where the subject is the line) */
  const lens = () => typeof ANGLER !== 'undefined' && ANGLER.you && typeof SHEETS !== 'undefined' && !!SHEETS.lens;
  /* the dial's stops: every whole number to ten, then the steps a trader reaches for, and the market's own most as the last one. Each stop is the same width under the thumb,
     so the low end, where a first line belongs, has as much room as the high end */
  const stopsFor = (most) => { const L = STOPS.filter((v) => v <= most); if (most > 1 && L[L.length - 1] !== most) L.push(most); return L.length ? L : [1]; };
  const real = () => typeof ANGLER !== 'undefined' && !!ANGLER.real, cap = () => (real() ? PHX.most() : Infinity);
  const amount = () => (TK.typed !== '' ? Math.min(+TK.typed || 0, 1e9) : Math.floor(Math.min(TK.cash * TK.share, cap()) * 100) / 100);      /* (a share of real money stops at the week's cap for one line) */
  /* where the desk stands, for the fishing frame (ANGLER.frame): under 900 px it is the foot of the glass, as on a phone, and the angler is handed its top edge so the shark
     is framed above it; from 900 px it is a plate in the right corner, and the angler is handed its left edge so the shark's reach stays clear of it. The width is the
     stylesheet's own (its rule for the plate begins at 900 px): a window between a phone and a wide one has the phone's desk */
  const measure = () => { if (typeof ANGLER === 'undefined') return; const r = TK.open ? root.getBoundingClientRect() : null, foot = KANTOKU.W < 900; ANGLER.deskTop = r && foot ? r.top : 0; ANGLER.deskLeft = r && !foot ? r.left : 0; };
  TK.measure = measure; root.addEventListener('animationend', measure); window.addEventListener('resize', () => { if (TK.open) requestAnimationFrame(measure); });      /* (measured again where it comes to rest, and whenever the window changes: THE PLAN KEEPS ITS FRAME, 40-shell.js) */

  /* THIRTY DAYS (Zac, 4 Dec 2026: "whatever helps you make GOOD trades ... to make our app USEFUL and not just beuatifuly"). What a beginner most needs before choosing leverage
     is not a forecast, it is the size of an ordinary day. The venue's own daily bars say it: for each of the last thirty whole days, did the mark go as far from that day's
     open, on the losing side, as the liquidation price now is from the mark? Counted for a long from each day's low and for a short from its high. It is history and says
     so; a line opened at another hour, or held longer than a day, meets more. Where the bars cannot be read nothing is said: never a made-up figure */
  const days = () => (typeof ANGLER !== 'undefined' && ANGLER.days ? ANGLER.days : null), reach = (g) => { const D = days(); return D ? LINE.reach(g, D.list) : null; };
  const paintAim = () => { const w = typeof ANGLER !== 'undefined' && ANGLER.aimWords ? ANGLER.aimWords() : null; if (!w) return; for (const k of ['tp', 'sl']) { const b = root.querySelector(`.tkAim.${k}`); if (!b) continue; const v = w[k], html = `${k === 'tp' ? w.icon.coin : w.icon.net}<span class="w">${T(k === 'tp' ? 'agTP' : 'agSL')}</span>${v ? `<b class="num">${FMT.px(v.px)}</b><small class="num">${v.word}</small>` : `<b class="add" aria-hidden="true">+</b>`}`; if (b.dataset.h !== html) { b.dataset.h = html; b.innerHTML = html; b.classList.toggle('set', !!v); } } };
  const paint = () => { if (!TK.open) return; paintAim(); if (TK.mode !== 'open') return paintM(); const m = market(); if (!m) return; const most = m.lev || 1, R = real(); TK.stops = stopsFor(most); if (R && TK.stops.length > 2 && TK.stops[TK.stops.length - 1] === most) TK.stops.pop();      /* (real money: at the market's most Phoenix's own estimate of the liquidation price is the mark, and the order fails its rehearsal. The dial stops a stop short) */
    if (!TK.stops.includes(TK.lev)) TK.lev = TK.stops.reduce((a, b) => (Math.abs(b - TK.lev) < Math.abs(a - TK.lev) ? b : a));
    const amt = amount(), big = R && amt > cap() + 0.005, over = amt > TK.cash + 0.005 || big, low = amt < 1, ok = !over && !low, n = TK.stops.length, i = TK.stops.indexOf(TK.lev), long = TK.side === 'long';
    root.dataset.tkw = TK.side; root.dataset.tkf = TK.field; for (const f of root.querySelectorAll('.tkF[data-tk]')) f.setAttribute('aria-pressed', (f.dataset.tk === 'fl') === (TK.field === 'lev')); if (TK.pad) root.dataset.tkp = ''; else delete root.dataset.tkp; if (TK.info && !TK.pad) root.dataset.tki = ''; else delete root.dataset.tki; $('tkI').setAttribute('aria-pressed', TK.info && !TK.pad);
    for (const b of root.querySelectorAll('.tkSeg button')) b.setAttribute('aria-pressed', b.dataset.tk === TK.side);
    const av = $('tkAmt'), at = TK.pad ? '$' + (TK.typed || '0') : FMT.cash(amt); av.textContent = at; av.classList.toggle('over', over); av.style.fontSize = at.length > 9 ? '21px' : at.length > 6 ? '27px' : '';      /* (a long number steps down the ladder rather than be cut) */
    if (ANGLER.paintPx) ANGLER.paintPx();      /* (THE PRICE IS ALWAYS ON THE GLASS, 49-angler.js) */
    { const mk = `<i>${esc(m.s)}</i>${FMT.px(m.mark)}`, cs = `${FMT.cash(Math.floor(TK.cash * 100) / 100)} ${T(R ? 'rmOnPhoenix' : 'deskCash')}`; if (TK.mkH !== mk) { TK.mkH = mk; $('tkMk').innerHTML = mk; } if (TK.csH !== cs && $('tkCash')) { TK.csH = cs; $('tkCash').textContent = cs; } if ($('tkOf')) { const of = T('agOf', { amt: FMT.cash(Math.floor(TK.cash * 100) / 100) }); if (TK.ofH !== of) { TK.ofH = of; $('tkOf').textContent = of; } } }
    for (const b of root.querySelectorAll('[data-tk=pct]')) b.setAttribute('aria-pressed', TK.typed === '' && Math.abs(+b.dataset.tkv - TK.share) < 1e-9);
    const lv = $('tkLev'); lv.style.setProperty('--p', (n > 1 ? i / (n - 1) : 0).toFixed(4)); if (DIAL) $('tkKn').textContent = TK.lev + '×'; else { const kh = `${glyph('balloon', 16, 2.2)}${TK.lev}×`; if (TK.knH !== kh) { TK.knH = kh; $('tkKn').innerHTML = kh; } const sz = '= ' + FMT.cash(Math.round(amt * TK.lev * 100) / 100); if (TK.szH !== sz) { TK.szH = sz; $('tkSize').textContent = sz; } }      /* (THE TICKET: what you put in, times the leverage, is the size of the line: $100 × 3× = $300) */ lv.setAttribute('aria-valuemin', 1); lv.setAttribute('aria-valuemax', most); lv.setAttribute('aria-valuenow', TK.lev); lv.setAttribute('aria-valuetext', TK.lev + '×');
    /* THE DIAL'S MARKS (Zac, 4 Dec 2026: "can u make the leverag eslider better"). A stop's mark is a dot while no day of the last thirty would have reached the liquidation price
       from it; from the first stop where one would, the mark is a red bar, taller with every day more (4 px for none to 20 px for all thirty). Never the colour
       alone: the height says it too, and the small print says the number. With no days read every mark is the dot it was */
    { const D = days(), dk = n + ':' + most + ':' + TK.side + ':' + (D ? D.n + '/' + D.list[D.list.length - 1][0] : 0); if (TK.dotsFor !== dk) { TK.dotsFor = dk; TK.risk = TK.stops.map((v) => { const rc = D ? LINE.reach(LINE.cast(m, TK.side, v, 1, 0), D.list) : null; return rc ? rc.n / rc.of : 0; });
      $('tkDots').innerHTML = DIAL ? TK.stops.map((v, j) => { const x = `calc(25px + (100% - 50px) * ${(n > 1 ? j / (n - 1) : 0).toFixed(4)})`, k = TK.risk[j]; return j === 0 || j === n - 1 ? `<b style="left:${x}"${k > 0 ? ' class="risk"' : ''}>${v}×</b>` : `<i style="left:${x}${k > 0 ? `;--h:${(4 + 16 * Math.pow(k, 0.7)).toFixed(1)}px;--a:${(0.6 + 0.4 * Math.sqrt(k)).toFixed(2)}` : ''}"${k > 0 ? ' class="risk"' : ''}></i>`; }).join('')
        : TK.stops.map((v, j) => { const k = TK.risk[j]; return `<i${k > 0 ? ` class="risk" style="--h:${(4 + 12 * Math.pow(k, 0.7)).toFixed(1)}px;--a:${(0.6 + 0.4 * Math.sqrt(k)).toFixed(2)}"` : ''}></i>`; }).join(''); TK.onAt = -1; }
      /* (the pump's row: the stop you are on is ringed, and the number is the warning red from the stop where a third of the days would have reached the liquidation price) */
      if (!DIAL) { if (TK.onAt !== i) { const ds = $('tkDots').children; if (ds[TK.onAt]) ds[TK.onAt].classList.remove('on'); if (ds[i]) ds[i].classList.add('on'); TK.onAt = i; } $('tkKn').classList.toggle('risk', !!TK.risk && TK.risk[i] * 3 >= 1); } }
    /* the picture: the line this desk would cast. Its heights are ratios, so an amount that cannot be cast still shows where the shark would wait */
    const g = ANGLER.preview(TK.side, TK.lev, ok ? amt : 1), tiny = R && ok && !!g && !!g.small;      /* (real money: less than one step of the market's size is no order) */
    if (g) { const P = LINE.shark(g), aw = LINE.away(g, g.entry); if (DIAL) $('tkLiq').innerHTML = `<i>${T('agLIQ')}</i>≈ ${FMT.px(P)} <em>${long ? '▼' : '▲'} ${FMT.pct(Math.abs(aw || 0))}</em>`; else { const px = FMT.px(P), lq = `<i>${glyph('fin', 16, 2.2)}</i>≈ ${px}`, aws = `${long ? '▼' : '▲'} ${FMT.pct(Math.abs(aw || 0))}`; if (TK.lqH !== lq) { TK.lqH = lq; const e = $('tkLiq'); e.innerHTML = lq; e.style.fontSize = px.length > 8 ? '13px' : px.length > 6 ? '16px' : ''; }      /* (a long price steps down the ladder rather than be cut: BTC's is seven characters) */ if (TK.awH !== aws) { TK.awH = aws; $('tkAway').textContent = aws; } } }
    /* THE SMALL i (Zac, with the venue's own order form beside this desk: "see how they have all this useful info how do we minimalize that or put it in an accordion?"). What a
       trader checks before an order, in the market's words and one row each: how big the position is, where it opens, where it is liquidated and how far off that is, what
       it costs to get in and out, and what funding takes or pays by the hour. It stands in the keys' place while the small i is pressed; the slide stays under it */
    if (TK.info && !TK.pad && g) { const P = LINE.shark(g), aw = Math.abs(LINE.away(g, g.entry) || 0), fh = m.fund == null ? null : g.size * g.entry * (m.fund / 100) * 24 * (long ? 1 : -1), row = (k, v) => `<p><i>${k}</i><b>${v}</b></p>`;
      const rc = reach(g), at = (px, why) => { const r = LINE.reel({ ...g, open: true }, px, why, 0).pnl; return (r >= 0 ? '+' : '−') + FMT.cash(Math.round(Math.abs(r) * 100) / 100); };
      const h = `<p class="au"><i>${T('agBait')}</i><b>${FMT.cash(amt)}</b></p>` + row(T('agSize'), `${FMT.cash(Math.round((R ? g.size * g.entry : g.bait * g.lev) * 100) / 100)} <em>${FMT.coins(g.size)} ${esc(m.s)}</em>`) + (rc ? '' : row(T('agEntry'), `≈ ${FMT.px(g.entry)}`)) + row(T('agLIQ'), `≈ ${FMT.px(P)} <em>${long ? '▼' : '▲'} ${FMT.pct(aw)}</em>`)
        + (rc ? row(T('agDays', { d: rc.of }), T('agDaysV', { n: rc.n, d: rc.of })) : '') + (g.tp != null || g.sl != null ? row(`${T('agTP')} · ${T('agSL')}`, `${g.tp != null ? at(g.tp, 'landed') : '-'} <em>${g.sl != null ? at(g.sl, 'cut') : '-'}</em>`) : '')
        + (R ? row(`${T('agTP')} · ${T('agSL')}`, `<em>${T('rmNoStops')}</em>`) : '') + row(T('agFees'), `${FMT.cash(Math.max(0.01, Math.round(g.fee * 100) / 100))} <em>${T('agEachWay', { p: FMT.pct(g.rate, 3) })}</em>`) + row(T('pfFund'), fh == null ? '-' : `${T('pfHour', { p: (m.fund >= 0 ? '+' : '−') + Math.abs(m.fund).toFixed(4) + '%' })} <em>${T(fh > 0 ? 'agYouPay' : 'agYouGet', { amt: '$' + Math.abs(fh).toFixed(Math.abs(fh) < 0.1 ? 3 : 2) })}</em>`);      /* (what a day of holding it costs or pays at this hour's rate: an hour's figure of a tenth of a cent says nothing to anyone) */
      if (TK.infoH !== h) { TK.infoH = h; $('tkInfo').innerHTML = h; } }
    /* THE SLIDE NAMES THE WHOLE TRADE (8 Dec 2026, the touch-up pass; from the terminal study, rank 3, and from the launchpad's own perps ticket he sent that morning, whose
       key says "Long BTC"). It said "slide to long": the one press that spends your money did not say on what, how much or how hard. Now its first line is the act and the
       market, "slide to long SOL", with the side's arrow, and under it, small, the very words your trade's pill will say the moment you let go: "$300 at 3x, $100 in"
       (lnIn, 40-shell.js), what you put in in your money's gold, the same gold as the figure over it. One sentence before and after the press: nothing to translate. A trade that cannot be cast keeps the plain words and its reason stays on the line
       below, where it was. A ticker longer than six letters goes to the small line. ?slidename=0 is the slide that only said the act */
    const sl = $('tkSl'), szN = g && ok ? Math.round((R ? g.size * g.entry : g.bait * g.lev) * 100) / 100 : 0, tkr = String(m.s || ''), act = T(long ? 'agSlideL' : 'agSlideS'), arw = `<i aria-hidden="true">${long ? '▲' : '▼'}</i>`,
      st = NAMED && szN > 0 ? `<b>${act}${tkr.length <= 6 ? ' ' + esc(tkr) : ''}${arw}</b><small>${T('agSlideT', { t: tkr.length > 6 ? esc(tkr) + ' · ' : '', size: FMT.cash(szN), lev: TK.lev, amt: `<em>${FMT.cash(amt)}</em>` })}</small>` : `${act}${arw}`; sl.classList.toggle('off', !ok || tiny || TK.busy); sl.setAttribute('aria-label', `${T(long ? 'agSlideL' : 'agSlideS')}: ${m.s} ${TK.lev}×, ${FMT.cash(amt)}`); if (TK.slT !== st) { TK.slT = st; $('tkSlT').innerHTML = st; }
    const fine = TK.step ? `<b class="cr">${TK.step === 'sign' && TK.liqPhx > 0 ? T('rmLiqSays', { px: FMT.px(TK.liqPhx) }) : T('rmStep_' + TK.step)}</b>` : big ? `<b>${T('rmCap', { amt: FMT.cash(cap()) })}</b>` : tiny ? `<b>${T('rmTooSmall')}</b>` : over ? `<b>${T('agNoCash')}</b> · ${FMT.cash(Math.floor(TK.cash * 100) / 100)} ${T(R ? 'rmOnPhoenix' : 'deskCash')}` : low ? `<b>${T('agMin')}</b> · ${FMT.cash(Math.floor(TK.cash * 100) / 100)} ${T(R ? 'rmOnPhoenix' : 'deskCash')}` : TK.why ? `<b>${esc(TK.why)}</b>` : `${R ? `<b class="cr">${T('rmRealFine')}</b>` : T('agPlay')} · ${T('agFee', { amt: FMT.cash(Math.round((g ? g.fee : 0) * 100) / 100) })}` + ((() => { const rc = reach(g); return rc ? ` · ${rc.n * 3 >= rc.of ? '<b>' : ''}${T('agReach', { n: rc.n, d: rc.of })}${rc.n * 3 >= rc.of ? '</b>' : ''}` : ''; })());
    if (TK.fine !== fine) { TK.fine = fine; $('tkFine').innerHTML = fine; } };

  // the slide's end: the bait leaves the purse and the line is out. Anything else leaves everything as it was, and the small print says why
  const cast = async () => { if (TK.mode !== 'open') return manageGo(); if (TK.busy || !TK.open) return false; const amt = Math.round(amount() * 100) / 100; if (!(amt >= 1) || amt > TK.cash + 0.005 || (real() && (amt > cap() + 0.005 || (ANGLER.ghost && ANGLER.ghost.small)))) return false; TK.busy = true; let r = null;
    TK.liqPhx = 0; const say = (s, j) => { TK.step = s; if (j && j.does && j.does.liq && j.does.liq.phoenix > 0) TK.liqPhx = j.does.liq.phoenix; paint(); };      /* (real money: the office builds, the wallet signs, the chain answers; each is said as it happens, and Phoenix's own liquidation price is said before the wallet asks) */
    const took = TK.lensOn && !real() && SHEETS.takeGo();      /* (THE LINE'S TAKE: the desk's lens stays on you through the cast. Real money waits for the chain, and is played by the sea lens when it lands) */
    try { r = await ANGLER.cast(TK.side, TK.lev, amt, real() ? say : null); } catch (x) { r = null; } TK.busy = false; TK.step = '';
    if (took && (!r || !r.ok) && SHEETS.takeEnd) SHEETS.takeEnd(true);
    if (!r || !r.ok) { TK.why = r && r.why === 'real' && r.r ? PHX.whyLine(r.r.why, r.r.said) : T(r && r.why === 'cash' ? 'agNoCash' : 'agNoMark'); paint(); return false; }
    sound('splash'); TK.close(); return true; };

  const build = () => { TK.built = true;
    /* (MANAGING A LINE: the same desk on a line that is out. ADD | CLOSE as its lens, three figures in a row as the ticket's, one row of keys: 25% · 50% · 75% · ALL to close, the shares of your cash and the pencil to add) */
    const MH = `<div class="tkH tkMH"><div class="tkSeg" role="group" aria-label="${T('agManage')}"><i class="lens" aria-hidden="true"></i><button type="button" data-tk="m-add">${T('agAdd')}</button><button type="button" data-tk="m-close">${T('agClose')}</button></div><span class="tkMk num" id="tkMk2"></span><button type="button" class="tkX" data-tk="x" aria-label="${T('agDeskX')}"><span>${icon('x', 16, 2.4)}</span></button></div>`;
    const MS = `<div class="tkS tkMS"><button type="button" class="tkF tkFa" data-tk="fa" aria-pressed="true"><b class="num" id="tkM1"></b><small class="num" id="tkM1s"></small></button><div class="tkF tkFl"><b class="num" id="tkM2"></b><small class="num" id="tkM2s"></small></div><div class="tkF tkFq"><b class="num" id="tkM3"></b><small class="num" id="tkM3s"></small></div></div>`;
    const MK = `<div class="tkK tkMK"><div class="tkLad tkLadC" role="group">${PARTS.map(([k, l]) => `<button type="button" class="num" data-tk="mpart" data-tkv="${k}" aria-pressed="false">${l}</button>`).join('')}</div><div class="tkLad tkLadA" role="group">${SHARES.map(([k, l]) => `<button type="button" class="num" data-tk="pct" data-tkv="${k}" aria-pressed="false">${l}</button>`).join('')}<button type="button" class="pen" data-tk="pen" aria-label="${T('typeAmount')}">${icon('pencil', 18, 2.1, true)}</button></div></div>`;
    const LAD = `<div class="tkLad" role="group" aria-label="${T('agBait')}">${SHARES.map(([k, l]) => `<button type="button" class="num" data-tk="pct" data-tkv="${k}" aria-pressed="false">${l}</button>`).join('')}<button type="button" class="pen" data-tk="pen" aria-label="${T('typeAmount')}">${icon('pencil', 18, 2.1, true)}</button></div>`;
    root.innerHTML = `<div class="tkH"><div class="tkSeg" role="group" aria-label="${T('agSideL')}"><i class="lens" aria-hidden="true"></i><button type="button" data-tk="short" aria-label="${T('agShortA')}"><i aria-hidden="true">▼</i>${T('agShort')}</button><button type="button" data-tk="long" aria-label="${T('agLongA')}"><i aria-hidden="true">▲</i>${T('agLong')}</button></div><span class="tkMk num" id="tkMk"></span><button type="button" class="tkX tkI" id="tkI" data-tk="info" aria-pressed="false" aria-label="${T('agInfoA')}"><span>${icon('info', 16, 2.2)}</span></button><button type="button" class="tkX" data-tk="x" aria-label="${T('agDeskX')}"><span>${icon('x', 16, 2.4)}</span></button></div>
${DIAL ? `<div class="tkG tkGa"><div class="tkLb"><span>${T('agBait')}</span><b class="q" id="tkCash"></b></div><div class="tkA"><button type="button" class="tkAmt num" id="tkAmt" data-tk="pen" aria-label="${T('typeAmount')}"></button>${LAD}</div></div>`
  : `<div class="tkS"><button type="button" class="tkF tkFa" data-tk="fa" aria-pressed="true" aria-label="${T('agBait')}"><b class="num" id="tkAmt"></b><small class="num" id="tkOf"></small></button><div class="tkF tkFl" id="tkLev" data-tk="fl" role="spinbutton" tabindex="0" aria-label="${T('agLev')}" aria-pressed="false"><b class="kn num" id="tkKn"></b><small class="num" id="tkSize"></small></div><div class="tkF tkFq" aria-label="${T('agLIQ')}"><b class="num" id="tkLiq"></b><small class="num" id="tkAway"></small></div></div>
<div class="tkK">${LAD}<div class="tkPm" id="tkPm" role="group" aria-label="${T('agLev')}"><button type="button" class="num" data-lv="-1" aria-label="${T('agLevDn')}">−</button><span class="dots" id="tkDots" aria-hidden="true"></span><button type="button" class="num" data-lv="1" aria-label="${T('agLevUp')}">+</button></div></div>`}
${DIAL ? `<div class="tkPad" role="group" aria-label="${T('typeAmount')}">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '⌫'].map((c) => `<button type="button" class="num" data-tk="key" data-tkv="${c}" aria-label="${c === '⌫' ? 'delete' : c}">${c}</button>`).join('')}<button type="button" class="ok" data-tk="ok">${T('agOk')}</button></div>`
  : `<div class="tkCalc" role="group" aria-label="${T('typeAmount')}">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map((c) => `<button type="button" class="num" data-tk="key" data-tkv="${c}" aria-label="${c === '⌫' ? 'delete' : c}">${c}</button>`).join('')}</div>`}
<div class="tkInfo" id="tkInfo" role="group" aria-label="${T('agInfoA')}"></div>
${DIAL ? `<div class="tkG tkGl"><div class="tkLb"><span>${T('agLev')}</span><b id="tkLiq"></b></div><div class="tkLev" id="tkLev" role="slider" tabindex="0" aria-label="${T('agLev')}"><i class="trk"></i><i class="fill"></i><span class="dots" id="tkDots"></span><b class="kn num" id="tkKn"></b></div></div>` : ''}
${MS}${MK}${MH}<div class="tkTS" role="group" aria-label="${T('agTpSlA')}"><button type="button" class="tkAim tp" data-tk="aim" data-tkv="tp" aria-label="${T('aimpTP')}"></button><button type="button" class="tkAim sl" data-tk="aim" data-tkv="sl" aria-label="${T('aimpSL')}"></button></div><div class="slide" id="tkSl" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="trk" id="tkSlT"></span><i class="knob" id="tkSk"><b class="ch2"></b></i></div>
<p class="tkFine" id="tkFine"></p>`;
    // the keys: one press each
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-tk]'); if (!b || !TK.open) return; const k = b.dataset.tk, v = b.dataset.tkv;
      if (k === 'x') { haptic('light'); TK.close(); return; }
      if (k === 'aim') { if (typeof ANGLER !== 'undefined' && ANGLER.aimToggle) ANGLER.aimToggle(v === 'sl' ? 'sl' : 'tp', b); return; }      /* (TP AND SL AT THE DESK, 49-angler.js) */
      if (TK.mode !== 'open') { if (k === 'm-add' || k === 'm-close') { const md = k === 'm-add' ? 'add' : 'close'; if (TK.mode !== md) { TK.mode = md; TK.pad = false; TK.typed = ''; sound('tick'); } haptic('light'); TK.why = ''; paint(); measure(); return; }
        if (k === 'mpart') { TK.part = +v; haptic('light'); sound('tick'); TK.why = ''; paint(); return; }
        if ((k === 'fa' || k === 'pen') && TK.mode === 'close') return;
        if (k === 'fa') { TK.pad = !TK.pad; if (TK.pad || !(+TK.typed > 0)) TK.typed = ''; haptic('light'); TK.why = ''; paint(); measure(); return; } }      /* (the rest, the shares and the calculator's keys, are the ticket's own) */
      if (k === 'long' || k === 'short') { if (TK.side !== k) { TK.side = k; haptic('light'); sound('tick'); if (k === 'short' && typeof toast === 'function') toast(T('agShortSays', { t: (market() || {}).s || '' })); } }      /* (A SHORT IS THE SAME PICTURE: up is always your money, so a short rises as the price falls; said once each time SHORT is chosen. 7 Dec 2026, Zac: "if u short u still go up and down its just reverse?") */
      else if (k === 'info') { TK.info = !TK.info; TK.pad = false; if (!(+TK.typed > 0)) TK.typed = ''; haptic('light'); }
      else if (k === 'pct') { TK.share = +v; TK.typed = ''; TK.pad = false; haptic('light'); sound('tick'); }
      else if (k === 'pen') { TK.pad = !TK.pad; TK.info = false; if (TK.pad || !(+TK.typed > 0)) TK.typed = ''; haptic('light'); }
      else if (k === 'fa') { if (TK.pad) { TK.pad = false; if (!(+TK.typed > 0)) TK.typed = ''; } else { if (TK.field !== 'amt') sound('tick'); TK.field = 'amt'; TK.pad = true; TK.info = false; TK.typed = ''; } haptic('light'); }      /* (THE TICKET: a tap on the amount brings the calculator, as a spot buy's does, and a tap on it again puts the calculator away for the shares) */
      else if (k === 'fl') { if (TK.field !== 'lev') { TK.field = 'lev'; sound('tick'); } TK.pad = false; TK.info = false; if (!(+TK.typed > 0)) TK.typed = ''; haptic('light'); }
      else if (k === 'ok') { TK.pad = false; if (!(+TK.typed > 0)) TK.typed = ''; haptic('light'); }
      else if (k === 'key') { haptic('tick'); if (v === '⌫') TK.typed = TK.typed.slice(0, -1); else if (v === '.') { if (!TK.typed.includes('.')) TK.typed = (TK.typed || '0') + '.'; } else { const [a, d] = TK.typed.split('.'); if (d !== undefined ? d.length < 2 : a.length < 7) TK.typed = TK.typed === '0' ? v : TK.typed + v; } }
      TK.why = ''; paint(); measure(); });
    // the dial (?lev=dial): a finger anywhere on its row takes the knob to the stop under it. The pump: a key a stop, held it keeps pumping
    { const lv = $('tkLev'); let dp = null;
      const kn = $('tkKn'), step = (v) => { if (v === TK.lev || v === undefined) return; const i0 = TK.stops.indexOf(TK.lev), i1 = TK.stops.indexOf(v), up = i1 > i0, n = TK.stops.length; TK.lev = v; TK.why = '';
        /* (a stop up is a breath into the balloon: the pump's squeak, a note higher the further along the dial; into the red it is felt harder. A stop down is a tick, and a breath let out) */
        const red = TK.risk && TK.risk[i1] * 3 >= 1; haptic(up && red ? 'medium' : 'tick'); if (up) sound('squeak', n > 1 ? (3 * i1) / (n - 1) : 0); else sound('tick');
        if (typeof ANGLER !== 'undefined' && ANGLER.pump) ANGLER.pump(up);
        if (kn.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) kn.animate([{ scale: up ? '1.2 1.12' : '0.92 0.94' }, { scale: '1 1' }], { duration: 240, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
        paint(); };
      const setAt = (x) => { const r = lv.getBoundingClientRect(), n = TK.stops.length, k = r.width / Math.max(1, lv.offsetWidth); step(TK.stops[Math.round(clamp((x - r.left - 25 * k) / Math.max(1, r.width - 50 * k), 0, 1) * (n - 1))]); };      /* (k: the desk grows on a big window, and the knob's 25 px grow with it) */
      if (DIAL) { lv.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
        lv.addEventListener('pointerdown', (e) => { if (e.button > 0 || dp !== null) return; e.preventDefault(); try { lv.setPointerCapture(e.pointerId); } catch (x) {} dp = e.pointerId; lv.classList.add('held'); setAt(e.clientX); });
        lv.addEventListener('pointermove', (e) => { if (e.pointerId === dp) setAt(e.clientX); });
        const end = (e) => { if (e.pointerId !== dp) return; dp = null; lv.classList.remove('held'); }; lv.addEventListener('pointerup', end); lv.addEventListener('pointercancel', end); }
      else for (const b of root.querySelectorAll('#tkPm [data-lv]')) { const dir = +b.dataset.lv; let t = 0, iv = 0, pid = null;
        const go = () => { const i = TK.stops.indexOf(TK.lev), j = clamp(i + dir, 0, TK.stops.length - 1); if (j === i) { stop(); haptic('tick'); return; } step(TK.stops[j]); },
          stop = () => { clearTimeout(t); clearInterval(iv); t = iv = 0; pid = null; b.classList.remove('down'); };
        b.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); b.addEventListener('contextmenu', (e) => e.preventDefault());
        /* (one stop at the press, and after 382 ms one every 146 ms while the finger stays: the stroke's own pace) */
        b.addEventListener('pointerdown', (e) => { if (e.button > 0 || pid !== null || !TK.open) return; e.preventDefault(); pid = e.pointerId; try { b.setPointerCapture(pid); } catch (x) {} b.classList.add('down'); go(); t = setTimeout(() => { iv = setInterval(go, 146); }, 382); });
        for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, (e) => { if (e.pointerId === pid) stop(); });
        b.addEventListener('click', (e) => { if (e.detail === 0 && TK.open) go(); }); }      /* (Enter or Space on the key: a press with no finger) */
      lv.addEventListener('keydown', (e) => { const i = TK.stops.indexOf(TK.lev), j = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? TK.stops.length - 1 : -9; if (j === -9) return; e.preventDefault(); e.stopPropagation();      /* (the arrows are the dial's while it has the focus: the window's own listener would sail to the next island with them) */ step(TK.stops[clamp(j, 0, TK.stops.length - 1)]); }); }
    // the slide: the knob is your money on its way out, and the last tenth is the commitment
    { const sl = $('tkSl'), kb = $('tkSk'); let sp = null; const span = () => Math.max(1, sl.clientWidth - 55);
      const put = (x, anim) => { kb.style.transition = anim ? 'transform .3s var(--spring)' : 'none'; kb.style.transform = `translate3d(${x.toFixed(1)}px,${(-Math.pow(x / span(), 2) * 5).toFixed(1)}px,0)`; sl.style.setProperty('--p', (x / span()).toFixed(3)); sl.setAttribute('aria-valuenow', Math.round((x / span()) * 100)); };
      const go = async () => { sp = null; put(span(), true); haptic('heavy'); sl.classList.add('done'); const ok = await cast(); sl.classList.remove('done'); put(0, !ok); };
      kb.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
      kb.addEventListener('pointerdown', (e) => { if (e.button > 0) return; if (sl.classList.contains('off') || sl.classList.contains('done')) { haptic('tick'); return; } e.preventDefault(); try { kb.setPointerCapture(e.pointerId); } catch (x) {} sp = { id: e.pointerId, x0: e.clientX, tick: 0, k: sl.getBoundingClientRect().width / Math.max(1, sl.offsetWidth) }; haptic('light'); });      /* (k: on a big window the desk has grown, and the knob stays under the finger) */
      kb.addEventListener('pointermove', (e) => { if (!sp || e.pointerId !== sp.id) return; const x = clamp((e.clientX - sp.x0) / sp.k, 0, span()); put(x, false); const t = Math.floor((x / span()) * 6); if (t !== sp.tick) { sp.tick = t; haptic('tick'); } if (x >= span() * 0.9) go(); });
      const end = (e) => { if (!sp || e.pointerId !== sp.id) return; sp = null; put(0, true); }; kb.addEventListener('pointerup', end); kb.addEventListener('pointercancel', end);
      sl.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === 'ArrowRight') && !sl.classList.contains('off') && !sl.classList.contains('done')) { e.preventDefault(); go(); } });
      TK.resetSlide = () => { sp = null; sl.classList.remove('done'); put(0, false); }; } };

  // twice a second while it is open: the mark has moved, the purse may have, and the island under it may no longer be the market it was opened on
  const tick = () => { if (!TK.open) return; const m = market(), f = WORLD.cur && WORLD.cur.facts;
    if (!m || !f || !f.perp || m.s !== TK.sym || (TK.mode === 'open' ? ANGLER.out : !ANGLER.out) || WORLD.fly || WORLD.voyaging || (typeof SHELL !== 'undefined' && SHELL.place && SHELL.place !== 'sea')) { TK.close(); return; }
    if (TK.lensOn && !VERBS.lineDeskOn && performance.now() - TK.openT > 700) { TK.lensOn = false; SHEETS.lens(false); }      /* (he never reached the pump: the lens goes home rather than hold on an empty dock) */
    if (!TK.busy) { if (real()) TK.cash = PHX.free(); else if (VERBS.acct) TK.cash = VERBS.acct.cash; } paint(); measure(); };
  /* MANAGING A LINE (5 Dec 2026, Zac and a friend: "once ur trade is open how do u maintain it? bc u can add/sell PART you dont have to close 100% … and add to prevent
     liquidation?"). With a line out the gold key CLOSE and its partner ADD open this desk on it. CLOSE takes back a share (25% · 50% · 75% · ALL, resting on ALL): a part
     hands back that share of what the line is worth and leaves your multiple and the shark where they were. ADD puts more of your cash behind it: the leverage comes down,
     the balloon lets air out and the shark sinks, drawn at his new depth while you choose. Play money; a real line is closed whole with CLOSE, as before */
  const PARTS = [[0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, 'ALL']];
  TK.mode = 'open'; TK.part = 1;
  const amountM = () => (TK.typed !== '' ? Math.min(+TK.typed || 0, 1e9) : Math.floor(TK.cash * TK.share * 100) / 100);
  const paintM = () => { if (!TK.open) return; paintAim(); const m = market(), p = typeof ANGLER !== 'undefined' ? ANGLER.p : null; if (!m || !p || !p.open) return; const mk = m.mark, add = TK.mode === 'add', put = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
    root.dataset.tkm = TK.mode; if (TK.pad) root.dataset.tkp = ''; else delete root.dataset.tkp; delete root.dataset.tki;
    for (const b of root.querySelectorAll('.tkMH .tkSeg button')) b.setAttribute('aria-pressed', (b.dataset.tk === 'm-add') === add);
    for (const b of root.querySelectorAll('[data-tk=mpart]')) b.setAttribute('aria-pressed', Math.abs(+b.dataset.tkv - TK.part) < 1e-9);
    for (const b of root.querySelectorAll('.tkLadA [data-tk=pct]')) b.setAttribute('aria-pressed', TK.typed === '' && Math.abs(+b.dataset.tkv - TK.share) < 1e-9);
    put('tkMk2', `<i>${esc(m.s)}</i>${FMT.px(mk)}`);
    const h = LINE.height(p, mk), worth = Math.max(0, p.bait * h - p.size * mk * p.rate), sl = $('tkSl'); let ok = true, fine = '', st = '';
    if (!add) { const f = TK.part, back = worth * f, pnl = back - p.bait * f, u = pnl >= 0;
      put('tkM1', FMT.cash(Math.floor(back * 100) / 100)); put('tkM1s', T('agOf', { amt: FMT.cash(Math.floor(worth * 100) / 100) }));
      put('tkM2', f >= 0.999 ? T('agAll') : Math.round(f * 100) + '%'); put('tkM2s', f >= 0.999 ? T('agWhole') : T('agLeaves', { amt: FMT.cash(Math.floor(worth * (1 - f) * 100) / 100) }));
      put('tkM3', `<i class="${u ? 'u' : 'd'}">${u ? '▲' : '▼'}</i>${FMT.cash(Math.abs(Math.round(pnl * 100) / 100))}`); put('tkM3s', FMT.mult(worth / p.bait));
      st = f >= 0.999 ? T('agSlideC') : T('agSlideCp', { p: Math.round(f * 100) + '%' }); fine = `${T('agPlay')} · ${T('agFee', { amt: FMT.cash(Math.max(0.01, Math.round(p.size * mk * p.rate * f * 100) / 100)) })}`; if (ANGLER.addPreview) ANGLER.addPreview(0); }
    else { const a = amountM(), over = a > TK.cash + 0.005, low = a < 1; ok = !over && !low; const after = { ...p, bait: p.bait + Math.max(0, a) }, levA = (p.size * p.entry) / after.bait, P = LINE.shark(after), aw = LINE.away(after, mk);
      put('tkM1', TK.pad ? '$' + (TK.typed || '0') : FMT.cash(a)); $('tkM1').classList.toggle('over', over); put('tkM1s', T('agOf', { amt: FMT.cash(Math.floor(TK.cash * 100) / 100) }));
      put('tkM2', `${glyph('balloon', 16, 2.2)}${+levA.toFixed(1)}×`); put('tkM2s', T('agWas', { lev: +(+p.lev).toFixed(1) }));
      put('tkM3', `<i>${glyph('fin', 16, 2.2)}</i>≈ ${FMT.px(P)}`); put('tkM3s', `${p.side === 'short' ? '▲' : '▼'} ${FMT.pct(Math.abs(aw || 0))}`);
      st = T('agSlideA'); fine = over ? `<b>${T('agNoCash')}</b>` : low ? `<b>${T('agMin')}</b>` : `${T('agPlay')} · LIQ ${FMT.px(LINE.shark(p))} → ${FMT.px(P)}`; if (ANGLER.addPreview) ANGLER.addPreview(ok ? a : 0); }
    if (TK.why) fine = `<b>${esc(TK.why)}</b>`;
    const sth = `${st}<i aria-hidden="true">${add ? '+' : '✓'}</i>`; if (TK.slT !== sth) { TK.slT = sth; $('tkSlT').innerHTML = sth; } sl.classList.toggle('off', !ok || TK.busy); sl.setAttribute('aria-label', st);
    if (TK.fine !== fine) { TK.fine = fine; $('tkFine').innerHTML = fine; } };
  const manageGo = async () => { if (TK.busy || !TK.open) return false; const add = TK.mode === 'add', a = add ? amountM() : 0; if (add && (!(a >= 1) || a > TK.cash + 0.005)) return false; TK.busy = true; let r = null;
    try { r = add ? await ANGLER.addBait(a) : await ANGLER.part(TK.part); } catch (x) { r = null; } TK.busy = false;
    if (!r || !r.ok) { TK.why = T(r && r.why === 'cash' ? 'agNoCash' : 'agNoMark'); paintM(); return false; }
    try { if (add) sound('squeak', 1.5); else sound('coin', 1.2); } catch (x) {}      /* (the squeak wants its note: without one it threw, and the desk stayed open) */ if (typeof toast === 'function' && !r.whole) toast(add ? T('agAddDone', { amt: FMT.cash(a), px: FMT.px(r.liq || 0) }) : T('agPartDone', { p: Math.round(TK.part * 100) + '%', amt: FMT.cash(Math.floor((r.back || 0) * 100) / 100) }), 'gold'); TK.close(); return true; };
  TK.openManage = (mode) => { const m = market(), p = typeof ANGLER !== 'undefined' && ANGLER.out ? ANGLER.p : null; if (TK.open || !m || !p || p.real || WORLD.fly || WORLD.voyaging) return false; if (!TK.built) build();
    TK.open = true; TK.mode = mode === 'add' ? 'add' : 'close'; TK.part = 1; TK.share = 0.1; TK.typed = ''; TK.pad = false; TK.info = false; TK.why = ''; TK.busy = false; TK.sym = m.s; TK.fine = ''; TK.slT = ''; TK.cash = VERBS.acct ? VERBS.acct.cash : 0;
    root.hidden = false; TK.resetSlide(); paintM(); keys(); measure(); WORLD.harbour.account().then((a) => { if (TK.open && a) { TK.cash = a.cash; paint(); } }, () => {});
    clearInterval(TK.timer); TK.timer = setInterval(tick, 500); return true; };
  TK.openAt = (side) => { const m = market(), f = WORLD.cur && WORLD.cur.facts; if (TK.open || !m || !f || !f.perp || ANGLER.out || WORLD.fly || WORLD.voyaging) return false; if (!TK.built) build();
    TK.open = true; TK.mode = 'open'; delete root.dataset.tkm; TK.side = side === 'short' ? 'short' : 'long'; TK.sym = m.s; TK.lev = Math.min(REST, m.lev || 1); TK.field = 'amt'; TK.knH = ''; TK.szH = ''; TK.lqH = ''; TK.awH = ''; TK.ofH = ''; if (!DIAL) root.dataset.tkt = ''; TK.share = 0.1; TK.typed = ''; TK.pad = false; TK.info = false; TK.infoH = ''; TK.mkH = ''; TK.csH = ''; TK.why = ''; TK.busy = false; TK.dotsFor = ''; TK.fine = ''; TK.step = ''; TK.liqPhx = 0; TK.cash = real() ? PHX.free() : VERBS.acct ? VERBS.acct.cash : 0;
    root.hidden = false; TK.resetSlide(); paint(); keys(); measure();
    TK.lensOn = false; TK.openT = performance.now(); if (lens() && ANGLER.deskClose && HERO.state === 'pier' && !HERO.gone && VERBS.phase === 'idle' && !VERBS.busy && !VERBS.line) { SHEETS.lens(true, KANTOKU.W < 900 ? 0.24 : 0); TK.lensOn = true; }
    else if (TK.mode === 'open' && ANGLER.you && !ANGLER.deskClose && typeof SHELL !== 'undefined' && SHELL.planShot) setTimeout(() => { if (TK.open && TK.mode === 'open') SHELL.planShot(); }, 60);      /* (THE PLAN'S OWN SHOT, 40-shell.js: after the line it would cast is drawn, so its frame is there to go to) */      /* (THE PLAN, 49-angler.js: since 6 Dec 2026 the desk frames the whole trade instead; ?deskcam=close is this close-up at the pump) */      /* (THE LINE'S DESK HAS THE SAME LENS, 41-sheets.js: the camera comes in on you at the pump, as BUY's desk does. Only when you are on the planks to walk to it: never on a dock you are not standing on) */
    WORLD.harbour.account().then((a) => { if (TK.open && a && !real()) { TK.cash = a.cash; paint(); } }, () => {});
    if (!days() && ANGLER.readDays) ANGLER.readDays(true);      /* (the market's last thirty whole days are the angler's reading, 49-angler.js; asked for again here if they have not come) */
    clearInterval(TK.timer); TK.timer = setInterval(tick, 500); return true; };
  TK.close = () => { if (!TK.open) return; TK.open = false; clearInterval(TK.timer); root.hidden = true; ANGLER.preview(null); if (TK.mode !== 'open') { TK.mode = 'open'; delete root.dataset.tkm; delete root.dataset.tkp; if (ANGLER.addPreview) ANGLER.addPreview(0); } measure(); keys(); if (TK.lensOn) { TK.lensOn = false; SHEETS.lens(false); } };
  TK.paint = paint; BUS.on('phx', () => { if (TK.open && !TK.busy) { TK.cash = real() ? PHX.free() : VERBS.acct ? VERBS.acct.cash : TK.cash; if (!TK.stops.includes(TK.lev)) TK.dotsFor = ''; paint(); } });      /* (the money changed, or which money) */

  /* A FINGER ON LONG OR SHORT BELONGS TO THE KEY (as BUY's does, 40-shell.js): it is read through pointer events alone, and the touch is cancelled so the browser makes no second
     thing of the same finger: no click landing on the desk as it opens under it, no menu over a held key. A mouse keeps its right-click; a keyboard has Enter and the space bar */
  const press = (b, fn) => { let pid = null; b.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    b.addEventListener('pointerdown', (e) => { if (e.button > 0 || pid !== null) return; pid = e.pointerId; try { b.setPointerCapture(pid); } catch (x) {} b.classList.add('down'); haptic('light'); sound('wake'); });
    const up = (e, ok) => { if (e.pointerId !== pid) return; pid = null; b.classList.remove('down'); if (!ok) return; const r = b.getBoundingClientRect(); if (e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8) fn(); };
    b.addEventListener('pointerup', (e) => up(e, true)); b.addEventListener('pointercancel', (e) => up(e, false));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };
  press(kL, () => TK.openAt('long')); press(kS, () => { if (TK.openAt('short') && typeof toast === 'function') toast(T('agShortSays', { t: (market() || {}).s || '' })); });
  kL.querySelector('b').textContent = T('agLong'); kS.querySelector('b').textContent = T('agShort'); kL.setAttribute('aria-label', T('agLongA')); kS.setAttribute('aria-label', T('agShortA'));
  document.addEventListener('keydown', (e) => { if (TK.open && e.key === 'Escape') TK.close(); });
  /* THE FISH IS A WAY IN (41-sheets.js): the pair on a big fish's sheet, on any other sea. A press is a dip to that market's island on the perps sea (a change of sea is
     another address, 40-shell.js), and the address says which side was pressed; landed there, the desk opens on that side, once, and the address forgets it */
  $('shB').addEventListener('click', (e) => { const k = e.target.closest('[data-fgo]'); if (!k) return; const u = new URL(location.href); u.pathname = '/perps'; u.searchParams.delete('chains'); u.searchParams.set('isle', 'phoenix_' + String(k.dataset.fgs || 'SOL').toUpperCase()); u.searchParams.set('cast', k.dataset.fgo === 'short' ? 'short' : 'long'); u.searchParams.delete('sea');
    haptic('medium'); if (typeof SHELL !== 'undefined' && SHELL.hopTo) SHELL.hopTo(u.toString()); else location.href = u.toString(); });
  { const want = String(flagVal('cast', '')); if (want === 'long' || want === 'short') { let n = 0; const t = setInterval(() => { if (++n > 120) { clearInterval(t); return; } const app = $('app');
      if (app.dataset.perps !== 'in' || app.dataset.dive !== undefined || !market() || WORLD.fly || WORLD.voyaging) return; clearInterval(t); TK.openAt(want);
      try { const u = new URL(location.href); u.searchParams.delete('cast'); history.replaceState(null, '', u.toString()); } catch (x) {} }, 250); } }
  return TK;
})();
