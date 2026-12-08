// 英文串字（中一）eSnake — spelling (words in js/content_math_eng.js, SJ.SNAKE_Q).
// A snake on a 12 x 10 board. The top shows a picture and the meaning (Chinese in 繁/简, an English clue in English).
// Eat the letters IN ORDER to spell the word. ←→↑↓ turn, hold A = faster (risk / reward: more words, more crashes).
// The snake waits for the first direction press. The edges are open: leave on one side, come back on the other. Hitting your own body: 1 s stop, the tail is cut
// there (no points lost, the game goes on). A right letter: +2 and the snake grows. The whole word: 10 + 2 × letters
// + combo / FEVER. A wrong letter: no points lost, 0.7 s stop, the right next letter flashes.
// Levels (by time): 1 = 3–4 letters + 1 extra letter, 2 = 5–6 letters + 2, 3 = 7+ letters + 3 trap letters that are
// easy to mix up (C / K / S, I / E …).
(function (SJ) {
  var COLS = 12, ROWS = 10, CELL = 60, GX = 40, GY = 250, STEP = [0.21, 0.19, 0.17], BOOST = 0.55;
  var WRONG_FREEZE = 0.7, CRASH_FREEZE = 1.0, NEXT = 0.5, MAX_LEN = 14;
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  SJ.SNAKE_GRID = { cols: COLS, rows: ROWS };

  SJ.makeSnake = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x5a4e), bag = new SJ.Bag('eSnake', SJ.SNAKE_Q, r), P = [];
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.level = function () { return SJ.timeLevel(st.elapsed); };
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(),
               body: [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }], dir: { x: 1, y: 0 }, queue: [], stepT: 0,
               word: null, idx: 0, tiles: [], gapT: 0.3, flashNext: 0, done: [], words: 0, started: false });
    }
    function occupied(p, x, y) {
      return p.body.some(function (c) { return c.x === x && c.y === y; }) || p.tiles.some(function (c) { return c.x === x && c.y === y; });
    }
    function freeCell(p) {
      var h = p.body[0];
      for (var tries = 0; tries < 400; tries++) {
        var x = Math.floor(r() * COLS), y = Math.floor(r() * ROWS);
        var a1x = (h.x + p.dir.x + COLS) % COLS, a1y = (h.y + p.dir.y + ROWS) % ROWS;
        var a2x = (h.x + 2 * p.dir.x + 2 * COLS) % COLS, a2y = (h.y + 2 * p.dir.y + 2 * ROWS) % ROWS;
        var ahead = (x === a1x && y === a1y) || (x === a2x && y === a2y);  // not right in front of the head
        if (!p.started && (p.dir.x ? y === h.y : x === h.x)) ahead = true;   // before the first turn: not on its line
        if (!occupied(p, x, y) && !ahead && Math.abs(x - h.x) + Math.abs(y - h.y) > 1) return { x: x, y: y };
      }
      for (var yy = 0; yy < ROWS; yy++) for (var xx = 0; xx < COLS; xx++) if (!occupied(p, xx, yy)) return { x: xx, y: yy };
      return { x: 0, y: 0 };
    }
    function addTile(p, ch) { var c = freeCell(p); c.ch = ch; p.tiles.push(c); }
    function decoys(word, lv) {
      var out = [], n = lv, pool = [];
      if (lv >= 3) word.split('').forEach(function (ch) { (SJ.SPELL_TRAPS[ch] || '').split('').forEach(function (t) { if (word.indexOf(t) < 0 && pool.indexOf(t) < 0) pool.push(t); }); });
      while (out.length < n) {
        var t = pool.length ? pool.splice(Math.floor(r() * pool.length), 1)[0] : ABC.charAt(Math.floor(r() * 26));
        if (word.indexOf(t) < 0 && out.indexOf(t) < 0) out.push(t);
      }
      return out;
    }
    function newWord(p) {
      var lv = st.level();
      p.word = bag.next(lv); p.idx = 0; p.tiles = [];
      p.word.w.split('').forEach(function (ch) { addTile(p, ch); });
      decoys(p.word.w, lv).forEach(function (ch) { addTile(p, ch); });
    }
    st.needed = function (i) { var p = P[i || 0]; return p.word ? p.word.w.charAt(p.idx) : ''; };

    function turn(p, dx, dy) {
      var last = p.queue.length ? p.queue[p.queue.length - 1] : p.dir;
      if ((last.x === dx && last.y === dy) || (last.x === -dx && last.y === -dy)) return;   // no U-turn into yourself
      if (p.queue.length < 2) p.queue.push({ x: dx, y: dy });
    }
    function stepSnake(p) {
      if (p.queue.length) p.dir = p.queue.shift();
      var h = p.body[0], nx = (h.x + p.dir.x + COLS) % COLS, ny = (h.y + p.dir.y + ROWS) % ROWS;
      // own body (the tail end moves away this step, so it does not count)
      for (var k = 0; k < p.body.length - 1; k++) {
        if (p.body[k].x === nx && p.body[k].y === ny) {
          p.body = p.body.slice(0, Math.max(3, k));                   // cut the tail where it was hit
          SJ.sfx('bad'); if (SJ.FX) SJ.FX.shake(7);
          p.freeze = CRASH_FREEZE;
          return;
        }
      }
      p.body.unshift({ x: nx, y: ny });
      var grow = false;
      for (var t = 0; t < p.tiles.length; t++) {
        var c = p.tiles[t];
        if (c.x !== nx || c.y !== ny) continue;
        var px = GX + (nx + 0.5) * CELL, py = GY + (ny + 0.5) * CELL;
        if (p.word && c.ch === p.word.w.charAt(p.idx)) {
          p.tiles.splice(t, 1); p.idx++; grow = p.body.length < MAX_LEN;
          if (p.idx >= p.word.w.length) {
            var len = p.word.w.length;
            SJ.award(p, 10 + 2 * len, { x: px, y: py - 30, color: '#a3ff4f', perfect: len >= 7, label: p.word.w, size: 34 });
            p.score += 2;                                             // the last letter's +2
            p.done.push(p.word.w); p.words++;
            p.tiles = []; p.word = null; p.gapT = NEXT;
          } else {
            p.score += 2; p.pop.add('+2', px, py - 20, '#3be8ff', 26); SJ.sfx('ok', p.idx);
          }
        } else {
          SJ.oops(p, 6);
          p.tiles.splice(t, 1); addTile(p, c.ch);                     // the letter jumps somewhere else
          p.freeze = WRONG_FREEZE; p.flashNext = WRONG_FREEZE + 0.8;
          p.reveal = { text: SJ.t(lang, 'snakeNext') + ' ' + p.word.w.charAt(p.idx), t: WRONG_FREEZE + 0.8 };
        }
        break;
      }
      if (!grow) p.body.pop();
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        p.flashNext = Math.max(0, p.flashNext - dt);
        if (inp.left) turn(p, -1, 0); if (inp.right) turn(p, 1, 0);
        if (inp.up) turn(p, 0, -1); if (inp.down) turn(p, 0, 1);
        if (p.freeze > 0) { p.freeze = Math.max(0, p.freeze - dt); return; }
        if (!p.word) { p.gapT -= dt; if (p.gapT <= 0) newWord(p); }
        // the snake waits for the player's first direction press (so nobody crashes before they start)
        if (!p.started) { if (inp.left || inp.right || inp.up || inp.down) p.started = true; else return; }
        p.stepT += dt;
        var every = STEP[st.level() - 1] * (inp.aHeld ? BOOST : 1);
        while (p.stepT >= every && p.freeze <= 0) { p.stepT -= every; stepSnake(p); }
        if (p.freeze > 0) p.stepT = 0;
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, w = p.word;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      ctx.fillStyle = 'rgba(6,10,23,0.94)'; ctx.fillRect(0, 80, SJ.VW, 160);
      if (w) {
        SJ.emoji(ctx, w.e, 95, 160, 76);
        var meaning = lang === 'en' ? w.en : w[lang];
        SJ.fitText(ctx, meaning, 160, 122, 600, lang === 'en' ? 26 : 34, '#e8f1ff', 'left', '700');
        // the word so far: letters found, then blanks
        for (var k = 0; k < w.w.length; k++) {
          var bx = 160 + k * 50, by = 186, got = k < p.idx;
          ctx.fillStyle = got ? 'rgba(163,255,79,0.25)' : 'rgba(255,255,255,0.06)'; SJ.UI.roundRect(ctx, bx, by - 4, 42, 50, 8); ctx.fill();
          ctx.strokeStyle = k === p.idx ? '#ffc94a' : 'rgba(200,220,255,0.35)'; ctx.lineWidth = k === p.idx ? 3 : 1.5; ctx.stroke();
          if (got) SJ.text(ctx, w.w.charAt(k), bx + 21, by + 21, 30, '#a3ff4f', 'center', '800');
        }
      } else if (p.done.length) {
        SJ.UI.glowText(ctx, p.done[p.done.length - 1] + ' ✓', 400, 160, 48, '#a3ff4f', 'center', '800');
      }
      // board (dashed edge = open: the snake comes back on the other side)
      ctx.fillStyle = 'rgba(8,14,32,0.85)'; ctx.fillRect(GX, GY, COLS * CELL, ROWS * CELL);
      ctx.strokeStyle = 'rgba(120,160,230,0.12)'; ctx.lineWidth = 1; ctx.beginPath();
      for (var gx = 0; gx <= COLS; gx++) { ctx.moveTo(GX + gx * CELL, GY); ctx.lineTo(GX + gx * CELL, GY + ROWS * CELL); }
      for (var gy = 0; gy <= ROWS; gy++) { ctx.moveTo(GX, GY + gy * CELL); ctx.lineTo(GX + COLS * CELL, GY + gy * CELL); }
      ctx.stroke();
      ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(59,232,255,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(GX, GY, COLS * CELL, ROWS * CELL); ctx.setLineDash([]);
      // letters
      var need = w ? w.w.charAt(p.idx) : '';
      p.tiles.forEach(function (c) {
        var x = GX + c.x * CELL, y = GY + c.y * CELL, hot = p.flashNext > 0 && c.ch === need && Math.sin(t * 18) > 0;
        ctx.fillStyle = hot ? '#a3ff4f' : 'rgba(59,232,255,0.16)'; SJ.UI.roundRect(ctx, x + 5, y + 5, CELL - 10, CELL - 10, 10); ctx.fill();
        ctx.strokeStyle = '#3be8ff'; ctx.lineWidth = 2; ctx.stroke();
        SJ.text(ctx, c.ch, x + CELL / 2, y + CELL / 2 + 1, 34, hot ? '#060a17' : '#fff', 'center', '800');
      });
      // snake
      for (var k2 = p.body.length - 1; k2 >= 0; k2--) {
        var c2 = p.body[k2], x2 = GX + c2.x * CELL, y2 = GY + c2.y * CELL, head = k2 === 0;
        ctx.fillStyle = head ? '#a3ff4f' : 'rgba(163,255,79,' + (0.85 - 0.4 * k2 / p.body.length) + ')';
        SJ.UI.roundRect(ctx, x2 + 4, y2 + 4, CELL - 8, CELL - 8, head ? 16 : 12); ctx.fill();
        if (head) {
          var ex = p.dir.x * 10, ey = p.dir.y * 10;
          ctx.fillStyle = '#060a17';
          ctx.beginPath(); ctx.arc(x2 + CELL / 2 + ex - p.dir.y * 9, y2 + CELL / 2 + ey - p.dir.x * 9, 5, 0, Math.PI * 2);
          ctx.arc(x2 + CELL / 2 + ex + p.dir.y * 9, y2 + CELL / 2 + ey + p.dir.x * 9, 5, 0, Math.PI * 2); ctx.fill();
        }
      }
      SJ.fitText(ctx, SJ.tA(lang, 'snakeSub'), 400, 875, 740, 20, '#ffc94a', 'center', '600');
      if (!p.started && w) {
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6);
        ctx.fillStyle = 'rgba(6,10,23,0.85)'; SJ.UI.roundRect(ctx, 170, 380, 460, 70, 16); ctx.fill();
        SJ.fitText(ctx, SJ.t(lang, 'snakeStart'), 400, 415, 430, 32, '#3be8ff');
        ctx.globalAlpha = 1;
      }
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 200, 500, 400, 80, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 400, 540, 370, 40, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
