// 改錯 eError — proofreading (sentences in js/content_math_eng.js, SJ.ERROR_Q).
// Each sentence has ONE wrong word. Step 1: ←→ moves the cursor over the words, A picks the wrong one
// (10 + speed bonus over 8 s + combo / FEVER). Step 2: pick the right correction out of 3 (+5, ×2 in FEVER).
// A mistake: no points lost, a short pause.
// ALWAYS ENDS ON THE CORRECT SENTENCE (user, 7–9 Dec: students must not remember the wrong one): after every
// question — right or wrong — the sentence is shown corrected, in green, with the fixed word marked, for 1.4 s.
// The wrong word is only shown as a small crossed-out word above its correction.
// The cursor starts on a random word that is NOT the wrong one (before, it always started on the 1st word and the
// wrong word was often the 2nd: → then A was an easy guess).
// Levels (by time): 1 = S1 mistakes, 2 = S2 (tenses, prepositions, comparatives), 3 = S3 (passive, who / which …).
// WIDE (9 Dec): the play area is as wide as the screen allows (SJ.stageVW, 800–1600); the words grow with it.
(function (SJ) {
  var SPEED_T = 8, FREEZE = 1.4, SHOW_OK = 1.4, PAD = 14, GAP = 12, TOP = 330;
  SJ.errTokens = function (q) { return q.s.split(' '); };
  // word boxes in up to 3 centred lines: [{x, y, w}] (cx = centre, maxW = line width, fs = font size)
  SJ.errLayout = function (ctx, tokens, cx, maxW, fs) {
    cx = cx || 400; maxW = maxW || 740; fs = fs || 36;
    var lineH = Math.round(fs * 1.95);
    ctx.font = '700 ' + fs + 'px ' + SJ.FONT;
    var boxes = [], lines = [[]], lw = [0];
    tokens.forEach(function (tk, k) {
      var w = ctx.measureText(tk).width + PAD * 2, L = lines.length - 1;
      if (lw[L] + w > maxW && lines[L].length) { lines.push([]); lw.push(0); L++; }
      lines[L].push(k); lw[L] += w + GAP; boxes[k] = { w: w };
    });
    lines.forEach(function (ln, L) {
      var x = cx - (lw[L] - GAP) / 2, y = TOP + L * lineH - (lines.length - 1) * lineH / 2;
      ln.forEach(function (k) { boxes[k].x = x; boxes[k].y = y; x += boxes[k].w + GAP; });
    });
    return boxes;
  };

  SJ.makeError = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0xe770), bag = new SJ.Bag('eError', SJ.ERROR_Q, r), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2, K = Math.min(1.35, VWS / SJ.VW);
    var FS = Math.round(36 * K), MAXW = Math.min(VWS - 80, 1400);
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
    st.done = function () { return false; };
    st.level = function () { return SJ.timeLevel(st.elapsed); };
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), q: null, tokens: null,
               cur: 0, step: 1, opts: null, oc: 0, qT: 0, gapT: 0.3, rep: new SJ.Repeat(), shown: null, mark: null });
    }
    st.speedBonus = function (i) { return SJ.speedBonus(P[i || 0].qT, SPEED_T); };
    st.wrongIndex = function (i) { var p = P[i || 0]; return p.tokens ? p.tokens.indexOf(p.q.w) : -1; };
    st.fixed = function (q) { return SJ.errTokens(q).map(function (w) { return w === q.w ? q.f : w; }).join(' '); };
    function newQ(p) {
      p.q = bag.next(st.level()); p.tokens = SJ.errTokens(p.q); p.step = 1; p.qT = 0; p.mark = null;
      var wi = p.tokens.indexOf(p.q.w), start;
      do { start = Math.floor(r() * p.tokens.length); } while (start === wi && p.tokens.length > 1);   // never on the wrong word
      p.cur = start;
      var o = [p.q.f].concat(p.q.o);
      for (var k = o.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = o[k]; o[k] = o[j]; o[j] = tmp; }
      p.opts = o; p.oc = 1;                                    // the middle box
    }
    // every question ends here: the CORRECT sentence, in green, with the fixed word marked (old word crossed out above)
    function showCorrect(p, ok, wait) {
      var q = p.q, wk = SJ.errTokens(q).indexOf(q.w), tokens = SJ.errTokens(q);
      tokens[wk] = q.f;
      p.shown = { tokens: tokens, mark: { k: wk, state: 'fixed', old: q.w }, ok: ok };
      p.reveal = { text: st.fixed(q), t: wait, ok: ok };
      p.q = null; p.gapT = wait;
    }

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
              SJ.award(p, 10 + bonus, { x: CX, y: TOP - 110, color: '#ff4fd8', perfect: bonus >= 7, label: bonus ? '⚡' : '', size: 40 });
              p.step = 2;
            } else {
              SJ.oops(p); SJ.penalty(p, CX, TOP - 110);                  // −5 (user, 10 Dec)
              showCorrect(p, false, FREEZE + 0.3);
            }
          }
        } else {
          if (mv) { var o = Math.max(0, Math.min(p.opts.length - 1, p.oc + mv)); if (o !== p.oc) { p.oc = o; SJ.sfx('move'); } }
          if (inp.aPressed) {
            if (p.opts[p.oc] === p.q.f) {
              var pts = SJ.fever(p) ? 10 : 5;
              p.score += pts; p.pop.add('+' + pts, CX, 640, '#a3ff4f', 40); SJ.sfx('perfect');
              if (SJ.FX) SJ.FX.burst(CX, TOP, '#a3ff4f', 26);
              showCorrect(p, true, SHOW_OK);
            } else {
              SJ.oops(p); SJ.penalty(p, CX, 640);                        // −5
              showCorrect(p, false, FREEZE);
            }
          }
        }
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, q = p.q, view = q ? { tokens: p.tokens, mark: p.mark } : p.shown;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      if (view) {
        var boxes = SJ.errLayout(ctx, view.tokens, CX, MAXW, FS), m = view.mark, done = !q;
        var bh = Math.round(FS * 1.55);
        if (done) {                                              // the whole correct sentence glows green
          var top = Math.min.apply(null, boxes.map(function (b) { return b.y; }));
          var bot = Math.max.apply(null, boxes.map(function (b) { return b.y; }));
          var left = Math.min.apply(null, boxes.map(function (b) { return b.x; })), right = Math.max.apply(null, boxes.map(function (b) { return b.x + b.w; }));
          ctx.save(); ctx.shadowColor = '#a3ff4f'; ctx.shadowBlur = 30; ctx.fillStyle = 'rgba(40,90,30,0.35)';
          SJ.UI.roundRect(ctx, left - 24, top - bh / 2 - 22, right - left + 48, bot - top + bh + 44, 20); ctx.fill(); ctx.restore();
          ctx.strokeStyle = '#a3ff4f'; ctx.lineWidth = 3; SJ.UI.roundRect(ctx, left - 24, top - bh / 2 - 22, right - left + 48, bot - top + bh + 44, 20); ctx.stroke();
          SJ.UI.glowText(ctx, '✓', left - 60, (top + bot) / 2, Math.round(FS * 1.4), '#a3ff4f', 'center', '800', 12);
        }
        view.tokens.forEach(function (tk, k) {
          var b = boxes[k], on = q && p.step === 1 && k === p.cur, isMark = m && m.k === k;
          var fill = 'rgba(14,22,46,0.95)', stroke = 'rgba(200,220,255,0.35)', col = done ? '#e9ffd6' : '#fff';
          if (isMark && m.state === 'found') { fill = 'rgba(255,84,104,0.35)'; stroke = '#ff5468'; col = '#ffb3bd'; }
          if (isMark && m.state === 'fixed') { fill = 'rgba(163,255,79,0.3)'; stroke = '#a3ff4f'; col = '#a3ff4f'; }
          ctx.save();
          if (on) { ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 18; }
          ctx.fillStyle = fill; SJ.UI.roundRect(ctx, b.x, b.y - bh / 2, b.w, bh, 10); ctx.fill(); ctx.restore();
          ctx.strokeStyle = on ? '#ffc94a' : stroke; ctx.lineWidth = on ? 4 : 2; SJ.UI.roundRect(ctx, b.x, b.y - bh / 2, b.w, bh, 10); ctx.stroke();
          SJ.text(ctx, tk, b.x + b.w / 2, b.y + 1, FS, col, 'center', '700');
          if (isMark && m.state === 'found') { ctx.strokeStyle = '#ff5468'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x + 8, b.y); ctx.lineTo(b.x + b.w - 8, b.y); ctx.stroke(); }
          if (isMark && m.state === 'fixed' && m.old) {          // the old (wrong) word: small and crossed out above
            var oy = b.y - bh / 2 - (q ? 20 : 44), ow;               // above the green frame when it is shown
            SJ.text(ctx, m.old, b.x + b.w / 2, oy, Math.round(FS * 0.55), 'rgba(255,140,150,0.85)', 'center', '600');
            ctx.font = '600 ' + Math.round(FS * 0.55) + 'px ' + SJ.FONT; ow = ctx.measureText(m.old).width;
            ctx.strokeStyle = 'rgba(255,140,150,0.85)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(b.x + b.w / 2 - ow / 2 - 3, oy); ctx.lineTo(b.x + b.w / 2 + ow / 2 + 3, oy); ctx.stroke();
          }
          if (on) SJ.text(ctx, '▲', b.x + b.w / 2, b.y + bh / 2 + 22, 22, '#ffc94a', 'center', '800');
        });
      }
      if (q && p.step === 1) {                                   // speed bonus: a bar that runs down
        var sb = st.speedBonus(i), bw = Math.min(500, VWS * 0.4);
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; SJ.UI.roundRect(ctx, CX - bw / 2, 560, bw, 14, 7); ctx.fill();
        if (sb > 0) { ctx.fillStyle = '#ffc94a'; SJ.UI.roundRect(ctx, CX - bw / 2, 560, bw * sb / 10, 14, 7); ctx.fill(); }
        SJ.text(ctx, '⚡+' + sb, CX + bw / 2 + 40, 567, 24, sb ? '#ffc94a' : '#56607e', 'center', '800');
      }
      if (q && p.step === 2) {
        SJ.fitText(ctx, '"' + p.q.w + '"  →  ?', CX, 520, VWS - 100, Math.round(34 * K), '#ff9ff3', 'center', '800');
        var ow2 = Math.round(220 * Math.min(K, 1.3)), og = Math.round(250 * Math.min(K, 1.3)), oh = Math.round(100 * Math.min(K, 1.2));
        p.opts.forEach(function (o, k) {
          var x = CX + (k - 1) * og, on = k === p.oc;
          ctx.save(); if (on) { ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 20; }
          ctx.fillStyle = on ? 'rgba(40,40,20,0.95)' : 'rgba(14,22,46,0.95)'; SJ.UI.roundRect(ctx, x - ow2 / 2, 590, ow2, oh, 16); ctx.fill(); ctx.restore();
          ctx.strokeStyle = on ? '#ffc94a' : 'rgba(200,220,255,0.4)'; ctx.lineWidth = on ? 5 : 2; SJ.UI.roundRect(ctx, x - ow2 / 2, 590, ow2, oh, 16); ctx.stroke();
          SJ.fitText(ctx, o, x, 590 + oh / 2, ow2 - 20, Math.round(34 * Math.min(K, 1.25)), '#fff');
        });
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
