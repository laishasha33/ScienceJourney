// 英文翻翻樂 eMemory — Memory Match (10 Dec night; the user asked for 2 more English games that everyone, especially
// primary students, finds simple and fun). Cards come in pairs: a PICTURE (🐱) and its English WORD (cat). At the
// start of each board every card is shown for a moment — remember them! — then they turn over. Move with the D-pad,
// press A to turn a card; find the picture and its word: +10 (then combo / FEVER). Two that do not match turn back
// after a short look (no points lost). Clear the board: +15, and a bigger board comes:
// board 1 = 3 pairs (3-letter words) · board 2 = 4 pairs (4 letters) · then 6 pairs (5+ letters).
// Words come from SJ.KID_WORDS (js/content_kids.js) through a question bag: no word twice in a round, and the words
// shown least often come first in the next round.
// WIDE: the cards fill the play area (SJ.stageVW, 800–1600).
(function (SJ) {
  var BOARDS = [[2, 3], [2, 4], [3, 4]], PREVIEW = [2.2, 2.6, 3.2], SHOW_BAD = 0.9, SHOW_OK = 0.35, CLEAR_BONUS = 15;

  SJ.makeMemory = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x3e30), bag = new SJ.Bag('eMemory', SJ.KID_WORDS, r), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2;
    var st = { elapsed: 0, duration: duration || 50, players: P, vw: VWS };
    st.done = function () { return false; };
    st.level = function (i) { var b = P[i || 0].boards; return b < 1 ? 1 : (b < 2 ? 2 : 3); };
    for (var i = 0; i < n; i++) P.push({ score: 0, streak: 0, wrongRow: 0, pop: new SJ.Popups(), boards: 0, cards: [], rows: 0, cols: 0,
                                         cur: 0, open: [], wait: 0, preview: 0, next: 0.3, rep: new SJ.Repeat(0.25, 0.14), repY: new SJ.Repeat(0.25, 0.14) });

    function newBoard(p) {
      var lv = st.level(), size = BOARDS[lv - 1], pairs = size[0] * size[1] / 2, words = [], cards = [];
      for (var k = 0; k < pairs; k++) {
        var w = bag.next(lv, function (q) { return words.indexOf(q) < 0; });
        words.push(w);
        cards.push({ w: w, pic: true, up: false, done: false, flip: 0 }, { w: w, pic: false, up: false, done: false, flip: 0 });
      }
      for (var a = cards.length - 1; a > 0; a--) { var b = Math.floor(r() * (a + 1)), t = cards[a]; cards[a] = cards[b]; cards[b] = t; }
      p.cards = cards; p.rows = size[0]; p.cols = size[1]; p.open = []; p.wait = 0;
      p.preview = PREVIEW[lv - 1]; p.previewMax = p.preview;
      p.cur = Math.min(p.cur, cards.length - 1);
      cards.forEach(function (c) { c.up = true; });
    }
    st.cardsOf = function (i) { return P[i || 0].cards; };

    function layout(p) {
      var top = 130, bottom = 870, cw = Math.min(250, (VWS - 140) / p.cols - 24), ch = Math.min(220, (bottom - top) / p.rows - 26);
      var gw = p.cols * cw + (p.cols - 1) * 24, gh = p.rows * ch + (p.rows - 1) * 26, x0 = CX - gw / 2, y0 = top + (bottom - top - gh) / 2;
      return { cw: cw, ch: ch, x: function (k) { return x0 + (k % p.cols) * (cw + 24); }, y: function (k) { return y0 + Math.floor(k / p.cols) * (ch + 26); } };
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        p.cards.forEach(function (c) { if (c.flip > 0) c.flip = Math.max(0, c.flip - dt); });
        if (!p.cards.length) { p.next -= dt; if (p.next <= 0) newBoard(p); return; }
        // move the cursor (any time, also while cards are shown)
        var mx = p.rep.step(inp.left, inp.right, inp.x, dt), my = p.repY.step(inp.up, inp.down, inp.y, dt);
        if (mx || my) {
          var cx = (p.cur % p.cols) + mx, cy = Math.floor(p.cur / p.cols) + my;
          cx = Math.max(0, Math.min(p.cols - 1, cx)); cy = Math.max(0, Math.min(p.rows - 1, cy));
          if (cy * p.cols + cx !== p.cur) { p.cur = cy * p.cols + cx; SJ.sfx('move'); }
        }
        if (p.preview > 0) {                                        // remember them!
          p.preview -= dt;
          if (p.preview <= 0) p.cards.forEach(function (c) { c.up = false; c.flip = 0.2; });
          return;
        }
        if (p.wait > 0) {                                           // showing two cards
          p.wait -= dt;
          if (p.wait <= 0) {
            if (p.open.length === 2 && !p.open[0].done) p.open.forEach(function (c) { c.up = false; c.flip = 0.2; });
            p.open = [];
            if (p.cards.every(function (c) { return c.done; })) { p.boards++; p.cards = []; p.next = 0.5; }
          }
          return;
        }
        if (!inp.aPressed) return;
        var c = p.cards[p.cur];
        if (!c || c.up || c.done) return;
        c.up = true; c.flip = 0.2; p.open.push(c); SJ.sfx('select');
        if (p.open.length < 2) return;
        var L = layout(p), x = L.x(p.cur) + L.cw / 2, y = L.y(p.cur);
        if (p.open[0].w === p.open[1].w) {
          p.open.forEach(function (o) { o.done = true; });
          SJ.award(p, 10, { x: x, y: y, color: '#a3ff4f', size: 40 });
          if (p.cards.every(function (o) { return o.done; })) {
            p.score += CLEAR_BONUS; p.pop.add('CLEAR +' + CLEAR_BONUS, CX, 470, '#ffd84a', 56); SJ.sfx('levelup');
            if (SJ.FX) SJ.FX.burst(CX, 470, '#ffd84a', 40);
          }
          p.wait = SHOW_OK;
        } else {
          p.streak = 0; p.wrongRow = (p.wrongRow || 0) + 1;               // no points lost; the combo starts again
          SJ.sfx('move');
          p.wait = SHOW_BAD;
        }
      });
    };

    // ── drawing ──
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      if (!p.cards.length) return p.pop.draw(ctx);
      var L = layout(p);
      p.cards.forEach(function (c, k) {
        var x = L.x(k), y = L.y(k), w = L.cw, h = L.ch, sx = c.flip > 0 ? Math.abs(1 - c.flip / 0.1) : 1;
        ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(Math.max(0.05, sx), 1);
        if (c.done) ctx.globalAlpha = 0.45;
        if (c.up) {
          ctx.fillStyle = c.pic ? '#fff8e6' : '#e6f4ff'; SJ.UI.roundRect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fill();
          ctx.strokeStyle = c.done ? '#a3ff4f' : (c.pic ? '#ffc94a' : '#3be8ff'); ctx.lineWidth = 5; SJ.UI.roundRect(ctx, -w / 2, -h / 2, w, h, 20); ctx.stroke();
          if (c.pic) SJ.emoji(ctx, c.w.e, 0, 6, Math.round(Math.min(w, h) * 0.55));
          else SJ.fitText(ctx, c.w.w, 0, 2, w - 28, Math.round(Math.min(58, h * 0.32)), '#14183a', 'center', '800');
        } else {
          ctx.fillStyle = '#3b2a6e'; SJ.UI.roundRect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fill();
          ctx.strokeStyle = 'rgba(201,168,255,0.7)'; ctx.lineWidth = 3; SJ.UI.roundRect(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 14); ctx.stroke();
          SJ.UI.glowText(ctx, '?', 0, 4, Math.round(Math.min(w, h) * 0.4), '#c9a8ff', 'center', '800', 10);
        }
        ctx.restore();
      });
      // the cursor
      var cx = L.x(p.cur), cy = L.y(p.cur), pulse = 4 + 2 * Math.sin(t * 6);
      ctx.save(); ctx.shadowColor = '#ffd84a'; ctx.shadowBlur = 20; ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 6;
      SJ.UI.roundRect(ctx, cx - pulse - 4, cy - pulse - 4, L.cw + 2 * pulse + 8, L.ch + 2 * pulse + 8, 24); ctx.stroke(); ctx.restore();
      // the look at the start: a bar that runs down
      if (p.preview > 0) {
        var bw = Math.min(600, VWS - 200), f = p.preview / p.previewMax;
        ctx.fillStyle = 'rgba(255,255,255,0.1)'; SJ.UI.roundRect(ctx, CX - bw / 2, 96, bw, 16, 8); ctx.fill();
        ctx.fillStyle = '#ffd84a'; SJ.UI.roundRect(ctx, CX - bw / 2, 96, bw * f, 16, 8); ctx.fill();
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
