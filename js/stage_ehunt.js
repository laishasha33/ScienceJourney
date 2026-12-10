// 字母尋寶 eHunt — Letter Hunt (10 Dec night; the user asked for 2 more English games that everyone, especially primary
// students, finds simple and fun). A picture and blanks sit at the top (🐱 _ _ _). Letter tiles lie on a grid; walk
// with the D-pad and step on the letters IN ORDER to spell the word (c → a → t). A wrong letter (or one that is not
// next yet) bumps you back: no points lost, the combo stops. Each right letter +3; the whole word +10 and a quick
// bonus up to +5 (then combo / FEVER).
// Words from SJ.KID_WORDS (js/content_kids.js) through a question bag (no word twice in a round):
// level 1 = 3 letters (3 extra letters on the grid) · 2 = 4 letters (4 extra) · 3 = 5–7 letters (5 extra).
// The extra letters are never in the word, so there is only one way to spell it. Levels go up with words spelt.
// WIDE: the grid fills the play area (SJ.stageVW, 800–1600).
(function (SJ) {
  var ROWS = 5, EXTRA = [3, 4, 5], BUMP = 0.35, NEXT = 0.7, ABC = 'abcdefghijklmnopqrstuvwxyz';
  var WORDS = function () { return SJ.KID_WORDS.filter(function (w) { return w.w.length <= 7; }); };

  SJ.makeHunt = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x4a17), bag = new SJ.Bag('eHunt', WORDS(), r), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2;
    var COLS = VWS >= 1200 ? 9 : 7, CS = Math.min(124, (VWS - 100) / COLS, (880 - 250) / ROWS);
    var GX = CX - COLS * CS / 2, GY = 250 + ((880 - 250) - ROWS * CS) / 2;
    var st = { elapsed: 0, duration: duration || 50, players: P, vw: VWS, COLS: COLS, ROWS: ROWS };
    st.done = function () { return false; };
    st.level = function (i) { var k = P[i || 0].words; return k < 3 ? 1 : (k < 6 ? 2 : 3); };
    for (var i = 0; i < n; i++) P.push({ score: 0, streak: 0, wrongRow: 0, pop: new SJ.Popups(), words: 0, w: null, got: 0, tiles: [],
                                         c: 0, r: 2, bump: 0, bumpTile: null, wait: 0.4, qT: 0, rep: new SJ.Repeat(0.22, 0.13), repY: new SJ.Repeat(0.22, 0.13), done: null });
    function cellX(c) { return GX + (c + 0.5) * CS; }
    function cellY(rw) { return GY + (rw + 0.5) * CS; }

    // shortest walk from (c, r) to a tile with letter ch, stepping only on empty cells (and that tile); null if walled in
    SJ.huntPath = function (tiles, c0, r0, ch, cols, rows) {
      var key = function (c, rw) { return c + ',' + rw; }, block = {}, seen = {}, q = [[c0, r0, []]];
      tiles.forEach(function (t) { if (!t.gone) block[key(t.c, t.r)] = t; });
      seen[key(c0, r0)] = true;
      while (q.length) {
        var cur = q.shift();
        var D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (var d = 0; d < 4; d++) {
          var nc = cur[0] + D[d][0], nr = cur[1] + D[d][1], k = key(nc, nr);
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || seen[k]) continue;
          seen[k] = true;
          var path = cur[2].concat([[nc, nr]]), t = block[k];
          if (t) { if (t.ch === ch) return { path: path, tile: t }; continue; }
          q.push([nc, nr, path]);
        }
      }
      return null;
    };
    // can the word be spelt in order from (c, r)? (taking the nearest right letter each time)
    function spellable(tiles, c, rw, word) {
      var copy = tiles.map(function (t) { return { c: t.c, r: t.r, ch: t.ch, gone: false }; });
      for (var k = 0; k < word.length; k++) {
        var hit = SJ.huntPath(copy, c, rw, word[k], COLS, ROWS);
        if (!hit) return false;
        hit.tile.gone = true; c = hit.tile.c; rw = hit.tile.r;
      }
      return true;
    }
    function newWord(p) {
      var lv = st.level(), w = bag.next(lv), letters = w.w.split(''), tiles;
      for (var tries = 0; tries < 60; tries++) {                    // never a letter walled in by the others
        var free = [];
        for (var c = 0; c < COLS; c++) for (var rw = 0; rw < ROWS; rw++) if (Math.abs(c - p.c) + Math.abs(rw - p.r) > 1) free.push([c, rw]);
        for (var a = free.length - 1; a > 0; a--) { var b = Math.floor(r() * (a + 1)), t = free[a]; free[a] = free[b]; free[b] = t; }
        var extra = ABC.split('').filter(function (ch) { return letters.indexOf(ch) < 0; });
        tiles = [];
        letters.forEach(function (ch) { var f = free.pop(); tiles.push({ c: f[0], r: f[1], ch: ch, word: true, gone: false }); });
        for (var k = 0; k < EXTRA[lv - 1]; k++) {
          var e = extra.splice(Math.floor(r() * extra.length), 1)[0], g = free.pop();
          tiles.push({ c: g[0], r: g[1], ch: e, word: false, gone: false });
        }
        if (spellable(tiles, p.c, p.r, w.w)) break;
      }
      p.w = w; p.got = 0; p.tiles = tiles; p.qT = 0; p.done = null;
    }
    // never stuck: if the next letter cannot be reached (e.g. the student took the other "a" of banana and is now
    // walled in), lay the letters that are left out again, away from the student
    st.unstick = function (i) {
      var p = P[i || 0], rest = p.w.w.slice(p.got), left = p.tiles.filter(function (t) { return !t.gone; });
      if (!rest || SJ.huntPath(p.tiles, p.c, p.r, rest[0], COLS, ROWS)) return false;
      for (var tries = 0; tries < 80; tries++) {
        var free = [];
        for (var c = 0; c < COLS; c++) for (var rw = 0; rw < ROWS; rw++) if (Math.abs(c - p.c) + Math.abs(rw - p.r) > 1) free.push([c, rw]);
        for (var a = free.length - 1; a > 0; a--) { var b = Math.floor(r() * (a + 1)), t = free[a]; free[a] = free[b]; free[b] = t; }
        left.forEach(function (t) { var f = free.pop(); t.c = f[0]; t.r = f[1]; });
        if (spellable(left, p.c, p.r, rest)) break;
      }
      return true;
    };
    st.wordOf = function (i) { return P[i || 0].w; };
    st.tilesOf = function (i) { return P[i || 0].tiles; };

    function step(p, dc, dr) {
      var nc = p.c + dc, nr = p.r + dr;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) return;
      var tile = p.tiles.filter(function (t) { return !t.gone && t.c === nc && t.r === nr; })[0];
      if (!tile) { p.c = nc; p.r = nr; SJ.sfx('move'); return; }
      if (tile.ch === p.w.w[p.got]) {                             // the next letter: collect it
        tile.gone = true; p.c = nc; p.r = nr; p.got++;
        p.score += 3; p.pop.add('+3', cellX(nc), cellY(nr) - 50, '#ffd84a', 32);
        SJ.sfx('ok', p.got); if (SJ.FX) SJ.FX.burst(cellX(nc), cellY(nr), '#ffd84a', 14);
        if (p.got === p.w.w.length) {
          var quick = Math.max(0, Math.round(5 * (1 - p.qT / (p.w.w.length * 2.5))));
          SJ.award(p, 10 + quick, { x: CX, y: 200, color: '#a3ff4f', perfect: quick >= 4, label: quick ? '⚡' : '', size: 44 });
          p.words++; p.done = p.w; p.wait = NEXT;
        } else st.unstick(P.indexOf(p));
        return;
      }
      // a wrong letter, or one that is not next yet: bump back
      p.bump = BUMP; p.bumpTile = tile; p.streak = 0; p.wrongRow = (p.wrongRow || 0) + 1; SJ.sfx('bad');
      SJ.penalty(p, cellX(nc), cellY(nr) - 50);                       // −5 (user, 10 Dec)
      p.rep.t = p.repY.t = -99;                                       // still holding that way: no repeat (one −5 per push)
      if (SJ.FX) SJ.FX.shake(4);
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (!p.w || p.done) { p.wait -= dt; if (p.wait <= 0) newWord(p); return; }
        p.qT += dt;
        if (p.bump > 0) { p.bump -= dt; return; }
        var mx = p.rep.step(inp.left, inp.right, inp.x, dt), my = p.repY.step(inp.up, inp.down, inp.y, dt);
        if (mx) step(p, mx, 0); else if (my) step(p, 0, my);
      });
    };

    // ── drawing ──
    function tile(ctx, x, y, ch, bad) {
      var s = CS - 14;
      ctx.fillStyle = bad ? '#ff5468' : '#fff3d6'; SJ.UI.roundRect(ctx, x - s / 2, y - s / 2, s, s, 16); ctx.fill();
      ctx.strokeStyle = bad ? '#ffffff' : '#ffb347'; ctx.lineWidth = 4; SJ.UI.roundRect(ctx, x - s / 2, y - s / 2, s, s, 16); ctx.stroke();
      SJ.text(ctx, ch, x, y + 2, Math.round(s * 0.62), '#2b1a05', 'center', '800');
    }
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // the grid
      ctx.fillStyle = 'rgba(255,255,255,0.04)'; SJ.UI.roundRect(ctx, GX - 8, GY - 8, COLS * CS + 16, ROWS * CS + 16, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(200,220,255,0.12)'; ctx.lineWidth = 2;
      for (var c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(GX + c * CS, GY); ctx.lineTo(GX + c * CS, GY + ROWS * CS); ctx.stroke(); }
      for (var rw = 0; rw <= ROWS; rw++) { ctx.beginPath(); ctx.moveTo(GX, GY + rw * CS); ctx.lineTo(GX + COLS * CS, GY + rw * CS); ctx.stroke(); }
      // the picture and the blanks
      var w = p.done || p.w;
      if (w) {
        var n = w.w.length, sw = Math.min(70, (VWS - 360) / n), bx = CX - (n * sw) / 2 + 60;
        ctx.fillStyle = 'rgba(14,22,46,0.97)'; SJ.UI.roundRect(ctx, bx - 150, 96, n * sw + 190, 130, 22); ctx.fill();
        ctx.strokeStyle = p.done ? '#a3ff4f' : '#ffd84a'; ctx.lineWidth = 4; SJ.UI.roundRect(ctx, bx - 150, 96, n * sw + 190, 130, 22); ctx.stroke();
        SJ.emoji(ctx, w.e, bx - 80, 162, 84);
        for (var k = 0; k < n; k++) {
          var x = bx + (k + 0.5) * sw, has = p.done || k < p.got;
          ctx.fillStyle = has ? '#a3ff4f' : (k === p.got ? '#ffd84a' : 'rgba(255,255,255,0.35)');
          ctx.fillRect(x - sw * 0.36, 190, sw * 0.72, 6);
          if (has) SJ.text(ctx, w.w[k], x, 156, Math.round(Math.min(64, sw * 0.95)), '#ffffff', 'center', '800');
        }
      }
      // letters
      if (!p.done) p.tiles.forEach(function (tl) { if (!tl.gone) tile(ctx, cellX(tl.c), cellY(tl.r), tl.ch, p.bump > 0 && p.bumpTile === tl); });
      // the explorer
      var px = cellX(p.c), py = cellY(p.r), bob = Math.sin(t * 6) * 3, R = CS * 0.36;
      if (p.bump > 0 && p.bumpTile) { var f = Math.sin((p.bump / BUMP) * Math.PI) * 0.3; px += (cellX(p.bumpTile.c) - px) * f; py += (cellY(p.bumpTile.r) - py) * f; }
      ctx.save(); ctx.translate(px, py + bob);
      ctx.fillStyle = '#3be8ff'; ctx.strokeStyle = '#0d2a4a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.arc(d * R * 0.38, -R * 0.15, R * 0.22, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#0d2a4a'; [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.arc(d * R * 0.38 + 2, -R * 0.12, R * 0.1, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = '#0d2a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, R * 0.2, R * 0.3, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.restore();
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
