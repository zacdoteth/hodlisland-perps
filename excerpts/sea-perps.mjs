// hodlisland · the office's perps doors: an excerpt of api/sea.mjs on 5 Dec 2026, lines 529 to 539. Read-only, no key, no wallet.
    /* THE LINE (4 Dec 2026, the Solana perps hackathon): Phoenix's perpetual markets, read-only (_phoenix.mjs: no key, no wallet, no order). A mark moves by the second, so an
       answer is kept two seconds here and at the edge: ten visitors, one call to the venue. perpcast is our own sum of where a position would be liquidated, and its answer says
       it is an estimate; a real order shows the figure Phoenix's own builder returns */
    if (what === 'perps') { const syms = String(q.get('syms') || 'BTC,ETH,SOL,HYPE,BNB').split(',').slice(0, 12).map(PHX.clean).filter(Boolean); if (!syms.length) return send(400, { error: 'a market is letters and digits' });
      return send(200, await remember('phx:perps:' + syms.join(','), 2, () => PHX.perps(syms)), 2); }
    if (what === 'perpcast') { const sym = PHX.clean(q.get('sym')), side = q.get('side') === 'short' ? 'short' : 'long', lev = Number(q.get('lev')), bait = Number(q.get('bait'));
      if (!sym || !(lev >= 1 && lev <= 100) || !(bait > 0 && bait <= 1e7)) return send(400, { error: 'a market, a side, leverage from 1 and a bait in dollars' });
      const m = (await remember('phx:perps:' + sym, 2, () => PHX.perps([sym]))).fish[0]; if (!m || !(m.mark > 0)) return send(404, { error: 'Phoenix does not list that market, or it has no price yet' });
      return send(200, PHX.cast(m, side, lev, bait), 2); }
    if (what === 'perpbars') { const sym = PHX.clean(q.get('sym')), tf = String(q.get('tf') || '5m'), b = sym ? await remember('phx:bars:' + tf + ':' + sym, 20, () => PHX.bars(sym, tf)) : null;
      if (!b) return send(400, { error: 'a market Phoenix lists, and a bar length it has' }); return send(200, b, 20); }
