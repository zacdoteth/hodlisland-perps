
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// THE REAL LINE · the player's own wallet, and Phoenix (4 Dec 2026, night)
// Zac, with the desk on play money: "are trades working?". On play money, yes. This is the
// other half: the same desk and the same picture with real USDC, on Phoenix, from the
// player's own Solana wallet. On trial behind ?real=1 until he says it is on: real money is
// his call, and so is every word here that a lawyer would read.
//   the wallet    Wallet Standard and nothing else (SOLW): a wallet announces itself to the
//                 page, the page asks it to connect, and every transaction is handed to it as
//                 bytes to sign and send. Solflare and Phantom both speak it. No key, no seed
//                 and no signature ever passes through this page or its office
//   the office    api/line.mjs builds each transaction, rehearses it on the chain and hands
//                 over the unsigned bytes; asked only through the harbour's one door (line)
//   the money     two kinds, and the glass always says which. Play money is the sea's own
//                 purse. Real money is what the wallet's Phoenix account holds free: the
//                 purse says it, the desk counts its shares, and the small print begins REAL
//   a real line   is Phoenix's position, read back from Phoenix (PHX.st) and hung by the
//                 app's one law: what it is worth over what was put in. The rules judge
//                 nothing on it (17-line.js looks at play lines only): Phoenix does
//   not built     TP and SL on a real line (the office cannot yet read one back: NEXT.md),
//                 so the two chips are not offered there
//   where         Phoenix's terms shut out the United States, Canada, the United Kingdom
//                 and the sanctioned places. The office answers those 451, the page says so
//                 once and offers play money, and nothing here suggests a way round it
// Nothing here rewards how much or how often anyone trades.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const SOLW = (() => {
  const W = { found: [], w: null, acct: null, on: false };
  const A58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  W.b58 = (bytes) => { let n = 0n; for (const b of bytes) n = n * 256n + BigInt(b); let s = ''; while (n > 0n) { s = A58[Number(n % 58n)] + s; n /= 58n; } for (const b of bytes) { if (b === 0) s = '1' + s; else break; } return s; };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), b64 = (u8) => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s); };
  /* a wallet that can do what a line needs: connect, and sign and send a Solana transaction on mainnet */
  const fit = (w) => !!w && !!w.features && !!w.features['standard:connect'] && !!w.features['solana:signAndSendTransaction'] && Array.isArray(w.chains) && w.chains.some((c) => String(c) === 'solana:mainnet');
  const rank = (w) => { const n = String(w.name || '').toLowerCase(); return n.includes('solflare') ? 0 : n.includes('phantom') ? 1 : 2; };
  const api = Object.freeze({ register: (...ws) => { let got = false; for (const w of ws) if (fit(w) && !W.found.includes(w)) { W.found.push(w); got = true; } if (got) { W.found.sort((a, b) => rank(a) - rank(b) || String(a.name).localeCompare(String(b.name))); BUS.emit('wallets', W.found); } return () => {}; } });
  /* (a wallet announces itself with an event whose detail wants our register; we announce that we are ready with ours: either may come first) */
  W.listen = () => { if (W.on || typeof window === 'undefined') return; W.on = true; try { window.addEventListener('wallet-standard:register-wallet', (e) => { try { e.detail(api); } catch (x) {} }); window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: api })); } catch (x) {} };
  W.icon = (w) => (w && typeof w.icon === 'string' && /^data:image\/(svg\+xml|png|webp|gif|jpeg);base64,[A-Za-z0-9+/=]+$/.test(w.icon) && w.icon.length < 60000 ? w.icon : '');
  W.connect = async (w, silent) => { const r = await w.features['standard:connect'].connect(silent ? { silent: true } : undefined), a = (r && r.accounts && r.accounts[0]) || (w.accounts && w.accounts[0]); if (!a || !a.address) throw new Error('the wallet gave no account'); W.w = w; W.acct = a; return a.address; };
  W.leave = async () => { const w = W.w; W.w = null; W.acct = null; try { const d = w && w.features['standard:disconnect']; if (d) await d.disconnect(); } catch (x) {} };
  W.send = async (tx64) => { const r = await W.w.features['solana:signAndSendTransaction'].signAndSendTransaction({ account: W.acct, chain: 'solana:mainnet', transaction: unb64(tx64) }); return W.b58((Array.isArray(r) ? r[0] : r).signature); };
  W.sign = async (tx64) => { const f = W.w.features['solana:signTransaction']; if (!f) throw new Error('this wallet cannot sign without sending'); const r = await f.signTransaction({ account: W.acct, chain: 'solana:mainnet', transaction: unb64(tx64) }); return b64((Array.isArray(r) ? r[0] : r).signedTransaction); };
  return W;
})();

