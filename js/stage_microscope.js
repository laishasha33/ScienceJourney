// 使用顯微鏡（中一）— Unit 4: Cells and the microscope.
// A slide is out of focus. ↑↓ turns the coarse adjustment knob (粗調節器); the picture gets sharper
// near the right position (watch the sharpness bar). Press A when it is sharp: +10 and its name appears.
// Pressing A while blurry: no points lost; "Not in focus yet!" and a 1 s pause.
// Performance: each slide's 5 blur levels are drawn ONCE into small off-screen canvases the first time
// that slide is shown; every frame just picks one (no per-frame blur on a weak computer).
(function (SJ) {
  // KNOB_SPEED / SHARP tuned for a D-pad or arrow keys (on/off, no half-push): a short tap moves ~0.04,
  // so the sharp band (±0.06) can't be skipped over by accident.
  var CX = 380, CY = 480, R = 250, FREEZE = 1.0, GOT = 1.0, KNOB_SPEED = 0.4, SHARP = 0.06;
  var BLUR_PX = [0, 3, 7, 12, 18];
  var cache = {};

  // How blurry (0 = sharp .. 4 = very blurry) for a focus distance d = |focus - target|.
  SJ.scopeBlurLevel = function (d) {
    if (d < SHARP) return 0;
    if (d < 0.12) return 1;
    if (d < 0.22) return 2;
    if (d < 0.35) return 3;
    return 4;
  };

  // ── Drawing the specimens (400 x 400, seeded so they look the same every time) ──
  function blob(ctx, r, x, y, rad, pts) {
    ctx.beginPath();
    for (var k = 0; k <= pts; k++) {
      var a = (k / pts) * Math.PI * 2, rr = rad * (0.75 + r() * 0.5);
      if (k === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  var PAINT = {
    cheek: function (ctx, r) {
      ctx.fillStyle = '#f8f0e3'; ctx.fillRect(0, 0, 400, 400);
      for (var gx = 0; gx < 3; gx++) for (var gy = 0; gy < 3; gy++) {
        var x = 70 + gx * 130 + (r() - 0.5) * 40, y = 70 + gy * 130 + (r() - 0.5) * 40;
        blob(ctx, r, x, y, 58, 10); ctx.fillStyle = 'rgba(165,216,255,0.6)'; ctx.fill();
        ctx.strokeStyle = '#4c6ef5'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#364fc7'; ctx.beginPath(); ctx.arc(x + (r() - 0.5) * 16, y + (r() - 0.5) * 16, 10, 0, Math.PI * 2); ctx.fill();
      }
    },
    blood: function (ctx, r) {
      ctx.fillStyle = '#fff0f0'; ctx.fillRect(0, 0, 400, 400);
      for (var k = 0; k < 38; k++) {
        var x = r() * 400, y = r() * 400;
        ctx.fillStyle = '#e03131'; ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff8787'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
      }
    },
    plant: function (ctx, r) {
      ctx.fillStyle = '#2b8a3e'; ctx.fillRect(0, 0, 400, 400);
      for (var row = 0; row < 6; row++) for (var col = -1; col < 5; col++) {
        var w = 100, h = 70, x = col * w + (row % 2) * 50, y = row * h;
        ctx.fillStyle = '#d3f9d8'; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
        ctx.fillStyle = '#37b24d';
        for (var c = 0; c < 7; c++) {
          var side = c % 4, px = side < 2 ? x + 12 + r() * (w - 24) : (side === 2 ? x + 12 : x + w - 12);
          var py = side === 0 ? y + 12 : side === 1 ? y + h - 12 : y + 12 + r() * (h - 24);
          ctx.beginPath(); ctx.ellipse(px, py, 7, 4, r() * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#868e96'; ctx.beginPath(); ctx.arc(x + w * 0.5, y + h * 0.5, 7, 0, Math.PI * 2); ctx.fill();
      }
    },
    nerve: function (ctx, r) {
      ctx.fillStyle = '#f3f0ff'; ctx.fillRect(0, 0, 400, 400);
      ctx.strokeStyle = '#7048e8'; ctx.lineCap = 'round';
      function branch(x, y, a, len, w) {
        if (len < 14) return;
        var x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
        branch(x2, y2, a - 0.5 + r() * 0.3, len * 0.65, w * 0.7);
        branch(x2, y2, a + 0.5 - r() * 0.3, len * 0.65, w * 0.7);
      }
      for (var k = 0; k < 6; k++) branch(150, 150, Math.PI * 0.6 + k * 0.55, 60, 7);
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(150, 150);                        // axon
      ctx.bezierCurveTo(230, 200, 260, 300, 360, 350); ctx.stroke();
      branch(360, 350, 0.3, 30, 5); branch(360, 350, 1.2, 30, 5);
      ctx.fillStyle = '#9775fa'; ctx.beginPath(); ctx.arc(150, 150, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3b2f7a'; ctx.beginPath(); ctx.arc(150, 150, 14, 0, Math.PI * 2); ctx.fill();
    },
    bacteria: function (ctx, r) {
      ctx.fillStyle = '#fff9db'; ctx.fillRect(0, 0, 400, 400);
      ctx.fillStyle = '#ae3ec9';
      for (var k = 0; k < 45; k++) {
        ctx.save(); ctx.translate(r() * 400, r() * 400); ctx.rotate(r() * Math.PI);
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  };

  function levels(id) {
    if (cache[id]) return cache[id];
    var base = document.createElement('canvas'); base.width = base.height = 400;
    PAINT[id](base.getContext('2d'), SJ.rng(id.length * 7919 + 13));
    cache[id] = BLUR_PX.map(function (px) {
      if (px === 0) return base;
      var c = document.createElement('canvas'); c.width = c.height = 400;
      var cx = c.getContext('2d');
      cx.filter = 'blur(' + px + 'px)';
      cx.drawImage(base, 0, 0);
      return c;
    });
    return cache[id];
  }

  SJ.makeScope = function (seed, n, lang, duration) {
    var seq = SJ.shuffleSeq(SJ.SPECIMENS, 60, seed);
    var r = SJ.rng(seed ^ 0x5c09e);
    function newTarget(f) {                                       // far enough from the current focus
      var t;
      do { t = 0.1 + r() * 0.8; } while (Math.abs(t - f) < 0.35);
      return t;
    }
    var P = [];
    for (var i = 0; i < n; i++) P.push({ f: 0.5, t: 0, idx: 0, phase: 'focus', timer: 0, freeze: 0,
                                         reveal: null, score: 0, pop: new SJ.Popups() });
    P.forEach(function (p) { p.t = newTarget(p.f); });
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.spec = function (i) { return seq[P[i].idx % seq.length]; };

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.freeze > 0) { p.freeze = Math.max(0, p.freeze - dt); return; }
        if (p.phase === 'got') {
          p.timer -= dt;
          if (p.timer <= 0) { p.idx++; p.phase = 'focus'; p.t = newTarget(p.f); }
          return;
        }
        p.f = Math.max(0, Math.min(1, p.f - inp.y * KNOB_SPEED * dt));    // stick up = turn the knob up
        if (inp.aPressed) {
          if (Math.abs(p.f - p.t) < SHARP) {
            p.score += 10; p.phase = 'got'; p.timer = GOT;
            p.reveal = { text: '✓ ' + seq[p.idx % seq.length][lang], ok: true, t: GOT };
            p.pop.add('+10 📸', CX, CY - 60, '#7CFC7C', 44);
          } else {
            p.freeze = FREEZE;
            p.reveal = { text: SJ.t(lang, 'notFocused'), ok: false, t: FREEZE };
            p.pop.add('✗', CX, CY - 60, '#ff6b6b', 48);
          }
        }
      });
    };

    st.draw = function (ctx, i) {
      var p = P[i], d = Math.abs(p.f - p.t), lvl = SJ.scopeBlurLevel(d);
      ctx.fillStyle = '#212529'; ctx.fillRect(0, 0, SJ.VW, SJ.VH);
      // the view through the eyepiece
      ctx.save();
      ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(levels(st.spec(i).id)[lvl], CX - R, CY - R, R * 2, R * 2);
      ctx.restore();
      ctx.strokeStyle = '#495057'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.stroke();
      // sharpness bar (left)
      var sharp = Math.max(0, 1 - d / 0.5);
      ctx.fillStyle = '#495057'; ctx.fillRect(40, 280, 34, 400);
      ctx.fillStyle = lvl === 0 ? '#51cf66' : '#fab005'; ctx.fillRect(44, 676 - 392 * sharp, 26, 392 * sharp);
      SJ.text(ctx, SJ.t(lang, 'sharp'), 57, 260, 20, '#fff');
      // coarse adjustment knob (right), turns with the focus
      var kx = 720, ky = CY;
      ctx.fillStyle = '#adb5bd'; ctx.beginPath(); ctx.arc(kx, ky, 46, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#495057'; ctx.lineWidth = 4;
      for (var k = 0; k < 8; k++) {
        var a = p.f * Math.PI * 6 + k * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(kx + Math.cos(a) * 20, ky + Math.sin(a) * 20); ctx.lineTo(kx + Math.cos(a) * 44, ky + Math.sin(a) * 44); ctx.stroke();
      }
      SJ.text(ctx, '↑', kx, ky - 72, 30, '#fff'); SJ.text(ctx, '↓', kx, ky + 72, 30, '#fff');
      ctx.font = '700 20px ' + SJ.FONT;
      SJ.wrap(ctx, SJ.t(lang, 'knob'), 130).forEach(function (ln, k) { SJ.text(ctx, ln, kx, ky + 110 + k * 24, 20, '#fff'); });
      if (lvl === 0 && p.phase === 'focus') SJ.fitText(ctx, '📸 ' + SJ.tA(lang, 'snap'), CX, CY + R + 30, 560, 26, '#51cf66');
      // hint at the bottom
      ctx.font = '500 22px ' + SJ.FONT;
      SJ.wrap(ctx, SJ.t(lang, 'hintScope'), 720).forEach(function (ln, k) { SJ.text(ctx, ln, 400, 830 + k * 28, 22, '#ffd166', 'center', '500'); });
      if (p.reveal) {
        ctx.fillStyle = p.reveal.ok ? 'rgba(47,158,68,0.95)' : 'rgba(201,42,42,0.95)';
        ctx.fillRect(60, 100, SJ.VW - 120, 80);
        SJ.fitText(ctx, p.reveal.text, 400, 140, SJ.VW - 150, 36, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
