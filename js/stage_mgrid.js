// 直角坐標（中一）mGrid — rectangular coordinates (questions in js/content_math_eng.js, SJ.GRID_Q).
// A −5 … 5 grid with 4 aliens. The order says which point to hit, e.g. 「擊落 (3, −2)」 or 「(2, 4) 對 x 軸反射」.
// The other 3 aliens sit on the usual mistakes: x and y swapped, a wrong sign, the starting point.
// ←→↑↓ move the crosshair one square (hold = keep moving), A fires. The crosshair starts at the origin each time.
// Only the first 2 targets show the crosshair's coordinates (practice). Right: 10 + speed bonus (7 s) + combo /
// FEVER. Wrong: no points lost, 1 s pause, the right alien flashes. Levels (by time): 1 = read a point,
// 2 = reflect / translate, 3 = the same without the numbers on the axes (count the squares).
(function (SJ) {
  var FREEZE = 1.0, SPEED_T = 7, NEXT = 0.45, CELL = 60, OX = 400, OY = 545, PRACTICE = 2;
  function X(x) { return OX + x * CELL; }
  function Y(y) { return OY - y * CELL; }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }

  SJ.makeGrid = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x6e1d), bag = new SJ.Bag('mGrid', SJ.GRID_Q, r), P = [];
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.level = function () { return SJ.timeLevel(st.elapsed); };
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), q: null, qT: 0, gapT: 0.3,
               cx: 0, cy: 0, vx: X(0), vy: Y(0), rx: new SJ.Repeat(0.25, 0.1), ry: new SJ.Repeat(0.25, 0.1),
               aliens: [], shot: null, flash: null, count: 0 });
    }
    st.speedBonus = function (i) { return SJ.speedBonus(P[i || 0].qT, SPEED_T); };
    st.practice = function (i) { return P[i || 0].count <= PRACTICE; };
    function newQ(p) {
      p.q = bag.next(st.level());
      var pts = [p.q.a].concat(SJ.gridDecoys(p.q));
      // shuffle the 4 aliens so the right one is not always drawn first
      for (var k = pts.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = pts[k]; pts[k] = pts[j]; pts[j] = tmp; }
      p.aliens = pts.map(function (pt) { return { p: pt, bob: r() * 6 }; });
      p.cx = 0; p.cy = 0; p.qT = 0; p.count++;
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.flash) { p.flash.t -= dt; if (p.flash.t <= 0) p.flash = null; }
        if (p.shot) { p.shot.t -= dt; if (p.shot.t <= 0) p.shot = null; }
        p.vx += (X(p.cx) - p.vx) * Math.min(1, dt * 18); p.vy += (Y(p.cy) - p.vy) * Math.min(1, dt * 18);
        if (p.freeze > 0) { p.freeze = Math.max(0, p.freeze - dt); return; }
        if (!p.q) { p.gapT -= dt; if (p.gapT <= 0) newQ(p); return; }
        p.qT += dt;
        var sx = p.rx.step(inp.left, inp.right, inp.x, dt), sy = p.ry.step(inp.down, inp.up, -inp.y, dt);
        if (sx || sy) {
          var nx = Math.max(-5, Math.min(5, p.cx + sx)), ny = Math.max(-5, Math.min(5, p.cy + sy));
          if (nx !== p.cx || ny !== p.cy) { p.cx = nx; p.cy = ny; SJ.sfx('move'); }
        }
        if (inp.aPressed) {
          var q = p.q, at = [p.cx, p.cy], bonus = st.speedBonus(i);
          p.shot = { x: X(p.cx), y: Y(p.cy), t: 0.25 };
          if (same(at, q.a)) {
            SJ.award(p, 10 + bonus, { x: X(p.cx), y: Y(p.cy) - 30, color: '#ff4fd8', perfect: bonus >= 7, label: bonus ? '⚡' : '', size: 36 });
            p.aliens = p.aliens.filter(function (a) { return !same(a.p, q.a); });
            p.gapT = NEXT; p.q = null;
          } else {
            SJ.oops(p);
            p.reveal = { text: SJ.gridText(q, lang) + ' → ' + SJ.pt(q.a), t: FREEZE + 0.6 };
            p.flash = { p: q.a, t: FREEZE + 0.6 };
            p.freeze = FREEZE; p.gapT = 0.1; p.q = null;
          }
        }
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, lvl = st.level(), nums = lvl < 3;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      ctx.fillStyle = 'rgba(6,10,23,0.92)'; ctx.fillRect(0, 80, SJ.VW, 120);
      SJ.fitText(ctx, SJ.t(lang, 'gridTask'), 400, 106, 740, 24, '#8391b8', 'center', '600');
      var order = p.q ? SJ.gridText(p.q, lang) : (p.reveal ? '' : '…');
      if (order) SJ.UI.glowText(ctx, order, 400, 156, 40, '#ff4fd8', 'center', '800', 10);
      // grid
      ctx.fillStyle = 'rgba(8,14,32,0.85)'; ctx.fillRect(X(-5) - 30, Y(5) - 30, CELL * 10 + 60, CELL * 10 + 60);
      ctx.strokeStyle = 'rgba(120,160,230,0.22)'; ctx.lineWidth = 1; ctx.beginPath();
      for (var g = -5; g <= 5; g++) { ctx.moveTo(X(g), Y(5)); ctx.lineTo(X(g), Y(-5)); ctx.moveTo(X(-5), Y(g)); ctx.lineTo(X(5), Y(g)); }
      ctx.stroke();
      ctx.strokeStyle = '#cfe0ff'; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(X(-5) - 22, Y(0)); ctx.lineTo(X(5) + 22, Y(0)); ctx.moveTo(X(0), Y(-5) - 22); ctx.lineTo(X(0), Y(5) + 22); ctx.stroke();
      ctx.fillStyle = '#cfe0ff'; ctx.beginPath();
      ctx.moveTo(X(5) + 28, Y(0)); ctx.lineTo(X(5) + 14, Y(0) - 8); ctx.lineTo(X(5) + 14, Y(0) + 8); ctx.closePath();
      ctx.moveTo(X(0), Y(5) - 28); ctx.lineTo(X(0) - 8, Y(5) - 14); ctx.lineTo(X(0) + 8, Y(5) - 14); ctx.closePath(); ctx.fill();
      SJ.text(ctx, 'x', X(5) + 18, Y(0) + 22, 22, '#cfe0ff', 'center', '700');
      SJ.text(ctx, 'y', X(0) + 20, Y(5) - 18, 22, '#cfe0ff', 'center', '700');
      SJ.text(ctx, 'O', X(0) - 14, Y(0) + 16, 18, '#cfe0ff', 'center', '700');
      if (nums) for (var k = -5; k <= 5; k++) {
        if (!k) continue;
        var lab = k < 0 ? SJ.MINUS + (-k) : String(k);
        SJ.text(ctx, lab, X(k), Y(0) + 18, 16, '#8391b8', 'center', '600');
        SJ.text(ctx, lab, X(0) - 16, Y(k), 16, '#8391b8', 'right', '600');
      }
      // aliens
      p.aliens.forEach(function (a) {
        var ax = X(a.p[0]), ay = Y(a.p[1]) + Math.sin(t * 3 + a.bob) * 3;
        ctx.fillStyle = 'rgba(255,79,216,0.18)'; ctx.beginPath(); ctx.arc(ax, ay, 24, 0, Math.PI * 2); ctx.fill();
        SJ.emoji(ctx, '👾', ax, ay, 36);
      });
      if (p.flash) {
        var fx = X(p.flash.p[0]), fy = Y(p.flash.p[1]);
        ctx.strokeStyle = Math.sin(t * 20) > 0 ? '#a3ff4f' : 'rgba(163,255,79,0.3)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(fx, fy, 30, 0, Math.PI * 2); ctx.stroke();
      }
      // laser
      if (p.shot) {
        ctx.globalAlpha = p.shot.t / 0.25; ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(400, 900); ctx.lineTo(p.shot.x, p.shot.y); ctx.stroke(); ctx.globalAlpha = 1;
      }
      // crosshair
      if (p.q || p.freeze > 0) {
        ctx.save(); ctx.shadowColor = '#3be8ff'; ctx.shadowBlur = 12; ctx.strokeStyle = '#3be8ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.vx, p.vy, 22, 0, Math.PI * 2);
        ctx.moveTo(p.vx - 34, p.vy); ctx.lineTo(p.vx - 12, p.vy); ctx.moveTo(p.vx + 12, p.vy); ctx.lineTo(p.vx + 34, p.vy);
        ctx.moveTo(p.vx, p.vy - 34); ctx.lineTo(p.vx, p.vy - 12); ctx.moveTo(p.vx, p.vy + 12); ctx.lineTo(p.vx, p.vy + 34);
        ctx.stroke(); ctx.restore();
        if (st.practice(i) && p.q) {
          var lx = p.vx + (p.cx >= 3 ? -70 : 70), ly = p.vy - 36;
          ctx.fillStyle = 'rgba(6,10,23,0.85)'; SJ.UI.roundRect(ctx, lx - 52, ly - 18, 104, 36, 10); ctx.fill();
          SJ.text(ctx, SJ.pt([p.cx, p.cy]), lx, ly, 22, '#3be8ff', 'center', '800');
        }
      }
      if (p.q) {
        var sb = st.speedBonus(i);
        SJ.text(ctx, '⚡+' + sb, 760, 230, 24, '#ffc94a', 'right', '800');
      }
      if (!nums) SJ.fitText(ctx, SJ.t(lang, 'gridNoNums'), 400, 885, 740, 20, '#ffc94a', 'center', '600');
      else if (st.practice(i)) SJ.fitText(ctx, SJ.t(lang, 'gridPractice'), 400, 885, 740, 20, '#8391b8', 'center', '600');
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 60, 210, SJ.VW - 120, 70, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 400, 245, SJ.VW - 160, 34, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
