// 動詞時態（中一）eVerb — verb tenses (sentences in js/content_math_eng.js, SJ.VERB_Q).
// The sentence stays in a big banner at the top, e.g. "Yesterday Tom ___ (go) to the park.". A ball (the blank)
// falls; ←→ moves it between 4 boxes (go / goes / went / gone — set when the ball appears, never changed while it
// falls). A drops it at once: the earlier, the bigger the SPEED bonus (up to +10).
// Right box: 10 + speed bonus + combo / FEVER; the word fills the blank. Wrong box: no points lost, 1.2 s pause,
// the whole right sentence is shown. Levels (by time): 1 = present / past, 2 = continuous / present perfect,
// 3 = passive voice.
(function (SJ) {
  var LANES = 4, LW = 800 / LANES, TOP_Y = 300, BOX_Y = 740, BALL_R = 36, LAND_Y = BOX_Y - BALL_R + 4;
  var FALL = [84, 96], DROP_V = 1500, FREEZE = 1.2, NEXT_GAP = 0.6;
  SJ.verbLaneX = function (k) { return LW * (k + 0.5); };
  // the sentence in up to 2 lines, as big as possible (tests check every sentence gets at least 28 px)
  SJ.verbLines = function (ctx, text, maxW) {
    for (var fs = 40; fs >= 24; fs -= 2) {
      ctx.font = '700 ' + fs + 'px ' + SJ.FONT;
      var lines = SJ.wrap(ctx, text, maxW);
      if (lines.length <= 2) return { size: fs, lines: lines };
    }
    return { size: 24, lines: SJ.wrap(ctx, text, maxW) };
  };
  SJ.verbFull = function (q, word) { return q.s.replace(/___ \([^)]*\)/, word || q.a); };   // the sentence with the answer

  SJ.makeVerb = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x7e2b), bag = new SJ.Bag('eVerb', SJ.VERB_Q, r), P = [];
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.level = function () { return SJ.timeLevel(st.elapsed); };
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), ball: null, gapT: 0.4,
               rep: new SJ.Repeat(), boxFx: null, filled: null, count: 0 });
    }
    st.speedBonus = function (b) { return Math.max(0, Math.round(10 * (1 - (b.y - TOP_Y) / (LAND_Y - TOP_Y)))); };
    function spawn(p) {
      var q = bag.next(st.level()), opts = q.o.slice();
      for (var k = opts.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = opts[k]; opts[k] = opts[j]; opts[j] = tmp; }
      var right = opts.indexOf(q.a), lane;
      do { lane = Math.floor(r() * LANES); } while (lane === right);          // never starts above the right box
      p.ball = { q: q, opts: opts, lane: lane, x: SJ.verbLaneX(lane), y: TOP_Y, dropping: false, bonus: 0 };
      p.filled = null; p.count++;
    }
    function land(p) {
      var b = p.ball, ok = b.opts[b.lane] === b.q.a, x = SJ.verbLaneX(b.lane);
      if (ok) {
        SJ.award(p, 10 + b.bonus, { x: x, y: BOX_Y - 60, color: '#ff4fd8', perfect: b.bonus >= 7, label: b.bonus ? '⚡' : '', size: 36 });
        p.boxFx = { lane: b.lane, ok: true, t: 0.5 }; p.filled = { q: b.q, t: NEXT_GAP }; p.gapT = NEXT_GAP;
      } else {
        SJ.oops(p);
        p.freeze = FREEZE;
        p.reveal = { text: SJ.verbFull(b.q), t: FREEZE + 0.4 };
        p.boxFx = { lane: b.opts.indexOf(b.q.a), ok: false, wrong: b.lane, t: FREEZE + 0.4, opts: b.opts };
        p.gapT = FREEZE + 0.2;
      }
      p.ball = null;
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      var f = st.elapsed / st.duration;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.boxFx) { p.boxFx.t -= dt; if (p.boxFx.t <= 0) p.boxFx = null; }
        if (p.filled) { p.filled.t -= dt; if (p.filled.t <= 0) p.filled = null; }
        if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
        if (!p.ball) { p.gapT -= dt; if (p.gapT <= 0 && p.freeze <= 0) spawn(p); return; }
        var b = p.ball;
        if (!b.dropping) {
          var step = p.rep.step(inp.left, inp.right, inp.x, dt);
          if (step) { var k = Math.max(0, Math.min(LANES - 1, b.lane + step)); if (k !== b.lane) { b.lane = k; SJ.sfx('move'); } }
          if (inp.aPressed) { b.dropping = true; b.bonus = st.speedBonus(b); SJ.sfx('drop'); }
        }
        b.x += (SJ.verbLaneX(b.lane) - b.x) * Math.min(1, dt * 18);
        b.y += (b.dropping ? DROP_V : SJ.lerp(FALL[0], FALL[1], f)) * dt;
        if (b.y >= LAND_Y) { b.y = LAND_Y; b.x = SJ.verbLaneX(b.lane); land(p); }
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, b = p.ball;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      // the sentence banner
      ctx.fillStyle = 'rgba(6,10,23,0.94)'; ctx.fillRect(0, 80, SJ.VW, 170);
      SJ.fitText(ctx, SJ.t(lang, 'verbTask'), 400, 104, 740, 22, '#8391b8', 'center', '600');
      var q = b ? b.q : (p.filled ? p.filled.q : null);
      if (q) {
        var text = p.filled ? SJ.verbFull(q) : q.s, L = SJ.verbLines(ctx, text, 760), y0 = L.lines.length > 1 ? 160 : 182;
        L.lines.forEach(function (ln, k) { SJ.text(ctx, ln, 400, y0 + k * (L.size + 12), L.size, p.filled ? '#a3ff4f' : '#fff', 'center', '700'); });
      }
      SJ.fitText(ctx, SJ.tA(lang, 'vertSub'), 400, 272, 740, 20, '#ffc94a', 'center', '600');
      // lanes and boxes
      var opts = b ? b.opts : (p.boxFx && p.boxFx.opts ? p.boxFx.opts : null);
      for (var k = 0; k < LANES; k++) {
        var x0 = LW * k, on = b && b.lane === k, fx = p.boxFx;
        ctx.fillStyle = on ? 'rgba(255,79,216,0.10)' : (k % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0)');
        ctx.fillRect(x0, 290, LW, BOX_Y - 290);
        var flashOk = fx && fx.ok && fx.lane === k, right = fx && !fx.ok && fx.lane === k, wrong = fx && !fx.ok && fx.wrong === k;
        ctx.save();
        if (on || flashOk || right) { ctx.shadowColor = right ? '#a3ff4f' : '#ff4fd8'; ctx.shadowBlur = 24; }
        ctx.fillStyle = flashOk ? '#ff4fd8' : (wrong ? 'rgba(255,84,104,0.55)' : (right && Math.sin(t * 20) > 0 ? 'rgba(163,255,79,0.6)' : 'rgba(14,22,46,0.95)'));
        SJ.UI.roundRect(ctx, x0 + 6, BOX_Y, LW - 12, 140, 14); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = on ? 5 : 3; SJ.UI.roundRect(ctx, x0 + 6, BOX_Y, LW - 12, 140, 14); ctx.stroke();
        if (opts) SJ.fitText(ctx, opts[k], x0 + LW / 2, BOX_Y + 70, LW - 30, 34, flashOk ? '#060a17' : '#fff');
      }
      if (b) {
        ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(SJ.verbLaneX(b.lane), b.y + BALL_R + 6); ctx.lineTo(SJ.verbLaneX(b.lane), BOX_Y - 6); ctx.stroke(); ctx.setLineDash([]);
        ctx.save(); ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 18;
        ctx.fillStyle = '#2a1640'; ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2); ctx.stroke();
        SJ.text(ctx, '___', b.x, b.y - 4, 26, '#fff', 'center', '800');
        if (!b.dropping) { var sb = st.speedBonus(b); if (sb > 0) SJ.UI.glowText(ctx, '⚡+' + sb, b.x, b.y - BALL_R - 22, 26, '#ffc94a', 'center', '800', 8); }
      }
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 30, 430, SJ.VW - 60, 110, 16); ctx.fill();
        var R = SJ.verbLines(ctx, p.reveal.text, SJ.VW - 100);
        R.lines.forEach(function (ln, k) { SJ.text(ctx, ln, 400, 485 + (k - (R.lines.length - 1) / 2) * (R.size + 8), R.size, '#fff', 'center', '700'); });
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
