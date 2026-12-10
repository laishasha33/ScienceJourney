// 摩擦力冰壺 curling — friction (10 Dec; replaces 重力: the user found the rocket game not fun — holding A to land
// was hard to control, a crash replayed the same place, and it was slow).
// ONE button: the power bar swings up and down; press A to push the stone. It slides along the lane and slows down
// because of friction: ice (small friction) → wood → carpet (big friction). Stop it inside the target rings:
// centre +30 🎯, middle +20, outer +10 (then combo / FEVER). Outside: no points lost, "too hard" / "too soft".
// Physics (textbook: work done against friction): the push gives the stone energy E = power × E_MAX; friction takes
// μ × distance; the stone stops when the energy is used up, so on one surface the distance = E / μ.
// Levels (by shots taken, not the clock): 1 = one surface for the whole lane (ice, wood, carpet, then random; the first
// 3 shots show where the stone WOULD stop, to learn) · 2 = random surface and distance, faster bar · 3 = two surfaces
// (e.g. ice then carpet), the fastest bar.
// WIDE: the lane is as wide as the screen allows (SJ.stageVW); times are the same at every width.
(function (SJ) {
  var SURF = {
    ice:    { mu: 1,   fill: '#cdeeff', line: 'rgba(255,255,255,0.75)', text: '#0d4f78' },
    wood:   { mu: 1.5, fill: '#b9844f', line: 'rgba(80,45,20,0.55)',    text: '#fff3e0' },
    carpet: { mu: 2.2, fill: '#a3365a', line: 'rgba(255,190,210,0.35)', text: '#fff0f5' }
  };
  var KINDS = ['ice', 'wood', 'carpet'];
  // SHOW_MISS (10 Dec, prize test): pressing A in a steady rhythm without looking pushes about the same power every
  // time and reached A in about 1 round in 60; a miss now waits 2.2 s (a hit 1 s), so fewer blind shots fit in a round
  var TIME_K = 550, PMIN = 0.06, PERIOD = [2.2, 1.9, 1.6], GHOST_SHOTS = 3, SHOW = 1.0, SHOW_MISS = 2.2, RINGS = [45, 100, 165];
  var LY = 470, LH = 120;                                       // lane centre and half height (virtual px)
  SJ.CURL_SURF = SURF;

  SJ.makeCurling = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0xc0e1);
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW));
    var X0 = Math.round(VWS * 0.09), X1 = VWS - Math.round(VWS * 0.04), L = X1 - X0;
    var SC = L / 1380;                                            // 1 at 1600 wide
    var PR = Math.max(20, 30 * Math.min(1, SC + 0.25));           // stone radius
    var E_MAX = SURF.carpet.mu * L * 1.05;                        // full power on carpet just reaches the far wall
    var st = { elapsed: 0, duration: duration || 50, vw: VWS, X0: X0, X1: X1, E_MAX: E_MAX };
    var P = [];
    for (var i = 0; i < n; i++) P.push({ score: 0, streak: 0, wrongRow: 0, pop: new SJ.Popups(), shots: 0, phase: 'aim',
                                         barT: 0, power: PMIN, x: X0, e: 0, t: 0, lane: null, reveal: null, ring: 0, lastKind: null });
    st.players = P;
    st.done = function () { return false; };
    st.level = function (i) { var k = P[i || 0].shots; return k < 4 ? 1 : (k < 8 ? 2 : 3); };
    st.rings = function () { return RINGS.map(function (v) { return v * SC; }); };

    // friction on the lane at x, and the energy needed to slide from X0 to x
    function muAt(lane, x) { return SURF[x < lane.split ? lane.kinds[0] : lane.kinds[1]].mu; }
    function energyTo(lane, x) {
      var a = Math.min(x, lane.split) - X0, b = Math.max(0, x - lane.split);
      return SURF[lane.kinds[0]].mu * Math.max(0, a) + SURF[lane.kinds[1]].mu * b;
    }
    // where a push of `power` stops (before the wall)
    function stopAt(lane, power) {
      var e = power * E_MAX;
      if (lane.split === Infinity) return X0 + e / SURF[lane.kinds[0]].mu;
      var eSplit = energyTo(lane, lane.split);
      if (e <= eSplit) return X0 + e / SURF[lane.kinds[0]].mu;
      return lane.split + (e - eSplit) / SURF[lane.kinds[1]].mu;
    }
    st.needPower = function (i) { var p = P[i || 0]; return energyTo(p.lane, p.lane.tx) / E_MAX; };
    st.stopAt = function (i, power) { var p = P[i || 0]; return Math.min(X1 - PR, stopAt(p.lane, power)); };

    function newLane(p) {
      var lv = st.level(), k = p.shots, kinds, split = Infinity, lo = 0.45, hi = 0.85;
      if (lv === 1) { var one = k < 3 ? KINDS[k] : KINDS[Math.floor(r() * 3)]; kinds = [one, one]; }
      else if (lv === 2) {
        var pick = KINDS.filter(function (s) { return s !== p.lastKind; }), s2 = pick[Math.floor(r() * pick.length)];
        kinds = [s2, s2]; lo = 0.35; hi = 0.9;
      } else {
        var a = Math.floor(r() * 3), b = (a + 1 + Math.floor(r() * 2)) % 3;
        kinds = [KINDS[a], KINDS[b]]; split = X0 + L * (0.3 + r() * 0.25); lo = 0.6; hi = 0.92;
      }
      var lane = { kinds: kinds, split: split, tx: 0 };
      for (var tries = 0; tries < 40; tries++) {                  // a target that needs between 22 % and 92 % power
        lane.tx = X0 + L * (lo + r() * (hi - lo));
        if (lane.split !== Infinity && lane.tx < lane.split + 60 * SC) continue;
        var need = energyTo(lane, lane.tx) / E_MAX;
        if (need >= 0.22 && need <= 0.92) break;
      }
      p.lastKind = kinds[1];
      p.lane = lane; p.phase = 'aim'; p.barT = 0; p.power = PMIN; p.x = X0; p.t = 0; p.ring = 0;
    }
    P.forEach(newLane);

    function finish(p) {
      var d = Math.abs(p.x - p.lane.tx), R = st.rings(), cx = p.lane.tx;
      p.ring = d <= R[0] ? 3 : (d <= R[1] ? 2 : (d <= R[2] ? 1 : 0));
      if (p.ring) {
        SJ.award(p, [0, 10, 20, 30][p.ring], { x: cx, y: LY - LH - 40, color: p.ring === 3 ? '#ffd84a' : '#a3ff4f',
                                              perfect: p.ring === 3, label: p.ring === 3 ? '🎯' : '', size: 44 });
        p.reveal = null;
      } else {
        SJ.oops(p);                                                   // no points lost
        p.reveal = { key: p.x > p.lane.tx ? 'curlFar' : 'curlShort' };
      }
      p.phase = 'show'; p.t = p.ring ? SHOW : SHOW_MISS; p.shots++;
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.phase === 'show') { p.t -= dt; if (p.t <= 0) newLane(p); return; }
        if (p.phase === 'aim') {
          p.barT += dt;
          var per = PERIOD[st.level(i) - 1], u = (p.barT / per) % 1;
          p.power = PMIN + (1 - PMIN) * (1 - Math.abs(2 * u - 1));    // up, then down, then up …
          if (inp.aPressed) { p.phase = 'slide'; p.e = p.power * E_MAX; p.pushed = p.power; SJ.sfx('select'); }
          return;
        }
        // sliding: speed from the energy left (½v² = K·E), friction takes μ per pixel
        var v = Math.sqrt(2 * TIME_K * SC * Math.max(0, p.e)), dx = v * dt, mu = muAt(p.lane, p.x);
        if (dx * mu >= p.e) { p.x += p.e / mu; p.e = 0; }
        else { p.x += dx; p.e -= dx * mu; }
        if (p.x >= X1 - PR) { p.x = X1 - PR; p.e = 0; SJ.sfx('bad'); }   // hit the wall
        if (p.e <= 1e-6) finish(p);
      });
    };

    // ── drawing ──
    function pattern(ctx, kind, x0, x1) {
      var s = SURF[kind], y0 = LY - LH, y1 = LY + LH;
      ctx.fillStyle = s.fill; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
      ctx.strokeStyle = s.line; ctx.fillStyle = s.line; ctx.lineWidth = 3;
      ctx.beginPath();
      if (kind === 'ice') { for (var x = x0 - 240; x < x1; x += 70) { ctx.moveTo(x, y1); ctx.lineTo(x + 120, y0); } ctx.stroke(); }
      else if (kind === 'wood') {
        for (var y = y0 + 40; y < y1; y += 40) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
        for (var row = 0; row < 6; row++) for (var jx = x0 + (row % 2 ? 60 : 150); jx < x1; jx += 180) { ctx.moveTo(jx, y0 + row * 40); ctx.lineTo(jx, y0 + row * 40 + 40); }
        ctx.stroke();
      } else {
        for (var cy = y0 + 12; cy < y1; cy += 16) for (var cx = x0 + ((cy / 16) % 2 ? 8 : 0); cx < x1; cx += 16) { ctx.moveTo(cx + 2.5, cy); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2); }
        ctx.fill();
      }
      ctx.restore();
      var mid = (x0 + x1) / 2, w = x1 - x0;
      if (w > 120) SJ.fitText(ctx, SJ.t(lang, 'surf_' + kind), mid, LY + LH + 42, w - 20, 30, '#e8f1ff', 'center', '800');
    }
    function stone(ctx, x, alpha) {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 4, LY + 8, PR, PR * 0.9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8d96a8'; ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, LY, PR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b8c0d0'; ctx.beginPath(); ctx.arc(x, LY, PR * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffc94a'; ctx.fillRect(x - PR * 0.15, LY - PR * 0.55, PR * 0.3, PR * 0.8);   // handle
      ctx.strokeRect(x - PR * 0.15, LY - PR * 0.55, PR * 0.3, PR * 0.8);
      ctx.restore();
    }
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, lane = p.lane, R = st.rings();
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // power bar
      var bw = Math.min(760, VWS - 260), bx = VWS / 2 - bw / 2, by = 150, bh = 40;
      SJ.fitText(ctx, SJ.btn('{A}'), bx - 70, by + bh / 2, 110, 30, '#ffc94a', 'center', '800');
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; SJ.UI.roundRect(ctx, bx, by, bw, bh, 12); ctx.fill();
      var pw = p.phase === 'aim' ? p.power : (p.pushed || 0), g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, '#a3ff4f'); g.addColorStop(0.6, '#ffd84a'); g.addColorStop(1, '#ff5468');
      ctx.fillStyle = g; SJ.UI.roundRect(ctx, bx, by, Math.max(14, bw * pw), bh, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(200,220,255,0.6)'; ctx.lineWidth = 2; SJ.UI.roundRect(ctx, bx, by, bw, bh, 12); ctx.stroke();
      SJ.text(ctx, SJ.t(lang, 'curlPower'), bx + bw + 60, by + bh / 2, 26, '#8391b8', 'center', '700');
      // lane: surfaces, start line, back wall
      if (lane.split === Infinity) pattern(ctx, lane.kinds[0], X0 - PR - 20, X1);
      else { pattern(ctx, lane.kinds[0], X0 - PR - 20, lane.split); pattern(ctx, lane.kinds[1], lane.split, X1); }
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(X0, LY - LH); ctx.lineTo(X0, LY + LH); ctx.stroke();
      ctx.fillStyle = '#56607e'; ctx.fillRect(X1, LY - LH - 10, 14, 2 * LH + 20);
      // target rings
      [[R[2], 'rgba(59,139,255,0.75)'], [R[1], 'rgba(255,255,255,0.85)'], [R[0], 'rgba(255,84,104,0.9)']].forEach(function (c) {
        ctx.fillStyle = c[1]; ctx.beginPath(); ctx.ellipse(lane.tx, LY, c[0], Math.min(LH - 6, c[0]), 0, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lane.tx, LY, 7, 0, Math.PI * 2); ctx.fill();
      // practice (first 3 shots): where the stone would stop with the power right now
      if (p.phase === 'aim' && p.shots < GHOST_SHOTS) {
        var gx = st.stopAt(i, p.power);
        ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(X0 + PR, LY); ctx.lineTo(gx, LY); ctx.stroke(); ctx.restore();
        stone(ctx, gx, 0.35);
      }
      stone(ctx, p.x, 1);
      if (p.reveal) {
        var ww = Math.min(VWS - 120, 720);
        ctx.fillStyle = 'rgba(120,30,45,0.95)'; SJ.UI.roundRect(ctx, VWS / 2 - ww / 2, 680, ww, 74, 16); ctx.fill();
        SJ.fitText(ctx, SJ.t(lang, p.reveal.key), VWS / 2, 717, ww - 40, 36, '#fff', 'center', '800');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
