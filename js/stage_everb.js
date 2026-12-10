// 動詞時態 eVerb — verb tenses (sentences in js/content_math_eng.js, SJ.VERB_Q).
// The sentence stays in a big banner at the top, e.g. "Yesterday Tom ___ (go) to the park.". A ball (the blank)
// falls; ←→ moves it between 4 boxes (go / goes / went / gone — set when the ball appears, never changed while it
// falls). A drops it at once: the earlier, the bigger the SPEED bonus (up to +10).
// Right box: 10 + speed bonus + combo / FEVER; the word fills the blank. Wrong box: no points lost, 1.2 s pause,
// the whole right sentence is shown. Levels (by time): 1 = present / past, 2 = continuous / present perfect,
// 3 = passive voice.
// WIDE (9 Dec, user: 「和脊椎動物一樣，把屏幕放大」): the play area is as wide as the screen allows (SJ.stageVW,
// 800–1600, set by main.js); boxes, ball and the sentence grow with it. The two small help lines at the top are gone
// (the intro screen has the mission); the fall time is the same at every width.
(function (SJ) {
  var LANES = 4, TOP_Y = 300, BOX_Y = 740, BALL_R = 36, LAND_Y = BOX_Y - BALL_R + 4;
  // fall speed px/s (start → end of the round): about 6.0 s → 5.2 s from the top to the boxes (slowed 8 Dec so there is time to read)
  var FALL = [68, 78], DROP_V = 1500, FREEZE = 1.2, NEXT_GAP = 0.6;
  // the sentence in up to 2 lines, as big as possible (tests check every sentence gets at least 28 px)
  SJ.verbLines = function (ctx, text, maxW, maxFs) {
    for (var fs = maxFs || 40; fs >= 24; fs -= 2) {
      ctx.font = '700 ' + fs + 'px ' + SJ.FONT;
      var lines = SJ.wrap(ctx, text, maxW);
      if (lines.length <= 2) return { size: fs, lines: lines };
    }
    return { size: 24, lines: SJ.wrap(ctx, text, maxW) };
  };
  SJ.verbFull = function (q, word) { return q.s.replace(/___ \([^)]*\)/, word || q.a); };   // the sentence with the answer

  SJ.makeVerb = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x7e2b), bag = new SJ.Bag('eVerb', SJ.VERB_Q, r), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), LW = VWS / LANES, CX = VWS / 2;
    var K = Math.min(1.4, VWS / SJ.VW);                                // 1 at 800 wide, up to 1.4
    function laneX(k) { return LW * (k + 0.5); }
    SJ.verbLaneX = laneX;
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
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
      p.ball = { q: q, opts: opts, lane: lane, x: laneX(lane), y: TOP_Y, dropping: false, bonus: 0 };
      p.filled = null; p.count++;
    }
    function land(p) {
      var b = p.ball, ok = b.opts[b.lane] === b.q.a, x = laneX(b.lane);
      if (ok) {
        SJ.award(p, 10 + b.bonus, { x: x, y: BOX_Y - 60, color: '#ff4fd8', perfect: b.bonus >= 7, label: b.bonus ? '⚡' : '', size: 36 });
        p.boxFx = { lane: b.lane, ok: true, t: 0.5 }; p.filled = { q: b.q, t: NEXT_GAP }; p.gapT = NEXT_GAP;
      } else {
        SJ.oops(p); SJ.penalty(p, x, BOX_Y - 60);                      // −5 (user, 10 Dec)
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
        b.x += (laneX(b.lane) - b.x) * Math.min(1, dt * 18);
        b.y += (b.dropping ? DROP_V : SJ.lerp(FALL[0], FALL[1], f)) * dt;
        if (b.y >= LAND_Y) { b.y = LAND_Y; b.x = laneX(b.lane); land(p); }
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, b = p.ball;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // the sentence banner (only the sentence: bigger on a wide screen)
      ctx.fillStyle = 'rgba(6,10,23,0.94)'; ctx.fillRect(0, 80, VWS, 190);
      var q = b ? b.q : (p.filled ? p.filled.q : null);
      if (q) {
        var text = p.filled ? SJ.verbFull(q) : q.s, L = SJ.verbLines(ctx, text, Math.min(VWS - 40, 1400), Math.round(44 * Math.min(K, 1.3)));
        var y0 = 175 - (L.lines.length - 1) * (L.size + 12) / 2;
        L.lines.forEach(function (ln, k) { SJ.text(ctx, ln, CX, y0 + k * (L.size + 12), L.size, p.filled ? '#a3ff4f' : '#fff', 'center', '700'); });
      }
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
        SJ.UI.roundRect(ctx, x0 + 8, BOX_Y, LW - 16, 140, 14); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = on ? 5 : 3; SJ.UI.roundRect(ctx, x0 + 8, BOX_Y, LW - 16, 140, 14); ctx.stroke();
        if (opts) SJ.fitText(ctx, opts[k], x0 + LW / 2, BOX_Y + 70, LW - 30, Math.round(34 * Math.min(K, 1.35)), flashOk ? '#060a17' : '#fff');
      }
      if (b) {
        ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(laneX(b.lane), b.y + BALL_R + 6); ctx.lineTo(laneX(b.lane), BOX_Y - 6); ctx.stroke(); ctx.setLineDash([]);
        ctx.save(); ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 18;
        var br = BALL_R * Math.min(K, 1.25);
        ctx.fillStyle = '#2a1640'; ctx.beginPath(); ctx.arc(b.x, b.y, br, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(b.x, b.y, br, 0, Math.PI * 2); ctx.stroke();
        SJ.text(ctx, '___', b.x, b.y - 4, Math.round(26 * Math.min(K, 1.25)), '#fff', 'center', '800');
        if (!b.dropping) { var sb = st.speedBonus(b); if (sb > 0) SJ.UI.glowText(ctx, '⚡+' + sb, b.x, b.y - br - 22, Math.round(26 * Math.min(K, 1.25)), '#ffc94a', 'center', '800', 8); }
      }
      if (p.reveal) {
        var rw = Math.min(VWS - 60, 1300);
        ctx.fillStyle = 'rgba(30,110,50,0.95)'; SJ.UI.roundRect(ctx, CX - rw / 2, 430, rw, 110, 16); ctx.fill();   // the right sentence: green (9 Dec)
        var R = SJ.verbLines(ctx, p.reveal.text, rw - 40, Math.round(40 * Math.min(K, 1.2)));
        R.lines.forEach(function (ln, k) { SJ.text(ctx, ln, CX, 485 + (k - (R.lines.length - 1) / 2) * (R.size + 8), R.size, '#fff', 'center', '700'); });
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
