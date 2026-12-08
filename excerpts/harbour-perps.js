// hodlisland · the harbour's perps doors: an excerpt of src/14-harbour.js (the page's one data door) on 5 Dec 2026, lines 440 to 459.
// Every reading of Phoenix the page makes goes through these, and through nothing else.
    /* THE LINE'S READINGS (4 Dec 2026; the dock's fishing, 49-angler.js, on trial behind ?perps). A perpetual market's mark, its venue's own limits and its bars, asked of the
       office (do=perps, do=perpbars: Phoenix, read-only) on either sea, as the big fish's prices are. Where no office answers (the harness's page), and only on the sample sea,
       the market is made up: a slow walk in real minutes from a named stream, in the venue's real shape, and it says so (sample: true). A made-up mark can be staged for a
       still (sea.lineStage), as the first flight stages a trade; a real one never. On the living sea an office that does not answer is no reading at all (down: true) */
    const LINE0 = { SOL: [67.4, 25], BTC: [51200, 40], ETH: [1550, 25], HYPE: [62.7, 10], BNB: [507, 10] }, lineSeed = {}, lineStaged = {};
    let lineOffice = typeof fetch === 'function' && typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
    const lineMade = (s) => { const d = LINE0[s]; if (!d) return null; let k = lineSeed[s]; if (!k) { const r = SEED.stream('line', s); k = lineSeed[s] = [r() * TAU, r() * TAU, r() * TAU]; }
      const t = nowMin(), mark = lineStaged[s] || d[0] * (1 + 0.006 * Math.sin(t / 3.1 + k[0]) + 0.003 * Math.sin(t / 0.9 + k[1]) + 0.0012 * Math.sin(t / 0.23 + k[2]));      /* (real minutes, not the tape's: the sample tape runs many of its minutes a second, and a market that swings two percent in four seconds cuts every line cast on it) */
      return { s, name: s, kind: 'crypto', open: true, lev: d[1], keep: 0.5, fee: 0.00035, every: 3600, mark, index: mark, was: d[0], fund: 0.0012, sample: true }; };
    sea.perps = (syms) => { const want = (syms && syms.length ? syms : ['SOL']).map((s) => String(s).replace(/[^A-Za-z0-9]/g, '').slice(0, 12)).filter(Boolean), made = () => ({ at: Date.now(), venue: 'sample', sample: true, fish: want.map(lineMade).filter(Boolean) });
      if (!lineOffice) return later(live ? { at: Date.now(), venue: 'phoenix', fish: [], down: true } : made());
      return office('do=perps&syms=' + want.join(',')).then((j) => (j && Array.isArray(j.fish) ? j : { at: Date.now(), venue: 'phoenix', fish: [], down: true }), () => { if (live) return { at: Date.now(), venue: 'phoenix', fish: [], down: true }; lineOffice = false; return made(); }); };
    sea.perpbars = (sym, tf) => { const s = String(sym || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12), none = (why) => ({ s, tf, rows: [], [why]: true });
      if (!lineOffice || !s) return later(none(live ? 'down' : 'sample')); return office('do=perpbars&sym=' + s + '&tf=' + encodeURIComponent(tf || '5m')).then((j) => (j && Array.isArray(j.rows) ? j : none('down')), () => none('down')); };
    /* THE TRADE OFFICE'S DOOR (api/line.mjs: real orders on Phoenix, built there and signed in the player's own wallet; 49-phx.js is the page's half). Every answer is the
       office's own, with its HTTP code beside it: a refusal says why in figures, and it is an answer too. Nothing is kept, and nothing here signs or sends */
    sea.line = (qs, post) => { if (!lineOffice) return later({ code: 0, j: { error: 'no office' } });
      return fetch('/api/line?' + qs, post ? { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(post), cache: 'no-store' } : { headers: { accept: 'application/json' }, cache: 'no-store' })
        .then((r) => r.json().then((j) => ({ code: r.status, j }), () => ({ code: r.status, j: { error: 'the office did not answer' } })), () => ({ code: 0, j: { error: 'the office did not answer' } })); };
    sea.lineStage = (sym, mark) => { if (live) return false; lineOffice = false; if (mark > 0) lineStaged[sym] = mark; else delete lineStaged[sym]; return true; };
