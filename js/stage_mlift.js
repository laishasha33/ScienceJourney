// 正負數（中一）mLift — directed numbers (questions in js/content_math_eng.js, SJ.LIFT_Q).
// A building has floors +10 … −10 (0 = ground floor). A passenger gives a sum, e.g. (+3) + (−5): drive the lift
// to the answer floor with ↑↓ (hold = keep moving) and press A to open the doors. The lift starts each question at
// the floor of the last answer. Right: 10 + speed bonus (up to +10, shrinks over 6 s) + combo / FEVER.
// Wrong: no points lost, 1 s pause, the sum and its answer are shown and the lift goes to the right floor.
// Levels (by time): 1 = + and −, 2 = × and ÷, 3 = two steps (× ÷ before + −).
(function (SJ) {
  var FREEZE = 1.0, SPEED_T = 6, NEXT = 0.45, TOP = 10;
  var BX = 40, BW = 290, SHAFT_X = 150, SHAFT_W = 90;
  function floorY(f) { return 520 - f * 30; }
  function num(v) { return v < 0 ? SJ.MINUS + (-v) : String(v); }

  SJ.makeLift = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x11f7), bag = new SJ.Bag('mLift', SJ.LIFT_Q, r), P = [];
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.level = function () { return SJ.timeLevel(st.elapsed); };
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), q: null, qT: 0, gapT: 0.3,
               floor: 0, carY: floorY(0), rep: new SJ.Repeat(0.25, 0.09), doors: 0, flash: null, answered: 0 });
    }
    st.speedBonus = function (i) { return SJ.speedBonus(P[i || 0].qT, SPEED_T); };
    function newQ(p) { p.q = bag.next(st.level(), function (q) { return q.a !== p.floor; }); p.qT = 0; }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.flash) { p.flash.t -= dt; if (p.flash.t <= 0) p.flash = null; }
        p.doors = Math.max(0, p.doors - dt);
        p.carY += (floorY(p.floor) - p.carY) * Math.min(1, dt * 14);
        if (p.freeze > 0) { p.freeze = Math.max(0, p.freeze - dt); return; }
        if (!p.q) { p.gapT -= dt; if (p.gapT <= 0) newQ(p); return; }
        p.qT += dt;
        var step = p.rep.step(inp.down, inp.up, -inp.y, dt);
        if (step) {
          var f = Math.max(-TOP, Math.min(TOP, p.floor + step));
          if (f !== p.floor) { p.floor = f; SJ.sfx('move'); }
        }
        if (inp.aPressed) {
          var q = p.q, bonus = st.speedBonus(i);
          p.answered++;
          if (p.floor === q.a) {
            SJ.award(p, 10 + bonus, { x: SHAFT_X + SHAFT_W / 2, y: floorY(p.floor) - 40, color: '#a3ff4f', perfect: bonus >= 7,
                                      label: bonus ? '⚡' : '', size: 36 });
            p.doors = 0.6; p.flash = { f: p.floor, ok: true, t: 0.5 }; p.gapT = NEXT;
          } else {
            SJ.oops(p);
            p.reveal = { text: q.text + ' = ' + num(q.a), t: FREEZE + 0.6 };
            p.flash = { f: q.a, ok: false, t: FREEZE + 0.6 };
            p.floor = q.a;                                   // the lift goes to the right floor while the answer shows
            p.freeze = FREEZE; p.gapT = 0.1;
          }
          p.q = null;
        }
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, lvl = st.level();
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      ctx.fillStyle = 'rgba(6,10,23,0.92)'; ctx.fillRect(0, 80, SJ.VW, 104);
      SJ.fitText(ctx, SJ.t(lang, 'liftTask'), 400, 116, 740, 30, '#e8f1ff');
      SJ.fitText(ctx, SJ.tA(lang, 'liftSub'), 400, 156, 740, 22, '#ffc94a', 'center', '600');
      // building: sky above ground, earth below
      ctx.fillStyle = 'rgba(40,70,140,0.25)'; ctx.fillRect(BX, floorY(TOP) - 15, BW, floorY(0) + 15 - (floorY(TOP) - 15));
      ctx.fillStyle = 'rgba(120,80,40,0.28)'; ctx.fillRect(BX, floorY(0) + 15, BW, floorY(-TOP) + 15 - (floorY(0) + 15));
      ctx.strokeStyle = 'rgba(200,220,255,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(BX, floorY(TOP) - 15, BW, floorY(-TOP) - floorY(TOP) + 30);
      for (var f = -TOP; f <= TOP; f++) {
        var y = floorY(f), fl = p.flash && p.flash.f === f;
        if (fl) { ctx.fillStyle = p.flash.ok ? 'rgba(163,255,79,0.35)' : (Math.sin(t * 20) > 0 ? 'rgba(163,255,79,0.55)' : 'rgba(163,255,79,0.15)'); ctx.fillRect(BX + 2, y - 14, BW - 4, 28); }
        ctx.strokeStyle = f === 0 ? '#a3ff4f' : 'rgba(200,220,255,0.15)'; ctx.lineWidth = f === 0 ? 3 : 1;
        ctx.beginPath(); ctx.moveTo(BX, y + 15); ctx.lineTo(BX + BW, y + 15); ctx.stroke();
        SJ.text(ctx, num(f), BX + 44, y, 20, f === 0 ? '#a3ff4f' : (f < 0 ? '#ffb38a' : '#cfe0ff'), 'center', f === p.floor ? '800' : '600');
        // windows
        ctx.fillStyle = f < 0 ? 'rgba(255,179,138,0.12)' : 'rgba(255,230,140,0.14)';
        ctx.fillRect(BX + BW - 64, y - 8, 22, 16); ctx.fillRect(BX + BW - 34, y - 8, 22, 16);
      }
      SJ.text(ctx, SJ.t(lang, 'ground'), BX + BW + 6, floorY(0) + 15, 18, '#a3ff4f', 'left', '700');
      // shaft + car
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(SHAFT_X, floorY(TOP) - 15, SHAFT_W, floorY(-TOP) - floorY(TOP) + 30);
      var cy = p.carY, open = p.doors > 0 ? Math.min(1, p.doors / 0.3) : 0;
      ctx.save(); ctx.shadowColor = '#3be8ff'; ctx.shadowBlur = 16;
      ctx.fillStyle = '#16305e'; SJ.UI.roundRect(ctx, SHAFT_X + 4, cy - 15, SHAFT_W - 8, 30, 4); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#3be8ff'; ctx.lineWidth = 2.5; SJ.UI.roundRect(ctx, SHAFT_X + 4, cy - 15, SHAFT_W - 8, 30, 4); ctx.stroke();
      var dw = (SHAFT_W - 12) / 2 * (1 - open);
      ctx.fillStyle = '#8fb7ff'; ctx.fillRect(SHAFT_X + 6, cy - 13, dw, 26); ctx.fillRect(SHAFT_X + SHAFT_W - 6 - dw, cy - 13, dw, 26);
      if (open > 0) SJ.emoji(ctx, '🙂', SHAFT_X + SHAFT_W / 2, cy, 20);
      // right panel: the passenger's sum, the floor display, the speed bar
      var px = 370, pw = 410;
      ctx.fillStyle = 'rgba(14,22,46,0.95)'; SJ.UI.roundRect(ctx, px, 210, pw, 150, 18); ctx.fill();
      ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 3; ctx.stroke();
      SJ.emoji(ctx, '🙋', px + 40, 250, 40);
      SJ.fitText(ctx, SJ.t(lang, 'liftGo'), px + pw / 2 + 20, 245, pw - 110, 22, '#8391b8', 'center', '600');
      if (p.q) SJ.fitText(ctx, p.q.text, px + pw / 2, 310, pw - 30, 50, '#fff', 'center', '800');
      // floor display
      ctx.fillStyle = '#05080f'; SJ.UI.roundRect(ctx, px + 95, 390, pw - 190, 110, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(59,232,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      SJ.UI.glowText(ctx, num(p.floor), px + pw / 2, 447, 70, p.floor < 0 ? '#ffb38a' : (p.floor === 0 ? '#a3ff4f' : '#3be8ff'), 'center', '800');
      SJ.text(ctx, '▲', px + 70, 425, 26, p.rep.dir > 0 ? '#3be8ff' : 'rgba(255,255,255,0.25)');
      SJ.text(ctx, '▼', px + 70, 470, 26, p.rep.dir < 0 ? '#3be8ff' : 'rgba(255,255,255,0.25)');
      if (p.q) {
        var sb = st.speedBonus(i), bw = (pw - 60) * sb / 10;
        SJ.text(ctx, SJ.t(lang, 'speedB') + '  +' + sb, px + pw / 2, 545, 22, '#ffc94a', 'center', '700');
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(px + 30, 565, pw - 60, 14);
        ctx.fillStyle = '#ffc94a'; ctx.fillRect(px + 30, 565, bw, 14);
      }
      SJ.text(ctx, 'LEVEL ' + lvl, px + pw / 2, 620, 22, '#8391b8', 'center', '700');
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, px, 650, pw, 90, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, px + pw / 2, 695, pw - 30, 40, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
