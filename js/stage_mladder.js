// 畢氏定理（中二）mLadder — Pythagoras' theorem (questions in js/content_math_eng.js, SJ.LADDER_Q).
// A fire engine must rescue a cat at a window. Two lengths are given (truck to wall, window height, ladder);
// ↑↓ sets the third one (1–30 m, hold = fast), A raises the ladder. Nothing on screen moves to the right answer
// before A, so the player has to use base² + height² = ladder². One try per question.
// Right: 20 + speed bonus (up to +10, shrinks over 9 s) + combo / FEVER; the cat jumps onto the ladder.
// Wrong: no points lost, the ladder misses, 「5² + 12² = 13²」 is shown for 1.4 s.
// Levels (by time): 1 = find the ladder, 2 = find the height or the distance, 3 = mixed, bigger numbers.
(function (SJ) {
  var FREEZE_OK = 0.9, FREEZE_BAD = 1.4, SPEED_T = 9, NEXT = 0.3, GROUND = 820, WALL = 620, MAXV = 30;

  SJ.makeLadder = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x1add3), bag = new SJ.Bag('mLadder', SJ.LADDER_Q, r), P = [];
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.level = function () { return SJ.timeLevel(st.elapsed); };
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), q: null, qT: 0, gapT: 0.3,
               val: 1, rep: new SJ.Repeat(0.22, 0.07), anim: null, last: null });
    }
    st.speedBonus = function (i) { return SJ.speedBonus(P[i || 0].qT, SPEED_T); };
    function newQ(p) {
      var q = bag.next(st.level());
      p.q = q; p.qT = 0; p.anim = null;
      p.val = q.find === 'ladder' ? Math.max(q.base, q.height) + 1 : 1;   // the ladder is always longer than both
    }
    // pixels per metre, set by the LADDER length: the right answer is never always at the same spot on screen
    // (scaling by the height put every right window on one line — a give-away). The ladder is always 520 px.
    function scale(q) { return 520 / q.ladder; }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.anim) p.anim.t = Math.min(1, p.anim.t + dt / 0.55);
        if (p.freeze > 0) { p.freeze = Math.max(0, p.freeze - dt); if (p.freeze <= 0) { p.last = p.q; p.q = null; } return; }
        if (!p.q) { p.gapT -= dt; if (p.gapT <= 0) newQ(p); return; }
        p.qT += dt;
        var step = p.rep.step(inp.down, inp.up, -inp.y, dt);
        if (step) {
          var v = Math.max(1, Math.min(MAXV, p.val + step));
          if (v !== p.val) { p.val = v; SJ.sfx('move'); }
        }
        if (inp.aPressed) {
          var q = p.q, ok = p.val === q.a, bonus = st.speedBonus(i), s = scale(q);
          p.anim = { t: 0, ok: ok };
          if (ok) {
            SJ.award(p, 20 + bonus, { x: WALL - 40, y: GROUND - q.height * s - 40, color: '#a3ff4f', perfect: bonus >= 7,
                                      label: bonus ? '⚡' : '', size: 38 });
            p.freeze = FREEZE_OK;
          } else {
            SJ.oops(p);
            p.reveal = { text: q.base + '² + ' + q.height + '² = ' + q.ladder + '²   →   ' + SJ.t(lang, 'lad_' + q.find) + ' = ' + q.a + ' m', t: FREEZE_BAD + 0.4 };
            p.freeze = FREEZE_BAD;
          }
          p.gapT = NEXT;
        }
      });
    };

    function dim(ctx, x1, y1, x2, y2, text, color, hot, t) {
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      ctx.fillStyle = hot && Math.sin(t * 8) > 0 ? 'rgba(255,201,74,0.95)' : 'rgba(6,10,23,0.9)';
      SJ.UI.roundRect(ctx, mx - 56, my - 20, 112, 40, 10); ctx.fill();
      ctx.strokeStyle = color; ctx.stroke();
      SJ.text(ctx, text, mx, my, 24, hot && Math.sin(t * 8) > 0 ? '#060a17' : color, 'center', '800');
    }
    function ladder(ctx, x1, y1, x2, y2, color) {
      var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len * 7, ny = dx / len * 7;
      ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(x1 + nx, y1 + ny); ctx.lineTo(x2 + nx, y2 + ny); ctx.moveTo(x1 - nx, y1 - ny); ctx.lineTo(x2 - nx, y2 - ny);
      for (var k = 18; k < len - 6; k += 26) { var f = k / len; ctx.moveTo(x1 + dx * f + nx, y1 + dy * f + ny); ctx.lineTo(x1 + dx * f - nx, y1 + dy * f - ny); }
      ctx.stroke();
    }

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, q = p.q;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      ctx.fillStyle = 'rgba(6,10,23,0.92)'; ctx.fillRect(0, 80, SJ.VW, 104);
      SJ.fitText(ctx, SJ.t(lang, 'ladTask'), 400, 116, 740, 30, '#e8f1ff');
      SJ.fitText(ctx, SJ.tA(lang, 'ladSub'), 400, 156, 740, 22, '#ffc94a', 'center', '600');
      // ground and building
      ctx.fillStyle = 'rgba(60,90,60,0.35)'; ctx.fillRect(0, GROUND, SJ.VW, 80);
      ctx.fillStyle = 'rgba(30,44,80,0.95)'; ctx.fillRect(WALL, 200, SJ.VW - WALL, GROUND - 200);
      ctx.strokeStyle = '#8fb7ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(WALL, 200); ctx.lineTo(WALL, GROUND); ctx.lineTo(0, GROUND); ctx.stroke();
      for (var wy = 230; wy < GROUND - 30; wy += 70) for (var wx = WALL + 30; wx < SJ.VW - 30; wx += 60) {
        ctx.fillStyle = 'rgba(255,230,140,0.10)'; ctx.fillRect(wx, wy, 30, 36);
      }
      if (!q) { p.pop.draw(ctx); return; }
      var s = scale(q), hot = q.find, v = p.val;
      var base = hot === 'base' ? v : q.base, height = hot === 'height' ? v : q.height;
      var fx = Math.max(160, WALL - base * s), wyCat = Math.max(215, GROUND - height * s);   // stay on screen
      // the window with the cat (for "find the height" the cat moves with the chosen height)
      ctx.fillStyle = 'rgba(255,230,140,0.55)'; ctx.fillRect(WALL + 6, wyCat - 26, 42, 40);
      SJ.emoji(ctx, '🐱', WALL + 27, wyCat - 6, 34);
      // fire engine
      var tx = fx - 150;
      ctx.fillStyle = '#d62839'; SJ.UI.roundRect(ctx, tx, GROUND - 58, 150, 44, 8); ctx.fill();
      ctx.fillStyle = '#ffd7a0'; ctx.fillRect(tx + 8, GROUND - 50, 30, 18);
      ctx.fillStyle = '#111'; [tx + 30, tx + 118].forEach(function (cx) { ctx.beginPath(); ctx.arc(cx, GROUND - 12, 13, 0, Math.PI * 2); ctx.fill(); });
      // the ladder: folded on the truck, then raised when A is pressed
      var L = hot === 'ladder' ? v : q.ladder;
      if (p.anim) {
        var ang;                                                 // final angle above the ground (radians)
        if (hot === 'ladder') ang = Math.atan2(q.height, q.base);
        else if (base < L) ang = Math.acos(base / L);
        else ang = 0;                                            // too far away: the ladder cannot reach the wall
        var e = 1 - Math.pow(1 - p.anim.t, 3), a = ang * e;
        var x2 = fx + Math.cos(a) * L * s, y2 = GROUND - 20 - Math.sin(a) * L * s;
        ladder(ctx, fx, GROUND - 20, x2, y2, p.anim.ok ? '#a3ff4f' : '#ff5468');
        if (p.anim.t >= 1 && p.anim.ok) SJ.emoji(ctx, '🐱', x2 - 18, y2 - 12, 30);
      } else {
        ladder(ctx, tx + 10, GROUND - 66, fx + 6, GROUND - 66, '#cfd8e6');
      }
      // lengths: the unknown one blinks and shows the chosen number
      var label = function (k, val) { return (hot === k ? '? = ' : '') + val + ' m'; };
      dim(ctx, fx, GROUND + 40, WALL, GROUND + 40, label('base', base), '#3be8ff', hot === 'base', t);
      dim(ctx, WALL + 80, GROUND, WALL + 80, wyCat, label('height', height), '#ff9ff3', hot === 'height', t);
      // the ladder length box (top left) + the chosen value
      ctx.fillStyle = 'rgba(14,22,46,0.95)'; SJ.UI.roundRect(ctx, 30, 205, 330, 120, 16); ctx.fill();
      ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 3; ctx.stroke();
      // line 1: what to find (and the ladder's length when it is given); line 2: the chosen number
      var line1 = hot === 'ladder' ? SJ.t(lang, 'lad_ladder') + ' = ?' : SJ.t(lang, 'lad_ladder') + '  ' + q.ladder + ' m   ·   ' + SJ.t(lang, 'lad_' + hot) + ' = ?';
      SJ.fitText(ctx, line1, 195, 240, 310, 26, '#e8f1ff', 'center', '800');
      SJ.UI.glowText(ctx, '▲▼  ' + v + ' m', 195, 292, 40, '#ffc94a', 'center', '800', 8);
      var sb = st.speedBonus(i);
      if (!p.anim) SJ.text(ctx, '⚡+' + sb, 195, 350, 24, '#ffc94a', 'center', '800');
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 30, 380, 560, 80, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 310, 420, 530, 34, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
