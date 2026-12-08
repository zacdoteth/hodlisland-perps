
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// THE DOCK'S LINE · a perpetual position you can see, fished off the pier (4 Dec 2026)
// On the perps sea (?chains=phoenix, the door /perps) it is the dock's own work and needs no flag: the market is the
// island you are on, and a line can be out on each. On every other sea it is on trial behind ?perps, on one market.
// Where it is not on, nothing in this block is built, read or drawn.
// Zac: "you fish off the dock and we use objects to represent take profit - your position -
// stop loss - and liquidation (shark or??)". The rules are 17-line.js; this is their picture.
//   the rod     in its two rests at the pier's end. With a line out and nothing else to do,
//               you stand at it with both paws on the cork (the pump's own grip)
//   the float   your own balloon, your colour and print, out on the line. Its knot hangs at
//               skyHeight(what the position is worth ÷ the bait): the app's one law for
//               height, never nudged. On the water line at break-even, as everything is
//   the catch   the market's own coin-fish, on a short leader under the knot: the fish is the position,
//               and your balloon is what holds it up (25-shoal.js, THE MARKET'S OWN FISH)
//   TP          a gold coin turning at its height. Gold is your money, and this is the
//               money you are reaching for
//   SL          a crab treading water at its height, one claw up: he cuts the line first
//   LIQ         the shark, his nose at the height where what is left equals the venue's
//               maintenance margin. Asleep when the mark is far, one eye open inside 15%,
//               sitting up with his fork inside 5%. Slow, always: no lunges, no tremors
// Words on the glass are the market's own (LONG, SHORT, TP, SL, LIQ). Play money only:
// the bait leaves the play-money cash by the wallet's own path (cashIn) and comes back by it.
// No wallet, no order, nothing signed. The shark's price is our estimate on the venue's
// published rule, and its tag says so (≈).
// ROKUJŪ: 7 draw calls with a line out (balloon, strings, rod, catch, coin, crab, shark) and about
// 8K triangles; nothing allocated in the frame; turning and treading are in the vertex stage.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const ANGLER = (() => {
  const RAW = flagIn('perps') ? String(flagVal('perps', '')) : null;
  /* THE LINE IS YOU (?line=you, on trial; 30-verbs.js has the hero's half). Zac, 4 Dec 2026, with the fishing picture built: "should we do it like your character and the balloon
     is ur positoin for perps too and he floats up as u go in profit but theres some sort of stop loss type thing above the shark u can set? ... we need it toa mke sense and be
     FUN". With the flag the position is hung as every holding in this app is: you, from your own balloon, at what it is worth over the collateral. There is no rod, no float
     and no fish on a hook (the market's own coin-fish swims free under you, as the market). The shark waits straight under you with his nose at the liquidation height; the
     coin and the crab stand beside your path at their levels, with their tags; the desk, the dial and the handles are the same. Everything of the line's is set on the lens's
     ray through its true height in YOUR plane, so the shark's nose meets your feet exactly when the rules say so. Without the flag this block is what it was */
  const YOU = String(flagVal('line', '')) !== 'fish';
  /* (5 Dec 2026, Zac, of the line that is you: "what is the fish hanging down on", "why is the crab the SL does it cut the string", "should the shark swim away when u close
     a trade? and swim in when u open it??". Each part now has one job you can read in that picture: the market's fish swims free, wearing its price; the stop is a SAFETY NET
     strung from the dock between you and the shark; the shark swims in and out; funding drifts off your balloon on the wind as gold flecks, or in. ?fishlead=1 is your fish on
     a leader, ?slnet=0 the crab, ?sharkswim=0 the shark who appeared and vanished) */
  const FISHLEAD = String(flagVal('fishlead', '')) === '1', NETON = String(flagVal('slnet', '')) !== '0', SWIM = String(flagVal('sharkswim', '')) !== '0';      /* (THE LINE IS YOU is the picture since 5 Dec 2026, Zac: "can u make buying as beuatiful as our original spot coin buying ?!": the cast is a buy's take, you at the pump and then aloft. ?line=fish is the fishing picture, the rod and the float) */
  if (YOU) PIER.line = new THREE.Vector3(PIER.float.x - 3.4, 0, PIER.float.z);
  /* CLEAR OF THE FLAG (5 Dec 2026, from the film: at 1.4x on a phone you hung in the island's flag, your body on its cloth and your balloon in its reach). The flag stands on the
     left shore and flies out over the water between about 1.1x and 1.7x, which is where a winning line hangs, and the seat a rod's length off the pier was inside its reach.
     The seat is now out past the cloth's whole reach (3.9 from its mast in any wind: THE FLAG AND ITS MAST ARE SOLID, 23-crowd.js) and a full balloon further, on each island
     by its own flag (a small island's flag is nearer home and its seat stays where it was), and the phone's frame keeps the dock's end on the glass, where the endings land.
     ?lineseat=old is the seat a rod's length off the pier */
  const SEAT_OLD = String(flagVal('lineseat', '')) === 'old', SEAT0 = PIER.float.x - 3.4;
  const seat = () => { if (!YOU || SEAT_OLD) return; const c = WORLD.cur, fl = c && c.sock; PIER.line.x = fl && fl.userData.box ? Math.min(SEAT0, fl.position.x - 3.9 - 1.6) : SEAT0; };      /* (where you hang at a line: out over open water, a rod's length off the pier's end, so the water under you is the shark's and nothing else's) */
  const A = { sym: 'SOL', m: null, p: null, last: null, lastAt: 0, mood: 0, built: false, shown: 0, busy: false, pollT: 0, born: -100, lines: {}, marks: {}, out: false, hid: false, rects: Array.from({ length: 14 }, () => [-1e4, 0, 0, 0]) };
  /* WHERE IT IS ON (4 Dec 2026, the perps sea). It was a flag read once as the page began. A sea can change under a page now (40-shell.js, A CHANGE OF SEA IS A CHANGE OF LIST), so
     it is asked each time: behind ?perps anywhere, and with no flag wherever the living sea is the perps sea. Leaving that sea puts everything of the line's away; nothing is
     built until the first frame it is on */
  const onSea = () => { const h = WORLD.harbour; return !!h && h.kind === 'live' && h.oneWater === 'phoenix'; };
  Object.defineProperty(A, 'on', { enumerable: true, get: () => RAW !== null || onSea() }); A.sea = onSea;
  // the market of the island you are on, on the perps sea (an island there is written phoenix_<SYMBOL>)
  const here = () => { const c = WORLD.cur, m = c && /^phoenix_([A-Za-z0-9]{1,12})$/.exec(String(c.id || '')); return m ? m[1] : null; };

  // ── where things stand, in the island's own units (the pier is the same on every island) ──
  // His place at the rod is a short hop in front of his own spot, clear of the pump. The cork lies across his paws, so the grip is the pump's handle's height in front of him.
  PIER.rod = new THREE.Vector3(-2.78, 0.45, 5.235);
  const GRIP = new THREE.Vector3(PIER.rod.x, PIER.rod.y + PUMP_Y, PIER.rod.z + 0.315), TIP = new THREE.Vector3(GRIP.x - 1.5, GRIP.y + 0.74, GRIP.z - 0.36), TIP0 = TIP;
  /* THE CAST GOES OUT TO OPEN WATER. The float's column stands left of the flag's longest reach, where nobody hangs, beside the ruler: the coin, the float, the crab and the shark
     are read against its rungs. And it stands in the crowd's own plane, a step in front: the ruler is drawn for that plane, and a thing ten units nearer the lens sits a rung
     lower on the glass than its height (tried first at the dock's head: the shark waited at -82% and was drawn on the -90% rung). The shark faces the column from the island's side,
     and he alone swims near the glass, in front of the reef and the big fish, where he can be seen whole. So that he still reads true against the ruler, everything of the line's
     is set on the lens's own ray through its true height in the ruler's plane (onRung, below): on the glass each thing stands exactly on its rung, at any zoom.
     THE WHOLE COLUMN IS NEAR THE GLASS NOW (the review of the first pictures: a big fish swam in front of the float and the coin, and its plate lay over the tags). The float,
     its catch and the coin stand in the shark's own plane, on the same rays, so nothing that swims can pass in front of anything of the line's. The laps keep to the island's
     side of the column while a line is out (SHOAL.leftX, 25-shoal.js), and a fish's plate treats the line's tags and the shark as labels already placed (A.rects, 40-shell.js). */
  const COL = new THREE.Vector3(-9.9, 0, 0.2), SHARK_X = COL.x + 0.5, SHARK_Z = 8.6, NEAR_Z = SHARK_Z, FLOAT_R = 0.7, FISH_S = 0.6, FISH_YOU = 0.45, REST_X = -4.4, RULER_Z = -0.8, HK = { pitch: 0, i: -1, x: 0, y: 0, z: 0, s: FISH_S }, MK = { id: '', name: '', a: '', b: '', ink: '', logo: '', change: 0, price: 0 };
  const hb = () => WORLD.harbour, yOf = (h) => skyHeight(Math.max(h, 1e-9)) * DECK;
  const money = (v) => FMT.px(v);      /* (a price to the digit a trader of that market would look at: 11-copy.js) */

  // ── the state: the market you are at, and a line a market (one position each, as the venue keeps one) ──
  const open = () => Object.values(A.lines).filter((p) => p && p.open);
  /* YOUR TRADES ARE YOUR MONEY TOO (8 Dec 2026, Zac, with his room open beside his own balloon over the net: "when i click my character why dont i see my sol long open tho its
     only my trenches coins"). A line's money leaves the cash as it is cast and comes back as it is closed, and between the two the account did not know it: your room listed
     coins alone, and WORTH NOW left out what stood in the line, so opening a trade read as losing what you put in. The angler now lends the data door its book of open
     lines (sea.lineBook, read by sea.account in 14-harbour.js): each with what CLOSE would hand back at the mark, by the line's own rules. Your room lists them first
     (42-places.js) and the account's total counts the play-money ones. Only a line whose mark has been read is in the book: nothing is valued at a guess */
  const lineBook = () => { const out = []; for (const p of open()) { const m = A.marks[p.s], mk = m && m.mark > 0 ? m.mark : 0; if (!mk) continue; const r = LINE.reel({ ...p }, mk, 'reeled', Date.now());
      out.push({ s: p.s, side: p.side, lev: p.lev, bait: p.bait, entry: p.entry, liq: LINE.shark(p), size: p.size * mk, at: p.at, back: r.back, pnl: r.back - p.bait, m: p.bait > 0 ? r.back / p.bait : 1, real: !!p.real }); } return out; };
  /* (and from any sea. The angler does its work on a market's island, so on the trenches it never started: the book was empty there, and a trade opened on the perps sea was
     missing from your room and from your worth on every other sea, the same fault by another road. A.book makes the book good wherever the account is about to be asked:
     the door is lent the book, the lines kept on this device are taken up if the angler has not started, and each one's mark is asked of the venue, once a minute at most.
     Where the angler is at work it keeps its own marks and this does nothing) */
  let bookAt = 0; A.book = async () => { const at = hb(); if (!at) return; if (at.lineBook !== lineBook) at.lineBook = lineBook; if (A.real || booted) return;
    if (!open().length) { const sv = STORE.s.line, saved = sv && sv.kind === at.kind ? sv.ps || (sv.p ? [sv.p] : []) : []; for (const p of saved) if (p && p.open && p.s) A.lines[p.s] = p; }
    const ps = open(); if (!ps.length || !at.perps) return; if (Date.now() - bookAt < 60000 && ps.every((p) => A.marks[p.s] && A.marks[p.s].mark > 0)) return; bookAt = Date.now();
    try { const j = await at.perps(ps.map((p) => p.s)); for (const f of (j && j.fish) || []) if (f && f.s && f.mark > 0) A.marks[f.s] = f; } catch (e) {} };
  const keep = () => { if (A.real) return;      /* (a real line is Phoenix's to keep, and is read back from Phoenix: A REAL LINE IS PHOENIX'S POSITION, below) */ const ps = open(); STORE.set('line', ps.length ? { kind: hb().kind, ps } : null); };
  const purse = async (d) => { await hb().cashIn(d); await VERBS.sync(); STORE.set('sea', hb().dump()); };
  // turn to a market: its line if one is out, and the last reading of it if there has been one
  const turnTo = (sym) => { if (A.act) { A.act = null; if (sharks) for (const sh of sharks) sh.scale.setScalar(1.7); }      /* (a scene that was playing belongs to the island that was left) */ A.sym = sym; const p = A.lines[sym]; A.p = p && p.open ? p : null; A.m = A.marks[sym] || null; A.shown = A.m ? A.m.mark : 0; A.snapNow = true; };
  // one reading of the venue: the market you are at, and every market a line is out on
  const read = () => { if (A.busy) return Promise.resolve(A.m); A.busy = true; const at = hb(), syms = [...new Set([A.sym, ...open().map((p) => p.s), ...(A.real && A.realSyms ? A.realSyms : [])])];
    return at.perps(syms).then((j) => { A.busy = false; if (at !== hb()) return A.m;      /* (the sea changed while it was being read: that answer is another sea's) */
      for (const f of (j && j.fish) || []) if (f && f.mark > 0) A.marks[f.s] = f; const f = A.marks[A.sym]; if (f) { A.m = f; if (!A.shown) A.shown = f.mark; } if (A.real) A.syncReal(); judge(); return A.m; }, () => { A.busy = false; return A.m; }); };
  // one look at each line against its market's mark; when the rules say one is over, it is reeled in at that mark
  const judge = () => { for (const p of open()) { const m = A.marks[p.s]; if (!m || p.real) continue;      /* (a real line is judged by Phoenix alone) */ const ev = LINE.look(p, m.mark, Date.now(), m.fund); if (ev) A.close(ev, p.s); } };
  A.open = (sym) => { turnTo(String(sym || 'SOL').toUpperCase()); return read(); };
  A.cast = async (side, lev, bait, say) => { if (A.p && A.p.open) return { ok: false, why: 'out' }; const m = A.m || (await read()); if (!m) return { ok: false, why: 'no mark' };
    if (A.real) { const g = A.ghost, w = A.want || {}, tpP = g && w.tp != null ? LINE.markAt(g, w.tp) : null, slP = g && w.sl != null ? LINE.markAt(g, w.sl) : null; const r = await PHX.cast(m.s, side, lev, +bait, say, tpP, slP); A.want = { tp: null, sl: null }; if (!r.ok) return { ok: false, why: 'real', r }; A.ghost = null; A.syncReal(); A.last = null; return { ok: true, p: A.p, r }; }      /* (real money: the office builds the order, the wallet signs it, and the line is whatever Phoenix then says it is) */
    const acct = await hb().account(), b = +bait; if (!(b > 0) || b > acct.cash + 1e-9) return { ok: false, why: 'cash' };
    const p = LINE.cast(m, side, lev, b, Date.now()); if (!p) return { ok: false, why: 'no mark' };
    wanted(p, m.mark); A.want = { tp: null, sl: null };      /* (what the desk had set goes out with the line: TP AND SL ARE SET ON THE GLASS, below) */
    await purse(-b); A.lines[p.s] = p; if (p.s === A.sym) { A.p = p; A.shown = m.mark; A.born = U.time.value; if (YOU) VERBS.lineUp(LINE.height(p, m.mark), false, A.airOf(p.lev)); } A.last = null; keep(); return { ok: true, p }; };
  A.aim = (kind, price) => { const p = A.p, m = A.m; if (!p || !p.open || !m || p.real) return false;      /* (TP and SL on a real line are not set from here yet: NEXT.md) */ const ok = LINE.aim(p, m.mark, kind === 'crab' || kind === 'sl' ? 'crab' : 'coin', price); if (ok) keep(); return ok; };
  A.close = async (why, sym) => { const s = sym || A.sym, p = A.lines[s], m = A.marks[s]; if (!p || !p.open || !m) return null;
    /* (a real line is closed by the wallet's own signature. What came back is what Phoenix's free collateral grew by; where that cannot be read yet it is Phoenix's own figure of
       what was left, less the fee out, and it wears its ≈) */
    if (p.real) { if (A.closing) return null; A.closing = true; const free0 = PHX.free(), fr0 = YOU && s === A.sym && A.built && VERBS.line ? A.frame(true) : null; let r; try { r = await PHX.close(s); } catch (x) { r = { ok: false, why: 'office' }; } finally { A.closing = false; }
      if (!r.ok) { A.syncReal(); return { refused: r }; }
      const d = PHX.free() - free0, est = !(d > 0.005), does = (r.j && r.j.does) || {}, back = est ? Math.max(0, (does.left != null ? does.left : LINE.left(p, m.mark)) - ((does.fees && does.fees.usd) || 0)) : d;
      const res = { s, side: p.side, lev: p.lev, why: 'reeled', entry: p.entry, exit: m.mark, bait: p.bait, back, pnl: back - p.bait, m: back / p.bait, fees: 0, fed: 0, held: 0, real: true, est };
      delete A.lines[s]; if (s === A.sym) { A.p = null; if (YOU && VERBS.line) ending(res, fr0); } A.last = res; A.lastAt = performance.now(); if (s === A.sym && typeof BUS !== 'undefined') BUS.emit('lineEnd', { ...res, since: p.at || 0, closedAt: Date.now() }); return res; }
    const fr = YOU && s === A.sym && A.built && VERBS.line ? A.frame(true) : null;      /* (the line's own frame, taken while the line is still open: LINE.reel closes it, and a frame taken after was the empty dock's, so the lens left you as the ending began. 5 Dec 2026, from the film) */
    const res = LINE.reel(p, m.mark, why || 'reeled', Date.now());
    delete A.lines[s]; if (s === A.sym) { A.p = null; if (YOU && VERBS.line) ending(res, fr); } A.last = res; A.lastAt = performance.now(); keep(); await purse(res.back); if (s === A.sym && typeof BUS !== 'undefined') BUS.emit('lineEnd', { ...res, since: p.at || 0, closedAt: Date.now() }); return res; };      /* (THE CARD AFTER THE CLOSE, 41-sheets.js and 40-shell.js) */
  /* THE ENDINGS (THE LINE IS YOU; Zac: "do we have a funny shark eating u animation for liqudated? :D and a take profit animation etc?"). Each way a line ends has its own
     short scene, on PHI clocks, and the lens holds its frame until it is over:
       liquidated   the shark comes up under you with his mouth open and takes you in (your balloon pops on the way); he shuts his eyes and savours for a beat and a half,
                    lets a few bubbles go, then spits you up and over onto the planks, wet, with whatever the rules leave; he watches you land with a grin and goes back down. Your fish
                    swims out between his teeth and goes home
       TP           the coin jumps, grows and bursts into a star, and a gold coin flies up the glass into your purse as the figure changes; then the sale's own good
                    ending, the parachute and the bag
       SL           the crab hops, and you come down as any sale under the line does: a swim, the ladder, a shake and a wring. Most of the collateral is still yours
       CLOSE        the sale's own ending, either side of the line
     A.act is the scene that is playing; A.mouth is where the shark's mouth is, in your own plane, for 30-verbs.js to bring you to */
  /* ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
     NOT PUBLISHED HERE (12 lines of the studio's file): where the shark may stand over the seabed, and how his poses are kept out of the sand.
     How it is modelled, posed, eased and drawn is the studio's own engine, which stays private.
     ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
  /* THE SHARK'S LUNCH, AS A SET PIECE (5 Dec 2026, Zac: "the shark eating animation is not as good as it needs to beee!! ... not AAA 9.5/10+"). Every beat has its
     anticipation, its action and its follow-through, and the lens comes in for it (A.act.close):
       the stare    you look down into him and then at us (VERBS.STARE); he does a double take, then crouches, nose down, mouth opening, squashed
       the lunge    up at you in a fifth of a second, stretched along it, mouth wide
       the chomp    jaws and eyes shut: a squash that rings out on PHI, a burst of bubbles and the crunch, and he drifts up past you and settles
       the chew     three chews; two kicks from inside that shove him and wobble out; the swallow; a burp with a ring of bubbles
       the spit     he swells as he breathes in, nose up; PTOO, you fly out spinning to the planks and he recoils, deflating past his size and back
       the change   what the rules leave, one coin a beat, each with a little nod, on a falling note
       the exit     a grin, and he swims off to sea (the swim-out every closed line has): never down through the sand
     The three faces he has are swapped on the beats that hide a swap (the bite, the burp, the spit), as a stop-motion puppet's are. ?cartoon=0 is the lunch before */
  /* YOUR BALLOON DRAWS YOUR TRADE (6 Dec 2026, Zac: "how do we "show the price" ... a chart line in the sky ... something ud leave up on ur screen all day as art but
     acutally ur trade"). Behind you, downwind, the line you have drawn: at every moment since you cast it, the height the rules gave you at that moment's mark (Phoenix's own
     one-minute mark bars, five-minute bars for a line older than a few hours, and the readings of the last minutes), at its true height on the ruler, so it crosses the water line
     where you crossed break-even and reads against your coin, your net and the shark. Its age runs on a log clock: the last minutes have the room nearest you and a whole day
     reaches the ruler, so it grows leftward as the line grows old. Beads mark a minute, ten minutes, an hour and four hours ago. It is your price chart, drawn by you. Its look is
     THE TRAIL'S LOOK (above, with the studio's art). ?trail=0 is the line without it */
  /* THE MARKET'S DAY (6 Dec 2026, Zac: "but is there a sky trail when ur trade ISNT open too"). With no line of yours out, the same ribbon in silver (gold is your money and only
     that): the market's last day behind your seat, its head on the water line, each moment at the height the market's price then stands against its price now (a line at 1x
     opened now, the ruler's own law). Open the desk and it is drawn through the line you are choosing: as you pump the leverage it stretches, and where it dips past the shark,
     a day like the last one would have reached your liquidation price from here. Cast, and it is your own gold line. ?mkttrail=1 showed it on trial */
  /* THE MARKET'S DAY, ALWAYS (6 Dec 2026, evening, Zac: "on perps and trading shouldnt there always be something to represent the chart in the sky", with his own line's ribbon:
     "like this is my trade which is epic but what about when i dont have a trade open"). The trial's two faults are mended and it is the default. At rest it is drawn through
     the line the desk would open (its leverage, 3x until you choose another), so a day's swings read as they would on your line: at 1x a day of 5% is a few pixels and read
     as foam. It hangs from your seat where the seat leaves it room on the glass (a laptop), else from you on the dock (a phone's seat stands 26 px off the ruler at rest and 65 at
     the desk), and the place it hangs from eases across, so the day follows you up to your seat when you cast. With your line out your gold runs back to the moment you cast
     and the market's silver carries on behind it to a day ago: one ribbon, gold where it is your money. The silver is moonlit steel with the inked edge, a fifth thinner than
     the gold. ?mkttrail=0 is the sky before */
  /* THE PLAN (6 Dec 2026, Zac: "should the ui be more like you manually drag to set your SL and TP levels ... when u click long short it doesnt show them til the trade opens",
     "the camera should be so low u can actually see the shark at the bottom for ur liquidation and does he get closer for higher leverage", "WE HAVE TO MAKE IT LIKE YOU SET
     EVERYTHING B4 the trade starts"). LONG or SHORT no longer takes the lens in close at the pump: the glass shows the whole trade you are setting, as it will stand once cast.
     The column where you will hang, the water line there (where you get in: break-even), the TP coin and the SL net to drag, each on the price it says, the shark at your
     liquidation near the floor, swimming in as the desk opens and waking as you pump the leverage (asleep far off, one eye open inside 15%, sitting up with his fork inside 5%:
     his height is the money that would be left, the same at any leverage, and his mood is how near the price is), the market's last day drawn through the line you are choosing
     and you on the planks at the pump. (The market's last day through the line was tried in silver: at a phone's width it was a white streak, ?mkttrail=1.) On a real line the TP and SL go out with the order in its
     one signature. ?deskcam=close is the close-up at the pump */
  const DESK_CLOSE = String(flagVal('deskcam', '')) === 'close'; A.deskClose = DESK_CLOSE; const POKE = String(flagVal('poke', '')) !== '0', LEADS = String(flagVal('fishleads', '')) !== '0', TICKFISH = String(flagVal('tickfish', '')) !== '0'; const PRIZE = String(flagVal('prize', '')) !== '0';      /* (EYES ON THE PRIZE, in the frame) */
  const MKTTRAIL = String(flagVal('mkttrail', '')) !== '0';      /* (THE MARKET'S DAY, ALWAYS, above. ?mkttrail=0 is the sky before it: nothing drawn with no line of yours out, and your line's gold since the cast only) */
  const TRAIL = String(flagVal('trail', '')) !== '0', TR_TAU = 20, TR_DAY = 86400, TR_MARKS = [60, 600, 3600, 14400];
  const TR = { ax: 0, axOn: false, on: false, hx: 0, hy: 0, tx: 0, ty: 0, tAge: 0, tP: 0, s: '', b1: null, b5: null, b15: null, t1: 0, t5: 0, t15: 0, busy1: false, busy5: false, busy15: false, live: [], liveAt: 0, cx: new Float32Array(96), cy: new Float32Array(96), ag: new Float32Array(96) };
  const trAt = (rows, T) => { if (!rows || !rows.length || T < rows[0][0]) return null; let lo = 0, hi = rows.length - 1; if (T >= rows[hi][0]) return rows[hi][1];
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (rows[mid][0] <= T) lo = mid; else hi = mid; } const a = rows[lo], b = rows[hi]; return a[1] + (b[1] - a[1]) * ((T - a[0]) / Math.max(1, b[0] - a[0])); };
  const trPrice = (T, p) => { const v = trAt(TR.live, T); if (v != null) return v; const v1 = trAt(TR.b1, T); if (v1 != null) return v1; const v5 = trAt(TR.b5, T); if (v5 != null) return v5; const v15 = trAt(TR.b15, T); return v15 != null ? v15 : p.entry; };
  const trRead = (p, mark, day) => { const at = hb(), now = Date.now(); if (TR.s !== p.s) { TR.s = p.s; TR.b1 = TR.b5 = TR.b15 = null; TR.t1 = TR.t5 = TR.t15 = 0; TR.live = []; }
    if (mark > 0 && now - TR.liveAt >= 1000) { TR.liveAt = now; TR.live.push([now, mark]); while (TR.live.length > 2 && now - TR.live[0][0] > 1800e3) TR.live.shift(); }      /* (a reading a second for the last half hour) */
    if (!at || !at.perpbars) return; const bars = (tf, step, k0) => Promise.resolve(at.perpbars(p.s, tf)).then((j) => { TR['busy' + k0] = false; if (j && Array.isArray(j.rows) && j.rows.length && TR.s === p.s) TR['b' + k0] = j.rows.filter((r) => r[4] > 0).map((r) => [r[0] + step, r[4]]); }, () => { TR['busy' + k0] = false; });      /* (a bar's close is at its end) */
    if (!TR.busy1 && now - TR.t1 > 60e3) { TR.busy1 = true; TR.t1 = now; bars('1m', 60e3, 1); }
    if ((day || now - p.at > 3.5 * 3600e3) && !TR.busy5 && now - TR.t5 > 300e3) { TR.busy5 = true; TR.t5 = now; bars('5m', 300e3, 5); }
    if (day && !TR.busy15 && now - TR.t15 > 900e3) { TR.busy15 = true; TR.t15 = now; bars('15m', 900e3, 15); } };      /* (the market's day: quarter hours past what the five-minute bars reach) */
  const trBead = (age) => { let b = 0; for (const mk of TR_MARKS) b = Math.max(b, 1 - Math.abs(Math.log(Math.max(age, 1) / mk)) / 0.14); return Math.max(0, b); };
  /* (where the ribbon hangs, across the sea: your seat where it leaves the day room on the glass, else your column on the dock; eased, so the day follows you up to your seat) */
  const trAnchor = (K, REFZ, YOUX, cp, dt, mine) => { let tx = YOUX; if (!mine) { K.project(YOUX, 0, REFZ, pj); const sr = pj.behind ? -1 : pj.x - 66; if (sr < 150) { const hc = cp.x + (HERO.pos.x - cp.x) * ((cp.z - REFZ) / Math.max(1e-3, cp.z - HERO.pos.z)); K.project(hc, 0, REFZ, pj); if (!pj.behind && pj.x - 66 > sr) tx = hc; } }
    if (!TR.axOn) { TR.ax = tx; TR.axOn = true; } else TR.ax += (tx - TR.ax) * Math.min(1, dt * 2.4); return TR.ax; };
  const trOldest = () => { let o = Infinity; for (const r of [TR.live, TR.b1, TR.b5, TR.b15]) if (r && r.length) o = Math.min(o, r[0][0]); return o; };      /* (nothing is drawn where nothing was read: a request the venue refused leaves the trail shorter, never flat) */
  /* ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
     NOT PUBLISHED HERE (66 lines of the studio's file): the ribbon your balloon draws (laid along the heights the rules gave your line, read above from Phoenix's mark bars), the shark's lunch beat by beat, and the struck coins' flight to your purse.
     How it is modelled, posed, eased and drawn is the studio's own engine, which stays private.
     ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
  /* THE DESK'S PICTURE (49-rig.js). While the desk is open the line it would cast is drawn as if it were out: the float and its fish where they would start, a hair under the
     water (the fee), and the shark where he would wait. Nothing has left the purse and nothing is saved; A.out stays false, so the keys do not change. A.dry says such a
     line is on the glass. The desk calls this on every change of side, leverage or bait, and again when the mark moves; null puts it away */
  A.ghost = null; A.dry = false; A.deskTop = 0; A.deskLeft = 0;
  /* THE MARKET'S LAST DAYS (Zac, 4 Dec 2026: "more info the best 9/10+ info ... in subtle places"). The venue's daily bars for the market you are at, asked for once and kept ten
     minutes; LINE.days (17-line.js) makes the few facts of them the caption turns through and the desk counts with. A.days is null until they are read, and where no office
     answers (the sample sea) it stays null: nothing is made up */
  A.days = null; A.dayRows = {}; A.dayFor = '';
  A.readDays = (again) => { const sym = A.sym, at = hb(), old = A.dayRows[sym]; if (!sym || !at || !at.perpbars) return; if (old && (old.busy || (!again && Date.now() - old.t < (old.rows ? 6e5 : 3e4)))) return;      /* (asked again after ten minutes; after half a minute where nothing came back; and at once when the desk opens without them) */ const o = A.dayRows[sym] = { t: Date.now(), rows: old ? old.rows : null, busy: true };
    Promise.resolve(at.perpbars(sym, '1d')).then((j) => { o.busy = false; if (j && Array.isArray(j.rows) && j.rows.length >= 11) { o.rows = j.rows; A.dayFor = ''; } }, () => { o.busy = false; }); };
  const daysNow = () => { const o = A.dayRows[A.sym], mk = A.m && A.m.s === A.sym ? A.m.mark : 0, k = A.sym + '|' + (o && o.rows ? o.t : 0) + '|' + mk; if (k === A.dayFor) return; A.dayFor = k; A.days = o && o.rows ? LINE.days(o.rows, mk) : null; };
  /* LEVERAGE IS AIR (Zac, 4 Dec 2026: "make the character do something when u increase the leverage? :D"). A balloon of this app is as big as what it holds, and a line at
     ten times holds ten times the money its collateral is: so the balloon's volume is the leverage (its radius the cube root), the float's a gentler step of the same. Each
     stop the dial goes up is one breath into it (A.pump: it swells past its size and settles, a puff at its neck), each stop down lets one out; and whoever holds it answers
     (30-verbs.js, lineDesk and lineStroke: at the rod he heaves; when the line is you he is at the pump, one stroke a stop) */
  A.airOf = (lev) => clamp(0.36 * Math.cbrt(Math.max(1, lev || 1)), 0.36, 1.15);
  const floatR = (lev) => FLOAT_R * clamp(Math.pow(Math.max(1, lev || 3) / 3, 0.2), 0.8, 1.6);      /* (0.56 at 1×, 0.7 at the 3× the dial rests at, 1.07 at 25×, and no bigger than 1.12 on a market that gives a hundred) */
  A.pulse = 0; A.puffs = 0; A.fr = FLOAT_R;
  A.pump = (up) => { const t = performance.now(); A.pulse = up ? 1 : 0.45; if (up && t - (A.puffAt || 0) > 160) { A.puffAt = t; A.puffs = 1; }      /* (one puff a breath, and no more than six a second: a dial dragged from end to end is not a fog over the float) */ if (LOOM) A.dart = { t: 0, up: !!up, fresh: true };      /* (HE COMES AT YOU, below: every stop is a stroke of his too) */ if (typeof VERBS !== 'undefined' && VERBS.lineStroke) VERBS.lineStroke(!!up); };
  A.preview = (side, lev, bait) => { A.ghost = side && A.m ? LINE.cast(A.real ? { ...A.m, fee: PHX.rate(A.m) } : A.m, side, lev, Math.max(bait, 1e-6), 0) : null; if (A.ghost && !A.real) wanted(A.ghost, A.m.mark);
    /* (real money: Phoenix trades whole steps of a market's size, a hundredth of a SOL, and the office rounds an order down to them. So does the line the desk shows: on a small
       bait that alone moves the liquidation price by percents, found with the first real desk on 4 Dec 2026. A bait too small for one step is no order) */
    if (A.ghost && A.real && A.m.step > 0) { const g = A.ghost, sz = Math.floor(g.size / A.m.step + 1e-9) * A.m.step; g.small = !(sz > 0); if (sz > 0) { g.size = sz; g.fee = sz * g.entry * g.rate; } }
    return A.ghost; };
  /* A REAL LINE IS PHOENIX'S POSITION (49-phx.js, behind ?real=1). It is hung by the app's one law, what it is worth over what was put in, and both are read, not reckoned: what
     is left of the hook's collateral at the mark is Phoenix's own figure, and what was put in is what this page put on that hook (for a line cast somewhere else, the
     collateral Phoenix holds on it). The rules' sums are set to say Phoenix's figure at the mark Phoenix read it at, and follow the venue's mark from there until Phoenix is
     asked again. The shark's price is the venue's published rule on those figures and wears its ≈. Nothing of 17-line.js judges it: Phoenix does. While real money is in use
     the play lines wait where they were, untouched */
  A.real = false; A.realSyms = []; A.closing = false; let playLines = null;
  /* TP AND SL ON A REAL LINE (6 Dec 2026). The tags and chips on the ruler are the same as a play line's; letting go of one asks the office for the order and the wallet for
     its signature (PHX.aim). While that is under way, and for a few seconds after, the new price is held here so the tag does not jump back to Phoenix's old reading; refused
     or unsigned, it goes back and says why in one sentence. Phoenix's reading then has the last word, as it does for everything of a real line */
  A.aimWant = {}; A.aiming = null; const aimHeld = (s) => { const o = A.aimWant[s], out = {}; if (o && Date.now() < o.until) { if ('tp' in o) out.tp = o.tp; if ('sl' in o) out.sl = o.sl; } return out; };
  const realAim = async (p, kind, price) => { const k = kind === 'tp' ? 'tp' : 'sl'; if (A.aiming || typeof PHX === 'undefined' || !PHX.aim) return false; const was = p[k]; A.aiming = k;
    A.aimWant[p.s] = { ...(A.aimWant[p.s] || {}), [k]: price, until: Date.now() + 180e3 }; p[k] = price; let r; try { r = await PHX.aim(p.s, k === 'tp' ? price : undefined, k === 'sl' ? price : undefined); } catch (x) { r = { ok: false, why: 'office' }; } A.aiming = null;
    if (!r || !r.ok) { const o = A.aimWant[p.s]; if (o) delete o[k]; const q = A.lines[p.s]; if (q) q[k] = was; try { if (typeof toast === 'function') toast(T('rmWhy_' + ((r && r.why) || 'office')) || T('rmWhy_office'), 'coral'); } catch (x) {} return false; }
    A.aimWant[p.s].until = Date.now() + 9000; try { await PHX.read(); } catch (x) {} A.syncReal(); haptic('medium'); return true; };
  const lineFrom = (q, m) => { if (!q || !m || !(q.size > 0) || !(q.entry > 0)) return null; const w = q.side === 'short' ? -1 : 1, b0 = PHX.baitOf(q.s), bait = b0 ? b0.bait : q.collateral > 0 ? q.collateral : 0; if (!(bait > 0)) return null;
    const at = q.mark > 0 ? q.mark : m.mark, left = q.left != null ? q.left : bait + w * q.size * (at - q.entry);
    return { s: q.s, side: q.side === 'short' ? 'short' : 'long', lev: Math.max(1, Math.round((q.size * q.entry / bait) * 10) / 10), most: m.lev || 1, bait, entry: q.entry, size: q.size, rate: PHX.rate(m), k: (m.keep == null ? 0.5 : m.keep) / (m.lev || 1),
      fee: bait + w * q.size * (at - q.entry) - left, fed: 0, tp: q.tp > 0 ? q.tp : null, sl: q.sl > 0 ? q.sl : null, at: b0 ? b0.at : 0, seen: Date.now(), open: true, real: true, ...aimHeld(q.s) }; };      /* (Phoenix's own TP and SL, read back: TP AND SL ON A REAL LINE, below) */
  A.syncReal = () => { const on = typeof PHX !== 'undefined' && PHX.real;
    if (on !== A.real) { const hung = A.p && A.p.open ? A.p : null; if (on) { playLines = A.lines; A.lines = {}; } else { A.lines = playLines || {}; playLines = null; } A.real = on; A.last = null; A.ghost = null; A.realSyms = [];
      const p0 = A.lines[A.sym]; A.p = p0 && p0.open ? p0 : null; A.snapNow = true; if (YOU && VERBS.line && !A.p) VERBS.lineDown(hung && A.m ? Math.max(LINE.height(hung, A.m.mark), 1e-6) : 1); }
    if (!on) return; const seen = {}, syms = [];
    for (const q of (PHX.st && PHX.st.phoenix && PHX.st.phoenix.positions) || []) { if (!q.isolated) continue; syms.push(q.s); const p = lineFrom(q, A.marks[q.s]); if (p) A.lines[q.s] = p; if (p || A.lines[q.s]) seen[q.s] = 1; } A.realSyms = syms;
    for (const s of Object.keys(A.lines)) if (!seen[s]) { const p = A.lines[s]; delete A.lines[s];      /* (gone from Phoenix and not by this page's own close: closed elsewhere, or by Phoenix. What came back is not known here, and is not guessed) */
      if (s === A.sym && !A.closing && p) { A.last = { s, side: p.side, lev: p.lev, why: 'gone', entry: p.entry, exit: A.m ? A.m.mark : p.entry, bait: p.bait, back: null, m: null, real: true }; A.lastAt = performance.now(); if (YOU && VERBS.line) VERBS.lineDown(A.m ? Math.max(LINE.height(p, A.m.mark), 1e-6) : 1); } }
    const p = A.lines[A.sym], had = A.p; A.p = p && p.open ? p : null;
    if (A.p && !(had && had.open)) { A.born = U.time.value; A.shown = A.m ? A.m.mark : A.p.entry; A.snapNow = true; A.last = null; if (YOU && !VERBS.line && HERO.state !== 'aloft') VERBS.lineUp(LINE.height(A.p, A.shown), false, A.airOf(A.p.lev)); } };
  BUS.on('phx', () => { if (A.on && booted) A.syncReal(); });
  /* TP AND SL ARE SET ON THE GLASS (4 Dec 2026, Zac, with the desk's first pictures: "whats the stop loss? how do u set ur stop loss? :D"). Each has a tag on its own level beside
     the line's column, and the tag is the handle: with none set it is a quiet chip that offers it (＋ TP over the float, ＋ SL between the float and the shark), and a press sets
     it there; a finger on it slides it along the ruler, the coin or the crab riding with it and the tag saying the price and the multiple that level is; brought back to the
     float it says "off", and let go there it is taken off. The coin cannot go under the float and the crab cannot go past the shark: each stops at its limit, as the rules
     refuse it (17-line.js, aim). On a line that is out the price is set when the finger lifts. On the desk's line, not cast yet, what is set is kept as a height (A.want) so it
     holds while the dial turns, and it goes out with the cast */
  A.want = { tp: null, sl: null }; A.grab = null;
  const wanted = (p, mark) => { const w = A.want; if (w.tp != null) LINE.aim(p, mark, 'coin', LINE.markAt(p, Math.max(w.tp, LINE.height(p, mark) + OFFZ)));
    if (w.sl != null) { const h = Math.max(w.sl, LINE.deep(p) + 0.04); if (h < LINE.height(p, mark) - OFFZ) LINE.aim(p, mark, 'crab', LINE.markAt(p, h)); } };
  const OFFZ = 0.035, OFFPX = 16, defH = (kind, p, hNow) => (kind === 'tp' ? Math.max(1.25, hNow + 0.2) : Math.min(hNow - 0.08, Math.max(0.74, LINE.deep(p) + 0.12)));
  const limH = (kind, p, hNow, h) => (kind === 'tp' ? clamp(h, hNow, 9) : clamp(h, Math.min(hNow, LINE.deep(p) + 0.03), hNow));
  // the height law read backwards: from a place on the glass to the multiple whose rung is there
  const uOf = (alt) => { let lo = -1, hi = 3; for (let i = 0; i < 36; i++) { const mid = (lo + hi) / 2; if (ALT.ofU(mid) < alt) lo = mid; else hi = mid; } return (lo + hi) / 2; };
  const hAt = (y) => Math.pow(10, uOf(KANTOKU.altAt(y / KANTOKU.H))), yAt = (h) => KANTOKU.fracOf(skyHeight(Math.max(h, 1e-9))) * KANTOKU.H;
  const lineNow = () => (A.p && A.p.open ? A.p : A.ghost), markNow = (p) => (p === A.ghost ? p.entry : A.m ? A.m.mark : 0);
  /* TP AND SL WITHOUT A DRAG (6 Dec 2026, Zac: "how do u add/edit ur stop loss and tp without dragging?? :O"). A tap on a TP or SL tag, or on its + chip, opens a small glass
     menu beside it: three levels in the ruler's own words with the price each would be (TP 1.25× · 1.5× · 2×, SL −10% · −25% · −50%), ✎ for an exact price, and remove. The +
     chip's tap still sets the usual level first, so one tap is a TP and the menu is there to change it. A level the rules would refuse (an SL past the shark, a TP under where you
     hang) is greyed. On a real line a choice is one signature, as a drag is (realAim); at the desk it is the plan's, and goes out with the cast. A tap anywhere else puts it away */
  const TGI = { coin: '', net: '' };      /* (the labels' two drawn icons are the studio's and are not published here) */
  const AIMP = { el: null, kind: '' }, AIM_LV = { tp: [1.25, 1.5, 2], sl: [0.9, 0.75, 0.5] };
  const aimSet = (kind, price) => { const p = lineNow(); if (!p || !A.m) return false; const mark = markNow(p), coin = kind === 'tp' ? 'coin' : 'crab';
    if (p === A.ghost) { if (price != null) { const t = { ...p }; if (!LINE.aim(t, mark, coin, price)) return false; } A.want[kind] = price == null ? null : LINE.height(p, price); if (typeof TACKLE !== 'undefined' && TACKLE.open) TACKLE.paint(); return true; }
    if (p.real) { const t = { ...p }; if (!LINE.aim(t, mark, coin, price)) return false; realAim(p, kind, t[kind === 'tp' ? 'tp' : 'sl']); return true; }
    const ok = LINE.aim(p, mark, coin, price); if (ok) { keep(); if (typeof TACKLE !== 'undefined' && TACKLE.open) TACKLE.paint(); } return ok; };
  A.aimClose = () => { if (AIMP.el && !AIMP.el.hidden) { AIMP.el.hidden = true; AIMP.kind = ''; AIMP.from = null; } };
  /* TP AND SL AT THE DESK (7 Dec 2026, Zac, with the plan on a laptop, the two + chips on the ruler a hand's width from the desk: "feel like the TP and SL need to be integrated
     into the trading modal window"). The desk has a row of its own for them: each key says what is set, its price and what it does to your money (1.5× for a TP, −25% for a
     stop), or + when nothing is; a press opens the same three levels, ✎ and remove, hung over the key. The coin and the net still stand on the glass where they would trade */
  A.aimWords = () => { const p = lineNow(); if (!p || !A.m) return null; const h = (k) => (p === A.ghost ? A.want[k] : p[k] != null ? LINE.height(p, p[k]) : null), one = (k) => { const v = h(k); return v == null ? null : { px: LINE.markAt(p, v), word: k === 'tp' ? +v.toFixed(2) + '×' : '−' + Math.round((1 - v) * 100) + '%' }; }; return { tp: one('tp'), sl: one('sl'), icon: TGI }; };
  /* ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
     NOT PUBLISHED HERE (6 lines of the studio's file): the shark's answer to a poke.
     How it is modelled, posed, eased and drawn is the studio's own engine, which stays private.
     ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
  /* THE RULER SAYS PRICES ON THE PERPS SEA (7 Dec 2026, Zac: "shouldnt the left rail axis labels be the prices instead of the 1.1x etc on the perps mode?"). On a market's island the
     ruler is one line's: yours, or the one the desk is setting, or the one it would open now (its leverage, a long). So each rung is a price as truly as a multiple, the price at
     which that line would hang there (LINE.markAt), and a trader reads prices. The heights do not move; only the words change. On the trenches a rung is no single price (each
     holder's height is the price over their own average), so there it stays a multiple */
  let rlCache = null; A.rulerAt = (h) => { if (!onSea() || !A.m || !(A.m.mark > 0)) return null; let p = A.p && A.p.open ? A.p : A.ghost; if (!p) { const lev = typeof TACKLE !== 'undefined' && TACKLE.lev > 0 ? TACKLE.lev : 3; if (!rlCache || rlCache.s !== A.m.s || rlCache.lev !== lev || Math.abs(rlCache.entry - A.m.mark) > 1e-12) rlCache = LINE.cast(A.m, 'long', lev, 100, 0); p = rlCache; } const v = LINE.markAt(p, h); return v > 0 && isFinite(v) ? v : null; };
  A.aimToggle = (kind, from) => { if (AIMP.el && !AIMP.el.hidden && AIMP.kind === kind && AIMP.from === from) return A.aimClose(); A.aimOpen(kind, from); };
  A.aimOpen = (kind, from) => { const p = lineNow(), t = tags[kind]; if (!p || !A.m || !t || (!t.on && !from)) return; const mark = markNow(p), hNow = LINE.height(p, mark), deep = LINE.deep(p);
    let el = AIMP.el; if (!el) { el = AIMP.el = document.createElement('div'); el.id = 'aimp'; el.className = 'aimp glass'; el.setAttribute('role', 'dialog'); el.hidden = true; document.getElementById('app').appendChild(el);
      el.addEventListener('pointerdown', (e) => e.stopPropagation()); el.addEventListener('click', (e) => { const b = e.target.closest('[data-aimp]'); if (!b || b.disabled) return; const k = AIMP.kind, v = b.dataset.aimp, q = lineNow(); if (!q) return A.aimClose();
        if (v === 'type') { const f = el.querySelector('.aimpType'); f.hidden = false; const i = f.querySelector('input'); i.focus(); i.select(); return; }
        if (v === 'off') { aimSet(k, null); haptic('light'); return A.aimClose(); }
        if (v === 'go') { const i = el.querySelector('.aimpType input'), n = parseFloat(String(i.value).replace(/[^0-9.]/g, '')); if (n > 0 && aimSet(k, n)) { haptic('medium'); if (typeof VOICE !== 'undefined' && VOICE.tick) VOICE.tick(); return A.aimClose(); } el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); haptic('light'); return; }
        const h = +v; if (aimSet(k, LINE.markAt(q, h))) { haptic('medium'); if (typeof VOICE !== 'undefined' && VOICE.tick) VOICE.tick(); A.aimClose(); } });
      el.addEventListener('submit', (e) => { e.preventDefault(); const g = el.querySelector('[data-aimp=go]'); if (g) g.click(); });
      document.addEventListener('pointerdown', (e) => { if (AIMP.el && !AIMP.el.hidden && !(e.target.closest && (e.target.closest('#aimp') || e.target.closest('.tag.ang-tp') || e.target.closest('.tag.ang-sl') || e.target.closest('.tkAim')))) A.aimClose(); }, true); }      /* (capture, and it only puts the menu away: nothing is stopped) */
    const cur = kind === 'tp' ? (p === A.ghost ? A.want.tp : p.tp != null ? LINE.height(p, p.tp) : null) : (p === A.ghost ? A.want.sl : p.sl != null ? LINE.height(p, p.sl) : null);
    const ok = (h) => (kind === 'tp' ? h > hNow + OFFZ : h < hNow - OFFZ && h > deep + 0.03), word = (h) => (kind === 'tp' ? +h.toFixed(2) + '×' : '−' + Math.round((1 - h) * 100) + '%');      /* (the ruler's own rungs, exactly: 1.25×, not FMT.mult's 1.3×) */
    const lv = AIM_LV[kind].map((h) => `<button type="button" data-aimp="${h}"${ok(h) ? '' : ' disabled'} aria-pressed="${cur != null && Math.abs(cur - h) < 0.012}"><b>${word(h)}</b><small class="num">${FMT.px(LINE.markAt(p, h))}</small></button>`).join('');
    const now = cur != null ? LINE.markAt(p, cur) : LINE.markAt(p, defH(kind, p, hNow));
    el.innerHTML = `<div class="aimpHead ${kind}">${kind === 'tp' ? TGI.coin : TGI.net}<b>${T(kind === 'tp' ? 'aimpTP' : 'aimpSL')}</b>${cur != null ? `<button type="button" class="aimpOff" data-aimp="off">${T('aimpOff')}</button>` : ''}</div><div class="aimpRow">${lv}<button type="button" class="aimpPen" data-aimp="type" aria-label="${T('aimpType')}">${glyph('pencil', 18, 2)}</button></div><form class="aimpType" hidden><span>$</span><input inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${(+now).toPrecision(6).replace(/\.?0+$/, '')}" aria-label="${T('aimpType')}"><button type="button" data-aimp="go">${T('aimpSet')}</button></form>`;
    AIMP.kind = kind; AIMP.from = from || null; el.hidden = false; const r = (from || t.el).getBoundingClientRect(), w = el.offsetWidth, hh = el.offsetHeight, W = innerWidth, top = (KANTOKU.W >= 900 ? 118 : 60), floor = from ? r.top - 10 : A.deskTop > 0 ? A.deskTop - 8 : innerHeight - 120;
    let x = r.right + 10, y = r.top + r.height / 2 - hh / 2; if (from) { x = clamp(r.left + r.width / 2 - w / 2, 8, W - w - 8); y = r.top - 10 - hh; } else if (x + w > W - 8) { x = clamp(r.left + r.width / 2 - w / 2, 8, W - w - 8); y = r.bottom + 10 + hh > floor ? r.top - 10 - hh : r.bottom + 10; } y = clamp(y, top, Math.max(top, floor - hh));      /* (from the desk's key: over the key, so the thumb that pressed it is under its levels) */
    el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px'; haptic('light'); };
  const armTag = (t, kind) => { const el = t.el; el.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('pointerdown', (e) => { const p = lineNow(); if (e.button > 0 || A.grab || !p || !A.m) return; e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) {}
      const hNow = LINE.height(p, markNow(p)), cur = kind === 'tp' ? p.tp : p.sl, h = cur != null ? LINE.height(p, cur) : defH(kind, p, hNow); A.grab = { kind, id: e.pointerId, y0: e.clientY, yS: yAt(h), h, was: cur != null, moved: false }; el.classList.add('held'); haptic('light'); });
    el.addEventListener('pointermove', (e) => { const g = A.grab, p = lineNow(); if (!g || g.id !== e.pointerId || !p) return; if (Math.abs(e.clientY - g.y0) > 4) g.moved = true; if (!g.moved) return;
      const hNow = LINE.height(p, markNow(p)), y = g.yS + e.clientY - g.y0, isOff = Math.abs(y - yAt(hNow)) < OFFPX; g.h = limH(kind, p, hNow, hAt(y)); if (isOff !== !!g.off) { g.off = isOff; haptic('tick'); } });      /* ("off" is a finger's reach of the float on the glass, 16 px either way: a share of the height would be a hair at one zoom and half the ruler at another) */
    const end = (e, ok) => { const g = A.grab, p = lineNow(); if (!g || g.id !== e.pointerId) return; A.grab = null; el.classList.remove('held'); if (!ok || !p || !A.m) return; if (!g.moved && g.was) return A.aimOpen(kind);      /* (a tap on one that is set: its menu. TP AND SL WITHOUT A DRAG, above) */ if (!g.moved) setTimeout(() => A.aimOpen(kind), 0);      /* (a tap on a + chip sets the usual level, below, and opens the menu to change it) */
      const mark = markNow(p), offNow = g.moved && !!g.off, coin = kind === 'tp' ? 'coin' : 'crab';
      if (p === A.ghost) { A.want[kind] = offNow ? null : g.h; if (typeof TACKLE !== 'undefined' && TACKLE.open) TACKLE.paint(); }
      else if (p.real) { const t = { ...p }; if (LINE.aim(t, mark, coin, offNow ? null : LINE.markAt(p, g.h))) realAim(p, kind, t[kind === 'tp' ? 'tp' : 'sl']); }      /* (TP AND SL ON A REAL LINE, above: the same check as a play line's, then a signature) */
      else { LINE.aim(p, mark, coin, offNow ? null : LINE.markAt(p, g.h)); keep(); }
      haptic(offNow ? 'light' : 'medium'); if (typeof VOICE !== 'undefined' && VOICE.tick) VOICE.tick(); };
    el.addEventListener('pointerup', (e) => end(e, true)); el.addEventListener('pointercancel', (e) => end(e, false)); };
  // for a still on the sample sea: put the made-up mark at a move from the entry, read it, and let the picture arrive at once
  /* (the staged mark glides there over 2.4 s, as a real market walks and as the film staged it; the rules judge each reading on the way, so the line ends where a real one would.
     It jumped in one step before, which no market does, and the ending began with you still easing down. ms = 0 is that jump. The sample sea only: the live sea refuses a staged mark) */
  A.stage = (move, ms = 2400) => { const p = A.p, at = hb(); if (!p || !at || !at.lineStage || !A.m) return Promise.resolve(false); const to = p.entry * (1 + move);
    if (!(ms > 0)) return at.lineStage(A.sym, to) ? read().then(() => { A.snap(); return true; }) : Promise.resolve(false);
    const from = A.m.mark, t0 = performance.now(); return new Promise((done) => { const step = () => { if (!A.p || !A.p.open) return done(true); const k = Math.min(1, (performance.now() - t0) / ms), mk = from + (to - from) * k * k * (3 - 2 * k);
      if (!at.lineStage(A.sym, mk)) return done(false); if (A.m) A.m.mark = mk; if (A.marks[A.sym]) A.marks[A.sym].mark = mk; if (k < 1) requestAnimationFrame(step); else read().then(() => done(true), () => done(true)); }; requestAnimationFrame(step); }); };
  A.snap = () => { if (A.m) A.shown = A.m.mark; A.snapNow = true; };

  /* ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
     NOT PUBLISHED HERE: lines 396 to 621 of the studio's file. The rod, the struck coin (TP, its handful and the change), the crab, the shark
     (LIQ), the cloud in the water, the trail's look and the line's icons are modelled and shaded by the studio's own engine (its kit of shapes, its
     clay, felt, gloss and metal materials, the shark's lofted body and hinged jaw). That engine is the studio's IP and stays private; where they stand,
     and when, is below.
     ───────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
  // ── the float and its leader: your own balloon, and a string down to the catch (the balloon's own string, drawn as every balloon's is) ──
  let grp = null, rod = null, coin = null, crab = null, sharks = null, fb = null, mFloat = null, mFloatLo = null, mLine = null, mRib = null, ribPos = null;
  const tags = {}, hl = {}, pj = {}, v3 = new THREE.Vector3(), v3b = new THREE.Vector3();
  const tagOf = (cls) => { const el = document.createElement('div'); el.className = 'tag ang ' + cls; document.getElementById('tags').appendChild(el); return { el, txt: '', w: 0, h: 0, on: false, wet: false, dn: false }; };
  const say = (t, html) => { if (t.txt !== html) { t.txt = html; t.el.innerHTML = html; t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; } };
  /* A TAG KEEPS OFF THE CAPTION'S LETTERING WHILE THE LENS MOVES (8 Dec 2026, with THE PLATE KEEPS OFF THE CAPTION, 40-shell.js: in the film's own frames the + SL chip lay
     on the market's price and the shark's tag on its name as the lens drew back from a cast). Sampled sixteen times a second (.context/judge/take-overlap.mjs): the cast's
     lens is a shot, 5 s long, and through it a tag's level passes behind the caption. A tag or chip that would cover the caption's lettering (its foot more than 4 px under
     the caption's top, where the first line's letters begin) while a shot has the lens is not drawn for those frames, as one behind a phone's desk is not. Never at rest: there a small 3x line's shark waits so
     low that his tag stands 3 px over the caption's first line, touching nothing, and a rule that hid it took the liquidation price off the glass (test/real.mjs caught
     that the same hour). ?tagcap=0 is the tag that lay on it */
  const TAGCAP = String(flagVal('tagcap', '')) !== '0', capHit = (t, x, y) => { const cb = TAGCAP && typeof SHELL !== 'undefined' && SHELL.craning ? SHELL.capBox : null; return !!cb && cb.t > 0 && y + t.h > cb.t + 4 && x < (cb.w || cb.r) + (KANTOKU.W - KANTOKU.chromeW) / 2 + 6; };
  const put = (t, x, y, on) => { if (on && A.deskTop > 0 && y + t.h > A.deskTop - 4) on = false; if (on && capHit(t, x, y)) on = false;      /* (a tag that would stand behind a phone's desk is not drawn: the desk is glass, and a chip showed through it) */ if (on) t.el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;      /* (lim, in the frame: on a phone the ruler's own lettering has the left edge) */ if (on !== t.on) { t.on = on; t.el.classList.toggle('on', on); } };
  /* A LEVEL READS AS A LEVEL (4 Dec 2026, the review of the first pictures: the three tags stood near their things and not on their levels, so a price could not be read off the
     ruler). TP, SL and LIQ each have a dashed rule at their exact height, in two pieces that stop either side of the thing that waits there; the tag sits on the rule, and the
     coin, the crab and the shark's nose are on it too. The three tags share one left edge, so the column reads down like a list */
  const hlOf = (cls) => { const el = document.createElement('i'); el.className = 'anghl ' + cls; el.setAttribute('aria-hidden', 'true'); document.getElementById('tags').appendChild(el); return { el, on: false, k: '' }; };
  const rule = (h, x0, x1, y, on) => { on = !!on && x1 - x0 > 3; if (on) { const k = x0.toFixed(1) + '|' + x1.toFixed(1) + '|' + y.toFixed(1); if (k !== h.k) { h.k = k; h.el.style.translate = `${x0.toFixed(1)}px ${(y - 0.75).toFixed(1)}px`; h.el.style.width = (x1 - x0).toFixed(1) + 'px'; } } if (on !== h.on) { h.on = on; h.el.classList.toggle('on', on); } };
  /* ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
     NOT PUBLISHED HERE (117 lines of the studio's file): the line drawn as a ribbon, the minnows and the gold flecks of funding (out of your balloon when your side pays, into it when it is paid: m.fund against p.side), the safety net and its rope, and the assembly of the scene.
     How it is modelled, posed, eased and drawn is the studio's own engine, which stays private.
     ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
  // ── boot, once for each sea the page is on: the lines saved on a sea of this kind are hung again; else the flag may cast one (?perps=SOL-long-10-100: market, side, leverage, bait) ──
  /* SETTLED (6 Dec 2026, Zac, reloading with a trade open: "the camera went to the dock first then shifted left and the gm bubble popped out of the middle of the ocean"). The
     landing (40-shell.js, the crane) began before the line saved on this device was found: it framed you on the planks, then you were hung at your line out over the water,
     the lens followed a moment later and the gm went after you into the open sea. The crane waits for this: the market's mark read, and a line out found and hung */
  A.settled = () => booted && !!A.m && !(YOU && A.p && A.p.open && !(typeof VERBS !== 'undefined' && VERBS.line && HERO.state === 'aloft'));
  let booted = false, bootedFor = null; const boot = async () => { booted = true; const sv = STORE.s.line, spec = RAW && RAW !== 'true' ? RAW.split('-') : [], saved = sv && sv.kind === hb().kind ? sv.ps || (sv.p ? [sv.p] : []) : [];
    for (const p of saved) if (p && p.open && p.s) A.lines[p.s] = p;
    const sp = String(spec[0] || '').toUpperCase(), first = onSea() ? here() || 'SOL' : sp || (saved[0] && saved[0].s) || 'SOL'; await A.open(first);
    if (spec.length >= 4 && A.m && !A.p && sp === A.sym) { const r = await A.cast(spec[1], +spec[2], +spec[3]); if (r.ok) { const p = r.p; LINE.aim(p, A.m.mark, 'coin', LINE.markAt(p, 1.5)); LINE.aim(p, A.m.mark, 'crab', LINE.markAt(p, Math.max(0.74, LINE.deep(p) + 0.12))); keep(); }
      /* (for a film of an ending, on the sample sea only, where the mark is made up and says so: ?stage=-10 moves it ten percent under the entry six seconds after the flag's cast, and the rules do the rest. In percent: a dot ends a flag's value) */
      { const mv = flagIn('stage') ? (+flagVal('stage', 0) || 0) / 100 : 0; if (r.ok && mv && hb().lineStage) setTimeout(() => { if (A.p && A.p.open) A.stage(mv); }, 6000); } } };

  /* THE FISHING FRAME. On a phone the water stands on the upper golden line, the shark above the caption and the coin under the top row. On the perps sea that is the frame
     at rest too, line or no line: the dock is for fishing there, and the water is where the fish and the shark are. A WIDE WINDOW HAS ITS OWN (the first pictures: it kept the
     island's frame, which put the column under the caption at the lower left and the shark off the glass at 5×): the water a little above the middle, the shark above the dock
     of tabs, and the lens set across so the column stands clear of the caption's corner, to its right */
  const WATER = 0.382, TOPF = 0.15, BOTF = 0.645, WATER_W = 0.4, TOPF_W = 0.14, BOTF_W = 0.78;
  const pjD = {}; A.frame = (forEnd) => { if (!A.built || !A.on) return null; if (A.act && A.act.frame && !(A.p && A.p.open)) return A.act.close && A.act.t < (A.act.ts || 0) ? A.act.close : A.act.frame;      /* (THE ENDINGS: the lens stays where it was until the scene is over) */
    const p = A.p && A.p.open ? A.p : A.ghost, m = A.m, lineOut = !!(p && m), wide = KANTOKU.W >= 560; if (!lineOut && !onSea()) return null;
    const h = lineOut ? LINE.height(p, p === A.ghost ? p.entry : A.shown || m.mark) : 1, deep = lineOut ? (p === A.ghost && YOU && !DESK_CLOSE ? Math.min(LINE.deep(p), 0.06) : LINE.deep(A.addGhost > 0 && p === A.p ? { ...p, bait: p.bait + A.addGhost } : p)) : 0.55,      /* (THE PLAN holds its frame while you pump: framed for the deepest shark, so at higher leverage you watch him rise, where a frame fitted to him kept him on the floor) */      /* (at rest there is no shark: the frame keeps to the island, its dock and the market's fish, so your animal with the rod is big enough to see) */ tpU = lineOut && p.tp != null ? skyHeight(LINE.height(p, p.tp)) : skyHeight(1.25);
    /* (the free glass: from under the top bar, and on a wide window the row of markets, down to the caption on a phone, or the desk where it stands. The water stands on the
       golden line of that band, not of the whole glass: the shark waits near the floor whatever the leverage, because a liquidation leaves only the maintenance margin, so the
       sea needs the room and the sky does not) */
    const B = A.band || [0.085, wide ? 0.8 : 0.68], bt = B[0], bb = A.deskTop > 0 ? Math.min(B[1], (A.deskTop - 30) / KANTOKU.H) : B[1];
    const flagTop = !lineOut && !wide && WORLD.cur && WORLD.cur.sock ? (WORLD.cur.sock.position.y + 1.0) / DECK - 0.06 : 0;      /* (at rest the market's flag is whole, its finial under the top row: it is the market's name. 6 Dec 2026) */
    const top = Math.max(0.3, skyHeight(Math.max(h, 1e-9)) + 0.06, tpU, flagTop) + (flagTop ? 0.02 : 0.08), bot = Math.min(-0.35, skyHeight(Math.max(deep, 1e-9)) - 0.12), wtr = bt + (bb - bt) / (flagTop ? PHI : PHI * PHI);      /* (AT REST THE HORIZON IS ON THE LOWER GOLDEN LINE, the trenches' own grammar: the sky and your island are the subject. A line out lifts it to the upper golden line and opens the shark's water under you) */
    const botF = bb - 0.02, TOPF = bt + 0.035, TOPF_W = TOPF;      /* (a phone's desk stands in the caption's place and a little higher: the shark is framed above it. So it is on any window under 900 px, where the desk is the phone's) */
    /* (from 900 px the desk is a plate in the right corner: whatever stands at the line's place, the shark's reach right of it (never more than a fifth of the glass's height) stops a step short of the plate's rim) */
    const clear = A.deskLeft > 0 ? A.deskLeft - 16 - 0.19 * KANTOKU.H - 21 : Infinity;
    const span = Math.max(top / (wtr - (wide ? TOPF_W : TOPF)), -bot / (botF - wtr), 1.8, (KANTOKU.W / Math.max(KANTOKU.H, 1) > 1.15 ? 0.55 : 1.5) / (LINE_LO - LINE_HI) + 1e-4), lo = -(LINE_LO - wtr) * span;      /* (never tighter than the lens will go, 20-sky.js K.frame: a phone's least is 1.5 of height, and a frame that asked for less was widened upward by the lens, which put the water 57 px under its golden line at rest and you 10 px off yours. 6 Dec 2026, measured) */      /* (THE LINE'S FRAME IS TIGHT, 5 Dec 2026, Zac: "the camera should zoom in more on the perps mode so it fits perfectly phi golden ratio": the water on the golden line, the TP's chip (offered at 1.25×, a closer first target) just under the top bar, the shark just over the caption, and nothing else: the margin over the chip was 0.2 of a deck and the least span 2.6, so a 3× line filled half the glass) */
    if (YOU) { const rest = !lineOut && !wide, YX = rest ? PIER.stand.x : PIER.line.x,      /* (AT REST ON A PHONE, 6 Dec 2026: with no line out you stand on the planks, and the frame is yours: you on the right golden vertical, where you will hang when a line is out, so casting slides the world under you and never moves you on the glass; the open water and its fish in the golden major. It framed the empty water of the seat, and you stood cut in half at the right edge, behind the row of markets) */ cz = KANTOKU.cam.position.z, pz = (cz - RULER_Z) / Math.max(1, cz - (rest ? PIER.stand.z : PIER.float.z)), ppuH = (KANTOKU.H / (span * DECK)) * pz, dockPx = (PIER.end.x - YX) * ppuH * ((cz - PIER.line.z) / Math.max(1, cz - PIER.end.z)),      /* (the dock's end from your seat on the frame's own glass: it stands farther from the lens than you. Worked out from the frame, never from where the lens is now: read from the live lens, the frame's own place moved while the lens moved to it, and the landing slid you off the glass. 6 Dec 2026) */
        at = wide ? Math.max(240, Math.min(0.42 * KANTOKU.W, clear)) : rest ? KANTOKU.W / PHI : SEAT_OLD ? 0.56 * KANTOKU.W : clamp(KANTOKU.W - (forEnd ? 34 : p === A.ghost && !DESK_CLOSE ? 78 : 6) - dockPx, 0.36 * KANTOKU.W, KANTOKU.W / PHI);      /* (THE PLAN: you at the pump stand on the glass, left of the row of markets) */      /* (ON THE GOLDEN VERTICAL, 6 Dec 2026, Zac: "we need the PERFECT phi golden zoom ratios and positioning": on a phone you hang on the right golden vertical, W/φ, so your trail flows into the golden major behind you, and the dock's end may touch the edge; an ending's frame brings it a thumb inside, so the landing is on the glass: CLEAR OF THE FLAG, above) */
      return [lo, lo + (LINE_LO - LINE_HI) * span, YX - (at - (KANTOKU.W / 2 - (wide ? 0 : (KANTOKU.offX || 0) + (KANTOKU.side || 0)))) / ppuH]; }      /* (less the lens's own shift on a phone, which sets the column a hair left of centre: it put you 15 px short of the golden vertical) */      /* (THE LINE IS YOU: the lens is set across so that you hang a little right of the middle of a phone, the tags and the things they name between you and the ruler) */
    if (!wide) return [lo, lo + (LINE_LO - LINE_HI) * span, REST_X];
    /* (across: the column at 29% of the window and never nearer the left edge than 400 px, where the caption's corner ends) */
    const ppu = KANTOKU.H / (span * DECK), colAt = Math.max(240, Math.min(Math.max(400, 0.29 * KANTOKU.W), clear));      /* (and with the desk open, where it stood at rest unless the shark would reach the desk: then nearer the left edge, never nearer than its tags need) */ return [lo, lo + (LINE_LO - LINE_HI) * span, COL.x - (colAt - KANTOKU.W / 2) / ppu]; };
  A.waterY = () => KANTOKU.fracOf(0) * KANTOKU.H;
  /* MANAGING A LINE (5 Dec 2026, Zac and a friend of his: "once ur trade is open how do u maintain it? bc u can add/sell PART you dont have to close 100% … and add to prevent
     liquidation?"). A share closed hands back that share of what the line is worth, and leaves your multiple and the shark where they were (every part of it shrinks alike).
     Collateral added stands behind the same size: the leverage comes down, your balloon lets air out, you rise toward the line and the shark sinks. The desk previews the
     shark at his new depth as you choose (A.addGhost). Play money: a real line is closed whole with CLOSE */
  A.addGhost = 0; A.addPreview = (a) => { A.addGhost = a > 0 ? a : 0; };
  A.part = async (frac) => { const p = A.p, m = A.m; if (!p || !p.open || p.real || !m || !(m.mark > 0)) return { ok: false, why: 'mark' }; const f = clamp(+frac || 0, 0, 1);
    if (f >= 0.999) { const r = await A.close('reeled'); return { ok: !!r, back: r ? r.back : 0, whole: true }; }
    const res = LINE.reel({ ...p, size: p.size * f, bait: p.bait * f, fee: p.fee * f, fed: p.fed * f }, m.mark, 'part', Date.now()); for (const k of ['size', 'bait', 'fee', 'fed']) p[k] *= 1 - f;
    keep(); await purse(res.back); A.pulse = 1; try { const v = HERO.balloonAt ? HERO.balloonAt(v3) : null; if (v) { const l = grp ? grp.worldToLocal(v.clone()) : null; if (!(l && fly3(l.x, l.y, l.z))) { const q = KANTOKU.project(v.x, v.y, v.z, {}); if (!q.behind) flyCoin(q.x, q.y); } } } catch (x) {} return { ok: true, back: res.back }; };
  A.addBait = async (amt) => { const p = A.p, m = A.m; if (!p || !p.open || p.real || !m) return { ok: false, why: 'mark' }; const a = Math.floor((+amt || 0) * 100) / 100, acct = await hb().account(); if (!(a >= 1) || !acct || a > acct.cash + 0.005) return { ok: false, why: 'cash' };
    await purse(-a); p.bait += a; p.lev = Math.max(1, Math.round((p.size * p.entry / p.bait) * 10) / 10); keep(); A.addGhost = 0; A.pulse = 1; if (YOU && VERBS.line && A.airOf) HERO.radT = A.airOf(p.lev); return { ok: true, liq: LINE.shark(p) }; };
  /* (the band of glass the line's frame may use, as fractions of the height: under the top row and the wide window's row of markets, down to the phone's caption) */
  const bandNow = () => { const K = KANTOKU, wide = K.W >= 560, tp = document.getElementById('top'), co = document.getElementById('coins'), tr = tp ? tp.getBoundingClientRect() : null, cr = co && getComputedStyle(co).display !== 'none' ? co.getBoundingClientRect() : null;
    const t = Math.max(tr ? tr.bottom : 0, cr && cr.height > 0 ? cr.bottom : 0) / Math.max(1, K.H), c = !wide && typeof SHELL !== 'undefined' && SHELL.capBox && SHELL.capBox.t > 0 ? SHELL.capBox.t / K.H : wide ? 0.8 : 0.68; return [clamp(t, 0.04, 0.3), clamp(c, 0.5, 0.95)]; };
  /* THE PRICE IS ALWAYS ON THE GLASS (5 Dec 2026, Zac: "the sol price only shows when u click long or short, it should always be showing!?"): the mark and the day's move under
     the market's own mark on the rail, on a market's island, live, written as the ruler's marks are (white in the night's stroke, the move with its arrow and colour) */
  let pxH = ''; A.paintPx = () => { const rp = document.getElementById('rPx'); if (!rp) return; const f = WORLD.cur && WORLD.cur.facts, pf = f && f.perp, m = A.m && pf && A.m.s === pf.s ? A.m : null;
    if (!pf || !onSea()) { if (pxH) { pxH = ''; rp.innerHTML = ''; } return; } const mark = m ? m.mark : pf.mark, was = (m && m.was) || pf.was, d = was > 0 && mark > 0 ? mark / was - 1 : pf.day || 0, up = d >= 0;
    const h = mark > 0 ? `<b class="num">${FMT.px(mark)}</b><small class="num ${up ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${FMT.pct(Math.abs(d))}</small>` : ''; if (h !== pxH) { pxH = h; rp.innerHTML = h; } };
  A.where = { COL, SHARK_Z, NEAR_Z, RULER_Z }; A.see = { knotY: 0, coinY: 0, crabY: 0, sharkX: 0, sharkY: 0 };      /* (where each part was set this frame, for test/line-dock.js: every one must stand on its rung) */

  /* ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
     NOT PUBLISHED HERE (234 lines of the studio's file): the per-frame picture (A.update). Each frame it reads the line's figures from the rules (src/17-line.js) and sets the scene from them: your height from LINE.height (what CLOSE would hand back over what went in), the water line at break-even, the shark at LINE.shark (the liquidation price) with his mood from LINE.away, the gold coin at your take profit and the net at your stop, the ruler's rungs as prices, every tag's words and its place on the glass, and which ending plays when the rules say the line is over.
     How it is modelled, posed, eased and drawn is the studio's own engine, which stays private.
     ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
  return A;
})();
