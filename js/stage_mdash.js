// 方程衝刺 mDash — Equation Dash (10 Dec: a third maths game for the controller booth, while the user slept).
// Topic: linear equations in one unknown (S1). A car drives up a 3-lane road. An equation sits at the top
// (e.g. 3x + 5 = 20); a gate with 3 answers rushes down. ←→ steer into the lane with the right x before the gate
// arrives. HOLD A = turbo: the gate comes faster (more gates, more points — if you are sure).
// Right: 10 + nitro (up to +10: the car speeds up with every right gate) + combo / FEVER. Wrong: no points lost, slows down, the
// right answer flashes green ("x = 5"). The 2 wrong answers come from common mistakes: a wrong sign when moving a
// number, forgetting to divide, dividing first.
// Levels (by right answers: 3 → level 2, 7 → level 3): 1 = ax + b = c · 2 = negatives and brackets a(x + b) = c ·
// 3 = x on both sides (5x − 3 = 2x + 9) and x/3 + 2 = 6.
// WIDE: the road is centred in a play area as wide as the screen allows (SJ.stageVW).
(function (SJ) {
  var M = '−', LANES = 3, ROAD_W = 600, CAR_Y = 770, GATE_Y0 = 250;
  // TRAVEL: seconds for a gate to arrive — sized for a student who SOLVES the equation (10 Dec); hold A to go faster
  var TRAVEL = [6.0, 7.0, 8.5], TURBO = 2.5, FREEZE = 0.9;
  function fmt(v) { return v < 0 ? M + (-v) : String(v); }   // (not called n: makeDash has a parameter n)
  function term(a) { return a === 1 ? 'x' : (a === -1 ? M + 'x' : fmt(a) + 'x'); }
  function plus(b) { return b < 0 ? ' ' + M + ' ' + (-b) : ' + ' + b; }

  // one equation for a level: { text, x, decoys: [2 numbers] } — the answer is always a whole number
  SJ.dashEquation = function (lv, r) {
    var ri = function (lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }, x, a, b, c, d, e, text, wrong = [];
    var kind = lv === 1 ? (r() < 0.25 ? 'ax=c' : 'ax+b') : (lv === 2 ? (r() < 0.5 ? 'neg' : 'brk') : (r() < 0.6 ? 'both' : 'frac'));
    if (kind === 'ax=c') { a = ri(2, 9); x = ri(2, 10); c = a * x; text = term(a) + ' = ' + c; wrong = [c - a, c + a, x + 1]; }
    else if (kind === 'ax+b') { a = ri(2, 6); x = ri(1, 9); b = ri(1, 12); c = a * x + b; text = term(a) + plus(b) + ' = ' + c;
      wrong = [(c + b) / a, c - b, (c / a) - b]; }                                  // sign error · forgot ÷ a · ÷ a first
    else if (kind === 'neg') { a = ri(2, 6); x = ri(-6, 8) || 3; b = -ri(2, 12); c = a * x + b; text = term(a) + plus(b) + ' = ' + fmt(c);
      wrong = [(c + b) / a, c - b, -x]; }
    else if (kind === 'brk') { a = ri(2, 5); x = ri(-4, 9) || 2; b = ri(1, 6); c = a * (x + b); text = fmt(a) + '(x + ' + b + ') = ' + fmt(c);
      wrong = [c / a + b, c - b, x + b]; }                                           // + instead of − · forgot ÷ · forgot − b
    else if (kind === 'both') { d = ri(1, 4); a = d + ri(2, 4); x = ri(-3, 9) || 4; b = ri(-9, 9) || 2; e = (a - d) * x + b;
      if (e === 0) { b += 1; e = (a - d) * x + b; } if (b === 0) { b = 1; e = (a - d) * x + b; }
      text = term(a) + plus(b) + ' = ' + term(d) + plus(e); wrong = [(e + b) / (a - d), (e - b) / (a + d), e - b]; }
    else { d = ri(2, 5); x = d * ri(1, 6); b = ri(1, 9); c = x / d + b; text = 'x/' + d + plus(b) + ' = ' + c;
      wrong = [(c + b) * d, c - b, (c - b) / d]; }
    // keep 2 different whole-number decoys, not the answer (fill with nearby numbers when needed)
    var out = [];
    wrong.concat([x + 2, x - 2, x + 3, x - 1]).forEach(function (w) {
      if (out.length < 2 && Math.round(w) === w && w !== x && out.indexOf(w) < 0 && Math.abs(w) <= 99) out.push(w);
    });
    return { text: text, x: x, decoys: out, kind: kind };
  };

  SJ.makeDash = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0xda54), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2, RX = CX - ROAD_W / 2, LW = ROAD_W / LANES;
    function laneX(k) { return RX + LW * (k + 0.5); }
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
    st.done = function () { return false; };
    // level by right answers (not by the clock): a student who needs time stays on easier equations
    st.level = function (i) { var k = P[i || 0] ? P[i || 0].right : 0; return k < 3 ? 1 : (k < 7 ? 2 : 3); };
    st.laneX = laneX;
    for (var i = 0; i < n; i++) P.push({ score: 0, streak: 0, wrongRow: 0, right: 0, pop: new SJ.Popups(), lane: 1, carX: laneX(1), q: null,
                                         gate: null, boost: 0, freeze: 0, flash: null, scroll: 0, wait: 0.6, seen: [] });
    function travel(p) { return TRAVEL[st.level(P.indexOf(p)) - 1]; }        // the boost gives points, never less time
    function newGate(p) {
      var q, k = 0;
      do { q = SJ.dashEquation(st.level(P.indexOf(p)), r); k++; } while (k < 20 && p.seen.indexOf(q.text) >= 0);
      p.seen.push(q.text);
      var vals = [q.x].concat(q.decoys);
      for (var j = vals.length - 1; j > 0; j--) { var m = Math.floor(r() * (j + 1)), t = vals[j]; vals[j] = vals[m]; vals[m] = t; }
      if (vals.indexOf(q.x) === p.lane && r() < 0.7) { var o = (p.lane + 1 + Math.floor(r() * 2)) % 3, t2 = vals[o]; vals[o] = vals[p.lane]; vals[p.lane] = t2; }
      p.q = q; p.gate = { vals: vals, y: GATE_Y0, t: 0 };
    }
    st.gateOf = function (i) { return P[i || 0].gate; };
    st.equationOf = function (i) { return P[i || 0].q; };

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.flash) { p.flash.t -= dt; if (p.flash.t <= 0) p.flash = null; }
        // steering works all the time (also between gates)
        if (inp.left && p.lane > 0) { p.lane--; SJ.sfx('move'); }
        if (inp.right && p.lane < LANES - 1) { p.lane++; SJ.sfx('move'); }
        p.carX += (laneX(p.lane) - p.carX) * Math.min(1, dt * 16);
        var speed = (1 + p.boost) * (p.freeze > 0 ? 0.35 : 1) * (inp.aHeld && p.gate ? TURBO : 1);
        p.scroll += dt * 420 * speed;
        if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
        if (!p.gate) { p.wait -= dt; if (p.wait <= 0) newGate(p); return; }
        var g = p.gate;
        g.t += dt * (inp.aHeld ? TURBO : 1) * (p.freeze > 0 ? 0.35 : 1);
        g.y = GATE_Y0 + (CAR_Y - 40 - GATE_Y0) * Math.min(1, g.t / travel(p));
        if (g.t >= travel(p)) {                                  // the gate reaches the car
          var ok = g.vals[p.lane] === p.q.x;
          if (ok) {
            var nitro = Math.round(p.boost * 25);                    // the faster the car (the longer the streak), the more points
            SJ.award(p, 10 + nitro, { x: p.carX, y: CAR_Y - 120, color: '#a3ff4f', perfect: p.streak >= 4, size: 40, label: nitro ? '⚡' : '' });
            p.boost = Math.min(0.4, p.boost + 0.05); p.right++;
            p.flash = { ok: true, lane: p.lane, vals: g.vals, x: p.q.x, t: 0.5 };
          } else {
            SJ.oops(p, 8); SJ.penalty(p, p.carX, CAR_Y - 120);           // −5 (user, 10 Dec)
            p.boost = 0; p.freeze = FREEZE;
            p.flash = { ok: false, lane: p.lane, right: g.vals.indexOf(p.q.x), vals: g.vals, x: p.q.x, t: 1.3 };
          }
          p.gate = null; p.wait = ok ? 0.35 : 0.9;
        }
      });
    };

    // ── drawing ──
    function car(ctx, x, y, col) {
      ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 18;
      ctx.fillStyle = col; SJ.UI.roundRect(ctx, x - 34, y - 56, 68, 112, 18); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#0b1530'; SJ.UI.roundRect(ctx, x - 24, y - 34, 48, 26, 8); ctx.fill();          // windscreen
      ctx.fillStyle = 'rgba(11,21,48,0.7)'; SJ.UI.roundRect(ctx, x - 22, y + 14, 44, 18, 6); ctx.fill();
      ctx.fillStyle = '#111'; [[-40, -34], [34, -34], [-40, 22], [34, 22]].forEach(function (w) { ctx.fillRect(x + w[0], y + w[1], 6, 24); });
      ctx.fillStyle = '#ffe066'; ctx.fillRect(x - 26, y - 58, 12, 6); ctx.fillRect(x + 14, y - 58, 12, 6);   // lights
    }
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // the grass and the road (with lane lines that scroll to show the speed)
      ctx.fillStyle = 'rgba(40,110,60,0.25)'; ctx.fillRect(0, 80, VWS, SJ.VH - 80);
      ctx.fillStyle = '#1c2233'; ctx.fillRect(RX, 80, ROAD_W, SJ.VH - 80);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(RX - 6, 80, 6, SJ.VH - 80); ctx.fillRect(RX + ROAD_W, 80, 6, SJ.VH - 80);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (var k = 1; k < LANES; k++) for (var y = -60 + (p.scroll % 90); y < SJ.VH; y += 90) ctx.fillRect(RX + LW * k - 3, Math.max(80, y), 6, 46);
      // trees on both sides, also scrolling
      for (var s2 = 0; s2 < 9; s2++) {
        var ty = 80 + ((s2 * 137 + p.scroll * 0.9) % (SJ.VH - 40));
        SJ.emoji(ctx, s2 % 3 ? '🌳' : '🌲', RX - 70 - (s2 % 2) * 60, ty, 42);
        SJ.emoji(ctx, s2 % 2 ? '🌳' : '🌴', RX + ROAD_W + 70 + (s2 % 2) * 60, (ty + 300) % (SJ.VH - 40) + 80, 42);
      }
      // the equation, big, at the top of the road
      ctx.fillStyle = 'rgba(6,10,23,0.94)'; SJ.UI.roundRect(ctx, CX - 330, 92, 660, 96, 18); ctx.fill();
      ctx.strokeStyle = '#ff9f43'; ctx.lineWidth = 3; SJ.UI.roundRect(ctx, CX - 330, 92, 660, 96, 18); ctx.stroke();
      if (p.q && (p.gate || p.flash)) SJ.fitText(ctx, p.q.text, CX, 142, 600, 56, '#ffffff', 'center', '800');
      // the gate: 3 answer boards across the road
      var g = p.gate, fl = p.flash;
      var vals = g ? g.vals : (fl ? fl.vals : null), gy = g ? g.y : CAR_Y - 40;
      if (vals) {
        vals.forEach(function (v, k) {
          var x = laneX(k), col = '#ffc94a', fill = 'rgba(14,22,46,0.95)';
          if (!g && fl) { if (v === fl.x) { col = '#a3ff4f'; fill = 'rgba(40,110,40,0.95)'; } else if (k === fl.lane) { col = '#ff5468'; fill = 'rgba(120,30,45,0.95)'; } }
          ctx.save(); ctx.globalAlpha = g ? 1 : Math.min(1, fl.t / 0.3);
          ctx.fillStyle = fill; SJ.UI.roundRect(ctx, x - LW / 2 + 14, gy - 40, LW - 28, 80, 14); ctx.fill();
          ctx.strokeStyle = col; ctx.lineWidth = 4; SJ.UI.roundRect(ctx, x - LW / 2 + 14, gy - 40, LW - 28, 80, 14); ctx.stroke();
          SJ.text(ctx, 'x = ' + fmt(v), x, gy + 2, 40, '#ffffff', 'center', '800');
          ctx.restore();
        });
      }
      // the car (cyan; red while slowed down after a wrong gate)
      car(ctx, p.carX, CAR_Y, p.freeze > 0 ? '#ff5468' : '#3be8ff');
      if (p.boost > 0) SJ.text(ctx, '⚡'.repeat(Math.round(p.boost / 0.1)), p.carX, CAR_Y + 84, 22, '#ffc94a', 'center', '800');
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
