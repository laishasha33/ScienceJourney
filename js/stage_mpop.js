// 算術射氣球 mPop — Balloon Pop (10 Dec night; the user asked for 2 more maths games that everyone, especially primary
// students, finds simple and fun). A sum sits at the top (7 + 5 = ?). Balloons with numbers rise in 5 lanes; move the
// launcher ←→ and press A to shoot a dart straight up. Pop the right answer: +10 + quick bonus (up to +5 within 5 s)
// + combo / FEVER. ONE shot per sum: a wrong balloon ends it (no points lost) and the right sum is shown in green, so
// shooting at random does not pay. If every balloon flies away, the answer is shown and a new sum comes.
// Primary maths only, every answer worked out by the program: level 1 = + and − within 20, level 2 = times tables
// and adding within 50, level 3 = ÷, and + / − within 100 (never below 0). Levels go up with right answers.
// WIDE: the lanes spread over the play area (SJ.stageVW, 800–1600).
(function (SJ) {
  var M = '−', RISE = [100, 115, 130], QUICK_T = 5, SHOW_OK = 0.5, SHOW_BAD = 1.3, DART_V = 2200, RELOAD = 0.25;
  var COLORS = ['#ff5468', '#ffc94a', '#a3ff4f', '#3be8ff', '#c77dff'];
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }

  // a sum for a level: { text: '7 + 5', a: 12, wrong: [11, 13, 15] }
  SJ.popQuestion = function (r, lv) {
    var a, b, ans, text, near = [], kind = lv === 1 ? (r() < 0.55 ? '+' : '-') : (lv === 2 ? (r() < 0.65 ? 'x' : '+2') : ['/', '+3', '-3', 'x'][ri(r, 0, 3)]);
    if (kind === '+') { a = ri(r, 2, 10); b = ri(r, 1, Math.min(10, 20 - a)); ans = a + b; text = a + ' + ' + b; near = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10]; }
    else if (kind === '-') { a = ri(r, 6, 20); b = ri(r, 1, a - 1); ans = a - b; text = a + ' ' + M + ' ' + b; near = [ans + 1, ans - 1, ans + 2, a + b, ans + 10]; }
    else if (kind === 'x') { a = ri(r, 2, 9); b = ri(r, 2, 9); ans = a * b; text = a + ' × ' + b; near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, ans + 1, ans - 1, a + b]; }
    else if (kind === '/') { b = ri(r, 2, 9); ans = ri(r, 2, 9); a = ans * b; text = a + ' ÷ ' + b; near = [ans + 1, ans - 1, ans + 2, ans - 2, b]; }
    else if (kind === '+2') { a = ri(r, 11, 39); b = ri(r, 2, 9); ans = a + b; text = a + ' + ' + b; near = [ans + 1, ans - 1, ans + 10, ans - 10, ans + 2]; }
    else if (kind === '+3') { a = ri(r, 12, 58); b = ri(r, 11, Math.min(39, 99 - a)); ans = a + b; text = a + ' + ' + b; near = [ans + 10, ans - 10, ans + 1, ans - 1, ans + 9]; }
    else { a = ri(r, 30, 99); b = ri(r, 11, a - 5); ans = a - b; text = a + ' ' + M + ' ' + b; near = [ans + 10, ans - 10, ans + 1, ans - 1, a + b > 99 ? ans + 2 : a + b]; }
    var wrong = [];
    near.forEach(function (v) { if (v > 0 && v !== ans && wrong.indexOf(v) < 0 && v <= 120) wrong.push(v); });
    for (var i = wrong.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = wrong[i]; wrong[i] = wrong[j]; wrong[j] = t; }
    while (wrong.length < 3) { var v = ans + ri(r, 3, 12); if (wrong.indexOf(v) < 0) wrong.push(v); }
    return { text: text, a: ans, wrong: wrong.slice(0, 3), kind: kind };
  };

  SJ.makePop = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0xb411), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2, K = Math.min(1.25, VWS / SJ.VW);
    var LW = Math.min(230, (VWS - 120) / 5), BR = Math.min(62, LW * 0.42), LAUNCH_Y = 815, TOP_Y = 205;
    function laneX(k) { return CX + (k - 2) * LW; }
    var st = { elapsed: 0, duration: duration || 50, players: P, vw: VWS, laneX: laneX, LAUNCH_Y: LAUNCH_Y };
    st.done = function () { return false; };
    st.level = function (i) { var k = P[i || 0] ? P[i || 0].right : 0; return k < 5 ? 1 : (k < 11 ? 2 : 3); };
    for (var i = 0; i < n; i++) P.push({ score: 0, streak: 0, wrongRow: 0, right: 0, pop: new SJ.Popups(), lane: 2, rep: new SJ.Repeat(0.25, 0.12),
                                         q: null, balloons: [], dart: null, reload: 0, qT: 0, result: null, wait: 0.6, seen: {} });

    function newQuestion(p) {
      var q;
      for (var tries = 0; tries < 30; tries++) { q = SJ.popQuestion(r, st.level()); if (!p.seen[q.text]) break; }   // no sum twice
      p.seen[q.text] = true;
      p.q = q; p.qT = 0; p.result = null;
      var lanes = [0, 1, 2, 3, 4];
      for (var k = 4; k > 0; k--) { var j = Math.floor(r() * (k + 1)), t = lanes[k]; lanes[k] = lanes[j]; lanes[j] = t; }
      var vals = [q.a].concat(q.wrong);
      p.balloons = vals.map(function (v, k) {
        return { lane: lanes[k], v: v, right: k === 0, y: 840 + r() * 150, ph: r() * 6, color: COLORS[lanes[k]], popped: null };
      });
    }
    function endQuestion(p, how) {
      p.result = how;
      p.wait = how === 'ok' ? SHOW_OK : SHOW_BAD;
      if (how !== 'ok') { SJ.oops(p); p.why = p.q.text + ' = ' + p.q.a; }
    }
    function hit(p, b) {
      var x = laneX(b.lane);
      b.popped = b.right ? 'ok' : 'bad';
      if (SJ.FX) SJ.FX.burst(x, b.y, b.right ? b.color : '#ff5468', b.right ? 30 : 16);
      if (b.right) {
        var quick = Math.max(0, Math.round(5 * (1 - p.qT / QUICK_T)));
        SJ.award(p, 10 + quick, { x: x, y: b.y - 70, color: '#a3ff4f', perfect: quick >= 4, label: quick ? '⚡' : '', size: 40 });
        p.right++; p.why = null;
        endQuestion(p, 'ok');
      } else { endQuestion(p, 'bad'); SJ.penalty(p, x, b.y - 70); }   // −5 (user, 10 Dec); too slow costs nothing
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i], lv = st.level(i);
        p.pop.update(dt);
        var mv = p.rep.step(inp.left, inp.right, inp.x, dt);
        if (mv) { p.lane = Math.max(0, Math.min(4, p.lane + mv)); SJ.sfx('move'); }
        if (p.reload > 0) p.reload -= dt;
        if (!p.q) { p.wait -= dt; if (p.wait <= 0) newQuestion(p); return; }
        // balloons rise (a popped wrong one stays as a red ✗ while the answer is shown)
        p.balloons.forEach(function (b) { if (!b.popped) b.y -= RISE[lv - 1] * dt * (p.result === 'ok' ? 4 : 1); });
        if (p.result) { p.wait -= dt; if (p.wait <= 0) { p.q = null; p.wait = 0.25; p.dart = null; } return; }
        p.qT += dt;
        // the dart
        if (p.dart) {
          p.dart.y -= DART_V * dt;
          var target = null;
          p.balloons.forEach(function (b) { if (!b.popped && b.lane === p.dart.lane && b.y < LAUNCH_Y - 30 && p.dart.y <= b.y + BR && (!target || b.y > target.y)) target = b; });
          if (target) { p.dart = null; hit(p, target); return; }
          if (p.dart.y < 80) p.dart = null;
        } else if (inp.aPressed && p.reload <= 0) { p.dart = { lane: p.lane, y: LAUNCH_Y - 40 }; p.reload = RELOAD; SJ.sfx('drop'); }
        // all gone over the top: missed (no points lost), show the answer
        if (p.balloons.every(function (b) { return b.popped || b.y < TOP_Y - BR; })) endQuestion(p, 'late');
      });
    };

    // ── drawing ──
    function balloon(ctx, x, y, b, t, glow) {
      var sway = Math.sin(t * 1.6 + b.ph) * 6, bx = x + sway;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, y + BR * 1.12); ctx.quadraticCurveTo(bx - 10, y + BR * 1.6, bx + 4, y + BR * 2.1); ctx.stroke();
      ctx.save();
      if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 30; }
      ctx.fillStyle = b.color; ctx.beginPath(); ctx.ellipse(bx, y, BR * 0.88, BR, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = b.color; ctx.beginPath(); ctx.moveTo(bx - 7, y + BR + 8); ctx.lineTo(bx + 7, y + BR + 8); ctx.lineTo(bx, y + BR - 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(bx - BR * 0.35, y - BR * 0.4, BR * 0.16, BR * 0.26, -0.5, 0, Math.PI * 2); ctx.fill();
      SJ.fitText(ctx, String(b.v), bx, y + 2, BR * 1.5, Math.round(BR * 0.78), '#14183a', 'center', '800');
    }
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // lanes
      for (var k = 0; k < 5; k++) {
        ctx.fillStyle = k === p.lane ? 'rgba(255,216,74,0.08)' : 'rgba(255,255,255,0.025)';
        ctx.fillRect(laneX(k) - LW / 2 + 6, TOP_Y - 20, LW - 12, LAUNCH_Y - TOP_Y + 60);
      }
      // balloons (under the question box, so they fly away behind it)
      if (p.q) p.balloons.forEach(function (b) {
        var x = laneX(b.lane);
        if (b.popped === 'bad') {                                  // the wrong one: a red ✗ where it was
          SJ.UI.glowText(ctx, '✗', x, b.y, 90, '#ff5468', 'center', '800', 12);
          SJ.fitText(ctx, String(b.v), x, b.y + 62, 120, 34, '#ff9aa8', 'center', '800');
        } else if (!b.popped) balloon(ctx, x, b.y, b, t, p.result && p.result !== 'ok' && b.right ? '#a3ff4f' : null);
      });
      // the dart
      if (p.dart) {
        var dx = laneX(p.dart.lane), dy = p.dart.y;
        ctx.strokeStyle = '#e8f1ff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(dx, dy + 46); ctx.lineTo(dx, dy); ctx.stroke();
        ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(dx, dy - 16); ctx.lineTo(dx - 9, dy + 4); ctx.lineTo(dx + 9, dy + 4); ctx.fill();
      }
      // launcher
      var lx = laneX(p.lane), ly = LAUNCH_Y;
      ctx.fillStyle = '#2a355e'; SJ.UI.roundRect(ctx, lx - 46, ly + 10, 92, 46, 14); ctx.fill();
      ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 4; SJ.UI.roundRect(ctx, lx - 46, ly + 10, 92, 46, 14); ctx.stroke();
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(lx, ly - 34); ctx.lineTo(lx - 18, ly + 12); ctx.lineTo(lx + 18, ly + 12); ctx.fill();
      SJ.fitText(ctx, SJ.btn('{A}'), lx, ly + 34, 84, 24, '#ffffff', 'center', '800');
      SJ.text(ctx, '◀', lx - 74, ly + 30, 28, 'rgba(255,201,74,0.6)', 'center', '800');
      SJ.text(ctx, '▶', lx + 74, ly + 30, 28, 'rgba(255,201,74,0.6)', 'center', '800');
      // the sum
      var qw = Math.min(VWS - 80, 640), qx = CX - qw / 2, qy = 96, qh = 96;
      var col = !p.result ? '#ffd84a' : (p.result === 'ok' ? '#a3ff4f' : '#a3ff4f');
      ctx.fillStyle = p.result && p.result !== 'ok' ? 'rgba(30,110,50,0.97)' : 'rgba(14,22,46,0.97)'; SJ.UI.roundRect(ctx, qx, qy, qw, qh, 20); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 4; SJ.UI.roundRect(ctx, qx, qy, qw, qh, 20); ctx.stroke();
      if (p.q) {
        var txt = p.result ? p.q.text + ' = ' + p.q.a : p.q.text + ' = ?';
        SJ.fitText(ctx, txt, CX, qy + qh / 2 + 2, qw - 40, Math.round(64 * Math.min(K, 1.1)), p.result && p.result !== 'ok' ? '#ffffff' : col, 'center', '800');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
