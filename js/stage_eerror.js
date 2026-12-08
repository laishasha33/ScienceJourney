// 改錯（中三）eError — proofreading (sentences in js/content_math_eng.js, SJ.ERROR_Q).
// Each sentence has ONE wrong word. Step 1: ←→ moves the cursor over the words, A picks the wrong one
// (10 + speed bonus over 8 s + combo / FEVER). Step 2: pick the right correction out of 3 (+5, ×2 in FEVER).
// A mistake: no points lost, a short pause and the answer (e.g. 「go → goes」) is shown.
// Levels (by time): 1 = S1 mistakes, 2 = S2 (tenses, prepositions, comparatives), 3 = S3 (passive, who / which …).
(function (SJ) {
  var SPEED_T = 8, FREEZE = 1.4, NEXT = 0.8, FS = 36, PAD = 14, GAP = 12, LINE_H = 70, TOP = 300, MAXW = 740;
  SJ.errTokens = function (q) { return q.s.split(' '); };
  // word boxes in up to 3 centred lines: [{x, y, w}] in the 800 x 900 area
  SJ.errLayout = function (ctx, tokens) {
    ctx.font = '700 ' + FS + 'px ' + SJ.FONT;
    var boxes = [], lines = [[]], lw = [0];
    tokens.forEach(function (tk, k) {
      var w = ctx.measureText(tk).width + PAD * 2, L = lines.length - 1;
      if (lw[L] + w > MAXW && lines[L].length) { lines.push([]); lw.push(0); L++; }
      lines[L].push(k); lw[L] += w + GAP; boxes[k] = { w: w };
    });
    lines.forEach(function (ln, L) {
      var x = 400 - (lw[L] - GAP) / 2, y = TOP + L * LINE_H - (lines.length - 1) * LINE_H / 2;
      ln.forEach(function (k) { boxes[k].x = x; boxes[k].y = y; x += boxes[k].w + GAP; });
    });
    return boxes;
  };

  SJ.makeError = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0xe770), bag = new SJ.Bag('eError', SJ.ERROR_Q, r), P = [];
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.level = function () { return SJ.timeLevel(st.elapsed); };
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), q: null, tokens: null,
               cur: 0, step: 1, opts: null, oc: 0, qT: 0, gapT: 0.3, rep: new SJ.Repeat(), shown: null, mark: null });
    }
    st.speedBonus = function (i) { return SJ.speedBonus(P[i || 0].qT, SPEED_T); };
    st.wrongIndex = function (i) { var p = P[i || 0]; return p.tokens ? p.tokens.indexOf(p.q.w) : -1; };
    function newQ(p) {
      p.q = bag.next(st.level()); p.tokens = SJ.errTokens(p.q); p.cur = 0; p.step = 1; p.qT = 0; p.mark = null;
      var o = [p.q.f].concat(p.q.o);
      for (var k = o.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = o[k]; o[k] = o[j]; o[j] = tmp; }
      p.opts = o; p.oc = 0;
    }
    function done(p, gap) { p.shown = { tokens: p.tokens, mark: p.mark }; p.q = null; p.gapT = gap; }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.freeze > 0) { p.freeze = Math.max(0, p.freeze - dt); return; }
        if (!p.q) { p.gapT -= dt; if (p.gapT <= 0) { p.shown = null; newQ(p); } return; }
        p.qT += dt;
        var mv = p.rep.step(inp.left, inp.right, inp.x, dt);
        if (p.step === 1) {
          if (mv) { var c = Math.max(0, Math.min(p.tokens.length - 1, p.cur + mv)); if (c !== p.cur) { p.cur = c; SJ.sfx('move'); } }
          if (inp.aPressed) {
            var wi = st.wrongIndex(i), bonus = st.speedBonus(i);
            if (p.cur === wi) {
              p.mark = { k: wi, state: 'found' };
              SJ.award(p, 10 + bonus, { x: 400, y: TOP - 70, color: '#ff4fd8', perfect: bonus >= 7, label: bonus ? '⚡' : '', size: 36 });
              p.step = 2;
            } else {
              SJ.oops(p);
              p.mark = { k: wi, state: 'missed', picked: p.cur };
              p.reveal = { text: p.q.w + '  →  ' + p.q.f, t: FREEZE + 0.3 };
              p.freeze = FREEZE; done(p, 0.2);
            }
          }
        } else {
          if (mv) { var o = Math.max(0, Math.min(p.opts.length - 1, p.oc + mv)); if (o !== p.oc) { p.oc = o; SJ.sfx('move'); } }
          if (inp.aPressed) {
            var wk = st.wrongIndex(i), q = p.q;
            p.tokens = p.tokens.slice(); p.tokens[wk] = q.f;            // the sentence now shows the correction
            p.mark = { k: wk, state: 'fixed' };
            if (p.opts[p.oc] === q.f) {
              var pts = SJ.fever(p) ? 10 : 5;
              p.score += pts; p.pop.add('+' + pts, 400, 640, '#a3ff4f', 34); SJ.sfx('perfect');
              if (SJ.FX) SJ.FX.burst(400, 640, '#a3ff4f', 18);
              done(p, NEXT);
            } else {
              SJ.oops(p);
              p.reveal = { text: q.w + '  →  ' + q.f, t: FREEZE };
              p.freeze = FREEZE * 0.8; done(p, 0.2);
            }
          }
        }
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, q = p.q, view = q ? { tokens: p.tokens, mark: p.mark } : p.shown;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      ctx.fillStyle = 'rgba(6,10,23,0.92)'; ctx.fillRect(0, 80, SJ.VW, 104);
      SJ.fitText(ctx, SJ.t(lang, p.step === 2 && q ? 'errFix' : 'errTask'), 400, 116, 740, 30, '#e8f1ff');
      SJ.fitText(ctx, SJ.tA(lang, 'errSub'), 400, 156, 740, 22, '#ffc94a', 'center', '600');
      if (view) {
        var boxes = SJ.errLayout(ctx, view.tokens), m = view.mark;
        view.tokens.forEach(function (tk, k) {
          var b = boxes[k], on = q && p.step === 1 && k === p.cur, isMark = m && m.k === k;
          var fill = 'rgba(14,22,46,0.95)', stroke = 'rgba(200,220,255,0.35)', col = '#fff';
          if (isMark && m.state === 'found') { fill = 'rgba(255,84,104,0.35)'; stroke = '#ff5468'; col = '#ffb3bd'; }
          if (isMark && m.state === 'missed') { fill = Math.sin(t * 18) > 0 ? 'rgba(255,84,104,0.7)' : 'rgba(255,84,104,0.3)'; stroke = '#ff5468'; }
          if (isMark && m.state === 'fixed') { fill = 'rgba(163,255,79,0.3)'; stroke = '#a3ff4f'; col = '#a3ff4f'; }
          if (m && m.state === 'missed' && m.picked === k) { stroke = '#8391b8'; }
          ctx.save();
          if (on) { ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 18; }
          ctx.fillStyle = fill; SJ.UI.roundRect(ctx, b.x, b.y - 28, b.w, 56, 10); ctx.fill(); ctx.restore();
          ctx.strokeStyle = on ? '#ffc94a' : stroke; ctx.lineWidth = on ? 4 : 2; SJ.UI.roundRect(ctx, b.x, b.y - 28, b.w, 56, 10); ctx.stroke();
          SJ.text(ctx, tk, b.x + b.w / 2, b.y + 1, FS, col, 'center', '700');
          if (isMark && m.state === 'found') { ctx.strokeStyle = '#ff5468'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + 8, b.y); ctx.lineTo(b.x + b.w - 8, b.y); ctx.stroke(); }
        });
      }
      if (q && p.step === 1) {
        var sb = st.speedBonus(i);
        SJ.text(ctx, SJ.t(lang, 'speedB') + '  +' + sb, 400, 500, 24, '#ffc94a', 'center', '800');
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(250, 522, 300, 12);
        ctx.fillStyle = '#ffc94a'; ctx.fillRect(250, 522, 300 * sb / 10, 12);
      }
      if (q && p.step === 2) {
        SJ.fitText(ctx, '"' + p.q.w + '"  →  ?', 400, 520, 700, 32, '#ff9ff3', 'center', '800');
        p.opts.forEach(function (o, k) {
          var x = 400 + (k - 1) * 250, on = k === p.oc;
          ctx.save(); if (on) { ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 20; }
          ctx.fillStyle = on ? 'rgba(40,40,20,0.95)' : 'rgba(14,22,46,0.95)'; SJ.UI.roundRect(ctx, x - 110, 590, 220, 100, 16); ctx.fill(); ctx.restore();
          ctx.strokeStyle = on ? '#ffc94a' : 'rgba(200,220,255,0.4)'; ctx.lineWidth = on ? 5 : 2; SJ.UI.roundRect(ctx, x - 110, 590, 220, 100, 16); ctx.stroke();
          SJ.fitText(ctx, o, x, 640, 200, 34, '#fff');
        });
      }
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 150, 740, 500, 90, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 400, 785, 460, 42, '#fff');
      }
      SJ.text(ctx, 'LEVEL ' + st.level(), 400, 870, 20, '#8391b8', 'center', '700');
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