const PHX = (() => {
  const P = { on: String(flagVal('real', '')) === '1', mode: 'play', st: null, served: true, busy: '', err: '', said: '', at: 0, reading: false, move: 10, tried: false };
  const hbr = () => WORLD.harbour, wait = (ms) => new Promise((r) => setTimeout(r, ms)), kept = () => STORE.s.phx || {}, keep = (o) => STORE.set('phx', { ...kept(), ...o });
  const changed = () => BUS.emit('phx', P), usd = (v) => FMT.cash(Math.round(v * 100) / 100), down = (v) => FMT.cash(Math.floor(v * 100 + 1e-6) / 100);      /* (down: real money is never said as more than there is) */
  /* real money is in use: the flag, the choice, a wallet that has met the page, and a place Phoenix serves */
  Object.defineProperty(P, 'real', { enumerable: true, get: () => P.on && P.mode === 'real' && !!SOLW.acct && P.served && !!P.st });
  P.can = () => P.on && !!hbr() && typeof hbr().line === 'function';
  P.free = () => (P.st && P.st.phoenix ? +P.st.phoenix.free || 0 : 0);
  P.most = () => (P.st && P.st.most && P.st.most.bait) || 250;
  /* what a side of a trade costs there, as a share of its size: the venue's taker fee as this account pays it, and the house's builder fee as the chain says it is */
  P.rate = (m) => ((m && m.fee) || 0) * ((P.st && P.st.phoenix && P.st.phoenix.takerTimes) || 1) + (((P.st && P.st.builder && P.st.builder.bps) || 0) / 1e4);
  P.pos = (sym) => (P.st && P.st.phoenix ? (P.st.phoenix.positions || []).find((q) => q.s === sym && q.isolated) : null) || null;
  /* (what was put on a hook from this page, by wallet and market: the app's height is what a line is worth over what was put in, and Phoenix reports what is there now) */
  P.baitOf = (sym) => { const b = (kept().baits || {})[(SOLW.acct ? SOLW.acct.address : '') + '|' + sym]; return b && b.bait > 0 ? b : null; };
  const baitSet = (sym, v) => { const all = { ...(kept().baits || {}) }, k = (SOLW.acct ? SOLW.acct.address : '') + '|' + sym; if (v) all[k] = v; else delete all[k]; keep({ baits: all }); };
  const take = (j) => { if (j && j.phoenix) { P.st = { ...(P.st || {}), ...j, phoenix: j.phoenix }; P.at = Date.now(); P.err = ''; } if (j && j.served === false) P.served = false; };
  P.read = async () => { if (!SOLW.acct || P.reading || !P.can()) return P.st; P.reading = true; const a = SOLW.acct.address; let r; try { r = await hbr().line('do=status&wallet=' + a); } catch (x) { r = { code: 0, j: null }; } P.reading = false;
    if (!SOLW.acct || SOLW.acct.address !== a) return P.st;      /* (another wallet, or none, since it was asked) */
    if (r.code === 200 && r.j && r.j.phoenix) take(r.j); else { P.err = (r.j && r.j.why) || (r.code === 451 ? 'place' : r.code === 429 ? 'busy' : 'office'); if (r.j && r.j.served === false) P.served = false; } changed(); return P.st; };
  P.setMode = (m) => { const want = m === 'real' ? 'real' : 'play'; keep({ mode: want }); if (want === P.mode) return; P.mode = want; changed(); };
  P.connect = async (w, silent) => { if (P.busy || !w) return false; P.busy = 'connect'; P.err = ''; changed(); try { await SOLW.connect(w, silent); } catch (x) { P.busy = ''; if (!silent) P.err = 'unsigned'; changed(); return false; }
    keep({ wallet: String(w.name || '') }); P.busy = ''; P.st = null; P.served = true; await P.read(); if (P.st && P.served && (!silent || kept().mode === 'real')) { P.mode = 'real'; keep({ mode: 'real' }); } changed(); return true; };
  P.leave = async () => { await SOLW.leave(); P.st = null; P.mode = 'play'; P.err = ''; keep({ mode: 'play', wallet: '' }); changed(); };
  /* ONE ROAD FOR EVERYTHING THAT IS SIGNED: the office builds and rehearses, the wallet signs and sends, and the office is asked until the chain has it. `say` hears each
     step ('build', 'sign', 'sent'); the answer says ok, or why not in one word the glass has a sentence for. A transaction the office would not hand over is never shown to
     the wallet */
  const WHY = { 451: 'place', 429: 'busy', 0: 'office' };
  const run = async (qs, say, before) => { if (!SOLW.acct || !P.can()) return { ok: false, why: 'office' }; if (P.busy) return { ok: false, why: 'busy' }; const a = SOLW.acct.address, tell = (s, j) => { P.busy = s; try { if (say) say(s, j); } catch (x) {} changed(); };
    try { tell('build'); const b = await hbr().line(qs + '&wallet=' + a), j = b.j || {};
      if (b.code !== 200 || !Array.isArray(j.txs) || !j.txs.length || j.txs.some((t) => !t.tx || !t.sim || t.sim.ok === false)) { if (j.served === false || b.code === 451) P.served = false; return { ok: false, why: j.why || WHY[b.code] || (b.code === 200 ? 'rehearsal' : 'venue'), said: j.error || '', j }; }
      let last = null; for (const t of j.txs) { tell('sign', j); let sig; try { sig = await SOLW.send(t.tx); } catch (x) { return { ok: false, why: 'unsigned', j }; }
        tell('sent', j); let seen = null; for (let n = 0; n < 45; n++) { const r = await hbr().line('do=sent&wallet=' + a + '&sig=' + sig); if (r.code === 200 && r.j) { seen = r.j; if (seen.seen && (seen.ok === false || seen.depth === 'confirmed' || seen.depth === 'finalized')) break; } await wait(P.pace || 1500); }
        if (!seen || !seen.seen) return { ok: false, why: 'unseen', sig, j }; if (seen.ok === false) return { ok: false, why: 'chain', sig, j, said: String(seen.err || '') }; last = seen; }
      if (before) before(j, last); take(last); return { ok: true, j, last }; }
    finally { P.busy = ''; changed(); } };
  P.cast = (sym, side, lev, bait, say, tp, sl) => run(`do=cast&sym=${encodeURIComponent(sym)}&side=${side === 'short' ? 'short' : 'long'}&lev=${+lev}&bait=${+bait}${tp > 0 ? '&tp=' + (+tp).toPrecision(9) : ''}${sl > 0 ? '&sl=' + (+sl).toPrecision(9) : ''}`, say,      /* (THE PLAN: the TP and SL set at the desk go out with the order, in its one signature; the office attaches them, api/line.mjs) */ () => baitSet(sym, { bait: +bait, lev: +lev, at: Date.now() }));
  P.close = (sym, say) => run('do=close&sym=' + encodeURIComponent(sym), say, () => baitSet(sym, null));
  /* TP AND SL ON A REAL LINE (6 Dec 2026): the office builds them with Phoenix's position-conditional order (the one that set the first real line's, 4 Dec 2026), moving an old
     one off in the same transaction, and rehearses it; the wallet signs. undefined leaves that one as it is, null takes it off */
  P.aim = (sym, tp, sl, say) => { const v = (x) => (x == null ? 'off' : String(+(+x).toPrecision(9))); let qs = 'do=aim&sym=' + encodeURIComponent(sym); if (tp !== undefined) qs += '&tp=' + v(tp); if (sl !== undefined) qs += '&sl=' + v(sl); return run(qs, say); };
  P.moveUsd = (what, amt, say) => run(`do=${what === 'withdraw' ? 'withdraw' : 'deposit'}&usdc=${+amt}`, say);
  /* a new trader's account: built by Phoenix, signed here first and by Phoenix second (its documented road; the office relays the one signed transaction and nothing else) */
  P.register = async () => { if (!SOLW.acct || P.busy) return { ok: false, why: 'busy' }; const a = SOLW.acct.address; P.busy = 'build'; changed();
    try { const b = await hbr().line('do=register&wallet=' + a), j = b.j || {}; if (b.code !== 200 || !j.txs || !j.txs[0] || !j.txs[0].tx) return { ok: false, why: j.why || WHY[b.code] || 'venue', said: j.error || '' };
      P.busy = 'sign'; changed(); let signed; try { signed = await SOLW.sign(j.txs[0].tx); } catch (x) { return { ok: false, why: 'unsigned' }; }
      P.busy = 'sent'; changed(); const r = await hbr().line('do=registered', { wallet: a, tx: signed }); if (r.code !== 200) return { ok: false, why: (r.j && r.j.why) || 'venue', said: (r.j && (r.j.said || r.j.error)) || '' };
      for (let n = 0; n < 12; n++) { await wait(P.pace || 1500); P.reading = false; await P.read(); if (P.st && P.st.phoenix && P.st.phoenix.registered) break; } return { ok: !!(P.st && P.st.phoenix && P.st.phoenix.registered), why: 'unseen' }; }
    finally { P.busy = ''; changed(); } };

  /* THE MONEY'S OWN SHEET (the purse opens it on the perps sea). One lens, PLAY MONEY and REAL, and under it what that money is in one figure and the keys it has. */
  const short = (a) => (a ? a.slice(0, 4) + '…' + a.slice(-4) : ''), here = () => { try { return location.origin + location.pathname + location.search; } catch (x) { return 'https://hodlisland.com/perps'; } };
  const whyLine = (why, said) => { const k = 'rmWhy_' + why; return COPY[k] ? T(k) : said ? String(said).slice(0, 140) : T('rmWhy_venue'); };      /* (plain words: whoever sets them down escapes them) */
  P.whyLine = whyLine;
  P.sheet = (head, body) => { const real = P.mode === 'real' || P.tab === 'real', st = P.st, ph = st && st.phoenix, w = SOLW.w, a = SOLW.acct, busy = !!P.busy, acct = VERBS.acct;
    head(T('rmTitle'), '');
    const seg = `<div class="seg rmSeg" role="group" aria-label="${T('rmTitle')}" style="--n:2;--i:${real ? 1 : 0}"><i class="lens"></i><button type="button" data-rm="play" aria-pressed="${!real}">${T('rmPlay')}</button><button type="button" data-rm="real" aria-pressed="${real}">${T('rmReal')}</button></div>`;
    let h = '';
    if (!real) h = `<div class="vltPot"><b class="num">${usd(acct ? acct.cash : 0)}</b><span>${T('agPlay')}</span></div><p class="vltNote">${T('rmPlayIs')}</p>`;
    else if (!P.served) h = `<p class="vltNote rmStop">${T('rmNotHere')}</p>`;
    else if (!a) { const U = encodeURIComponent(here()), R = encodeURIComponent((() => { try { return location.origin; } catch (x) { return 'https://hodlisland.com'; } })());
      h = `<p class="vltNote">${T('rmRealIs')}</p>` + (SOLW.found.length ? `<div class="rmWs">${SOLW.found.map((x, i) => `<button type="button" class="btn rmW" data-rm="connect" data-rmv="${i}" ${busy ? 'disabled' : ''}>${SOLW.icon(x) ? `<img src="${SOLW.icon(x)}" alt="" width="24" height="24">` : ''}<span>${T('rmConnect', { name: esc(String(x.name || 'wallet').slice(0, 24)) })}</span></button>`).join('')}</div>`
        : `<p class="vltNote">${T('rmNoWallet')}</p><div class="rmWs"><a class="btn rmW" href="https://solflare.com/ul/v1/browse/${U}?ref=${R}">${T('rmOpenIn', { name: 'Solflare' })}</a><a class="btn rmW" href="https://phantom.com/ul/browse/${U}?ref=${R}">${T('rmOpenIn', { name: 'Phantom' })}</a></div>`); }
    else if (!st) h = `<p class="vltNote">${P.err ? esc(whyLine(P.err)) : T('rmReading')}</p>`;
    else { const who = `<p class="rmWho">${SOLW.icon(w) ? `<img src="${SOLW.icon(w)}" alt="" width="18" height="18">` : ''}<span>${esc(String(w.name || '').slice(0, 24))} · ${short(a.address)}</span><button type="button" class="rmOff" data-rm="leave" ${busy ? 'disabled' : ''}>${T('rmLeave')}</button></p>`;
      if (!ph.registered) h = who + `<p class="vltNote">${T('rmNoAccount')}</p><div class="rmWs"><button type="button" class="btn gold rmW" data-rm="register" ${busy ? 'disabled' : ''}>${busy ? T('rmStep_' + P.busy) : T('rmOpenAccount')}</button><a class="btn rmW" href="https://phoenix.trade" target="_blank" rel="noopener noreferrer">${T('rmAtPhoenix')}</a></div>`;
      else { const inW = +st.usdc || 0, picks = [10, 25, 50].filter((v) => v <= inW + 1e-9), free = P.free(), mv = picks.includes(P.move) ? P.move : picks[0] || 0, fee = P.rate({ fee: 0.00035 });
        h = `<div class="vltPot"><b class="num">${down(free)}</b><span>${T('rmFree')}</span></div>` + who
          + `<div class="vltMine"><span>${T('rmInWallet')}</span><b class="num">${down(inW)}</b></div>`
          + (picks.length ? `<div class="rmMove"><div class="seg rmPick" role="group" aria-label="${T('rmDeposit')}" style="--n:${picks.length};--i:${Math.max(0, picks.indexOf(mv))}"><i class="lens"></i>${picks.map((v) => `<button type="button" class="num" data-rm="pick" data-rmv="${v}" aria-pressed="${v === mv}" ${busy ? 'disabled' : ''}>$${v}</button>`).join('')}</div><button type="button" class="btn gold rmGo" data-rm="deposit" ${busy ? 'disabled' : ''}>${busy && P.doing === 'deposit' ? T('rmStep_' + P.busy) : T('rmDepositN', { amt: '$' + mv })}</button></div>` : `<p class="vltNote">${T('rmNoUsdc')}</p>`)
          + (free >= 1 ? `<button type="button" class="btn rmGo" data-rm="withdraw" ${busy ? 'disabled' : ''}>${busy && P.doing === 'withdraw' ? T('rmStep_' + P.busy) : T('rmWithdrawN', { amt: down(Math.min(free, 1000)) })}</button>` : '')
          + `<p class="vltNote">${T('rmFees', { a: FMT.pct(0.00035 * ((ph.takerTimes) || 1), 3), b: FMT.pct(((st.builder && st.builder.bps) || 0) / 1e4, 2), sum: FMT.pct(fee, 3) })}</p>`; } }
    body.innerHTML = `<div class="vlt rm">${seg}${h}${P.said ? `<p class="biErr">${esc(P.said)}</p>` : ''}${real ? `<p class="clmFine">${T('rmTerms')} <a href="https://phoenix.trade/terms-of-service" target="_blank" rel="noopener noreferrer">${T('rmTermsA')}</a></p>` : ''}</div>`; };
  const again = () => { if (typeof SHEETS !== 'undefined' && SHEETS.kind === 'phx') SHEETS.open('phx'); };
  const act = async (k, v) => { P.said = '';
    if (k === 'play') { P.tab = 'play'; P.setMode('play'); haptic('light'); return again(); }
    if (k === 'real') { P.tab = 'real'; haptic('light'); if (SOLW.acct && P.st && P.served) P.setMode('real'); else if (SOLW.acct && !P.st) P.read(); return again(); }
    if (k === 'connect') { const w = SOLW.found[+v]; haptic('medium'); const ok = await P.connect(w, false); if (!ok) P.said = T('rmWhy_unsigned'); return again(); }
    if (k === 'leave') { haptic('light'); await P.leave(); P.tab = 'real'; return again(); }
    if (k === 'pick') { P.move = +v; haptic('light'); return again(); }
    if (k === 'register') { haptic('medium'); const r = await P.register(); if (!r.ok) P.said = whyLine(r.why, r.said); return again(); }
    if (k === 'deposit' || k === 'withdraw') { haptic('medium'); P.doing = k; const amt = k === 'deposit' ? P.move : Math.floor(Math.min(P.free(), 1000) * 100) / 100, r = await P.moveUsd(k, amt, again); P.doing = '';
      if (!r.ok) P.said = whyLine(r.why, r.said); else { toast(T(k === 'deposit' ? 'rmDeposited' : 'rmWithdrawn', { amt: usd(amt) }), 'gold'); P.read(); } return again(); } };
  P.open = () => { P.tab = P.mode; P.said = ''; if (typeof TACKLE !== 'undefined' && TACKLE.open) TACKLE.close(); SHEETS.open('phx'); if (SOLW.acct) P.read(); };

  if (P.on) { SOLW.listen();
    $('shB').addEventListener('click', (e) => { const k = e.target.closest('[data-rm]'); if (!k || k.disabled || typeof SHEETS === 'undefined' || SHEETS.kind !== 'phx') return; act(k.dataset.rm, k.dataset.rmv); });
    BUS.on('wallets', () => { again();      /* (the wallet this device used last is asked without a prompt, once: a wallet that would raise its own window is not asked) */
      if (!P.tried && !SOLW.acct && kept().wallet) { const w = SOLW.found.find((x) => String(x.name || '') === kept().wallet); if (w) { P.tried = true; P.connect(w, true); } } });
    BUS.on('phx', again);
    /* the standing is asked again while it matters: every six seconds with a real line out, the desk open or this sheet open, and twice a minute otherwise; never while the page is hidden */
    setInterval(() => { if (!SOLW.acct || !P.served || P.busy || document.hidden) return; const hot = (typeof ANGLER !== 'undefined' && ANGLER.real && ANGLER.out) || (typeof TACKLE !== 'undefined' && TACKLE.open) || (typeof SHEETS !== 'undefined' && SHEETS.kind === 'phx'); if (Date.now() - P.at > (hot ? 6000 : 30000)) P.read(); }, 2000); }
  return P;
})();
