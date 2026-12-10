// Look of the game: dark "science lab" theme, neon line icons, rank colours.
// Used by main.js (menu, intro, side panels, results) and by the stages.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
SJ.UI = (function () {
  var C = {
    bg: '#060a17', bg2: '#0d1530', panel: 'rgba(14,22,46,0.88)', line: 'rgba(80,120,200,0.18)',
    cyan: '#3be8ff', mag: '#ff4fd8', lime: '#a3ff4f', amber: '#ffc94a', red: '#ff5468',
    text: '#e8f1ff', dim: '#8391b8'
  };
  var RANK_COLOR = { S: '#ffd84a', A: '#3be8ff', B: '#a3ff4f', C: '#9aa5c4' };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // Dark background with a faint grid and a slow scan line.
  function grid(ctx, x, y, w, h, t, step) {
    var g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, C.bg2); g.addColorStop(1, C.bg);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    step = step || 48;
    ctx.strokeStyle = C.line; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var gx = x + ((t * 6) % step); gx < x + w; gx += step) { ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); }
    for (var gy = y; gy < y + h; gy += step) { ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); }
    ctx.stroke();
    var sy = y + ((t * 60) % h);
    var sg = ctx.createLinearGradient(0, sy - 40, 0, sy);
    sg.addColorStop(0, 'rgba(59,232,255,0)'); sg.addColorStop(1, 'rgba(59,232,255,0.06)');
    ctx.fillStyle = sg; ctx.fillRect(x, sy - 40, w, 40);
  }

  function glowText(ctx, str, x, y, size, color, align, weight, blur) {
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = blur === undefined ? size * 0.45 : blur;
    SJ.text(ctx, str, x, y, size, color, align, weight);
    ctx.restore();
  }

  // Neon line icon for a stage, centred at (x, y), about s pixels wide.
  function icon(ctx, key, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s / 100, s / 100);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = 14;
    ctx.beginPath();
    if (key === 'vertebrate' || key === 'stage1') {              // fish skeleton: backbone + ribs
      ctx.moveTo(-30, 0); ctx.lineTo(28, 0);
      for (var k = -18; k <= 16; k += 11) { ctx.moveTo(k, 0); ctx.lineTo(k + 6, -18); ctx.moveTo(k, 0); ctx.lineTo(k + 6, 18); }
      ctx.moveTo(-30, 0); ctx.lineTo(-46, -16); ctx.lineTo(-46, 16); ctx.closePath();
      ctx.moveTo(50, 0); ctx.arc(38, 0, 12, 0, Math.PI * 2);
      ctx.stroke(); ctx.beginPath(); ctx.arc(42, -3, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'water') {                                // thermometer + steam
      roundRect(ctx, -12, -44, 24, 64, 12); ctx.moveTo(10, 30); ctx.arc(0, 32, 14, 0, Math.PI * 2);
      ctx.stroke(); ctx.beginPath(); ctx.arc(0, 32, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-3, -10, 6, 40);
      ctx.beginPath();
      for (var w = 0; w < 3; w++) { var wx = 28 + w * 12; ctx.moveTo(wx, 20); ctx.bezierCurveTo(wx - 8, 8, wx + 8, -4, wx, -16); }
      ctx.stroke();
    } else if (key === 'neutral' || key === 'stage2') {          // conical flask + a drop
      ctx.moveTo(-10, -30); ctx.lineTo(-10, -8); ctx.lineTo(-34, 36); ctx.lineTo(34, 36); ctx.lineTo(10, -8); ctx.lineTo(10, -30);
      ctx.moveTo(-16, -30); ctx.lineTo(16, -30); ctx.moveTo(-24, 18); ctx.lineTo(24, 18);
      ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -56); ctx.quadraticCurveTo(8, -44, 0, -40); ctx.quadraticCurveTo(-8, -44, 0, -56); ctx.fill();
    } else if (key === 'stage3') {                               // mirror, normal, incident + reflected ray
      ctx.moveTo(-40, 34); ctx.lineTo(40, 34); ctx.stroke();
      ctx.beginPath(); ctx.setLineDash([6, 7]); ctx.lineWidth = 3; ctx.moveTo(0, 30); ctx.lineTo(0, -40); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.lineWidth = 5; ctx.moveTo(-40, -34); ctx.lineTo(0, 30); ctx.lineTo(40, -34);
      ctx.moveTo(40, -34); ctx.lineTo(26, -30); ctx.moveTo(40, -34); ctx.lineTo(38, -20); ctx.stroke();
    } else if (key === 'rocket') {                               // rocket outline
      ctx.moveTo(0, -48); ctx.quadraticCurveTo(22, -26, 16, 22); ctx.lineTo(-16, 22); ctx.quadraticCurveTo(-22, -26, 0, -48);
      ctx.moveTo(-16, 6); ctx.lineTo(-30, 30); ctx.lineTo(-16, 26); ctx.moveTo(16, 6); ctx.lineTo(30, 30); ctx.lineTo(16, 26);
      ctx.moveTo(8, -12); ctx.arc(0, -12, 8, 0, Math.PI * 2);
      ctx.moveTo(-8, 30); ctx.lineTo(0, 46); ctx.lineTo(8, 30); ctx.stroke();
    } else if (key === 'curling') {                              // curling stone sliding: body, handle, speed lines
      roundRect(ctx, -30, -4, 64, 38, 17);
      ctx.moveTo(-12, -4); ctx.lineTo(-12, -22); ctx.lineTo(22, -22);
      ctx.moveTo(-60, 4); ctx.lineTo(-42, 4); ctx.moveTo(-66, 18); ctx.lineTo(-44, 18); ctx.moveTo(-58, 32); ctx.lineTo(-42, 32);
      ctx.stroke();
    } else if (key === 'mPop') {                                 // a balloon on a string and a dart
      ctx.ellipse(-6, -14, 26, 32, 0, 0, Math.PI * 2);
      ctx.moveTo(-6, 18); ctx.quadraticCurveTo(-16, 32, -4, 46);
      ctx.moveTo(34, 46); ctx.lineTo(34, 2); ctx.moveTo(26, 12); ctx.lineTo(34, 0); ctx.lineTo(42, 12);
      ctx.stroke();
    } else if (key === 'eMemory') {                              // two cards, one turned over
      roundRect(ctx, -46, -34, 40, 56, 8); ctx.stroke();            // (roundRect starts a new path: stroke each one)
      roundRect(ctx, 6, -22, 40, 56, 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-34, -10); ctx.lineTo(-18, -10); ctx.moveTo(-34, 2); ctx.lineTo(-22, 2);
      ctx.moveTo(35, 6); ctx.arc(26, 6, 9, 0, Math.PI * 2); ctx.stroke();
    } else if (key === 'mCatch') {                               // a basket catching a falling number
      ctx.moveTo(-40, 8); ctx.lineTo(40, 8); ctx.lineTo(30, 44); ctx.lineTo(-30, 44); ctx.closePath();
      ctx.moveTo(14, -30); ctx.arc(0, -30, 14, 0, Math.PI * 2);
      ctx.moveTo(0, -10); ctx.lineTo(0, -2);
      ctx.stroke();
    } else if (key === 'eHunt') {                                // letter tiles on a grid, a path between them
      roundRect(ctx, -46, -40, 34, 34, 6); ctx.stroke(); roundRect(ctx, 12, -40, 34, 34, 6); ctx.stroke(); roundRect(ctx, 12, 12, 34, 34, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, -23); ctx.lineTo(12, -23); ctx.moveTo(29, -6); ctx.lineTo(29, 12);
      ctx.moveTo(-36, -30); ctx.lineTo(-29, -14); ctx.lineTo(-22, -30);
      ctx.stroke();
    } else if (key === 'subj_math') {                            // + − × ÷
      ctx.moveTo(-40, -22); ctx.lineTo(-8, -22); ctx.moveTo(-24, -38); ctx.lineTo(-24, -6);
      ctx.moveTo(8, -22); ctx.lineTo(40, -22);
      ctx.moveTo(-36, 10); ctx.lineTo(-12, 34); ctx.moveTo(-12, 10); ctx.lineTo(-36, 34);
      ctx.moveTo(8, 22); ctx.lineTo(40, 22); ctx.stroke();
      ctx.beginPath(); ctx.arc(24, 10, 4, 0, Math.PI * 2); ctx.arc(24, 34, 4, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'subj_eng') {                             // the letters A and b
      ctx.moveTo(-44, 36); ctx.lineTo(-20, -36); ctx.lineTo(4, 36); ctx.moveTo(-34, 10); ctx.lineTo(-6, 10);
      ctx.moveTo(18, -36); ctx.lineTo(18, 36); ctx.moveTo(46, 18); ctx.arc(32, 18, 14, 0, Math.PI * 2); ctx.stroke();
    } else if (key === 'mKart') {                                // a go-kart from the side: body, driver, 2 wheels
      ctx.moveTo(-44, 14); ctx.lineTo(-38, -2); ctx.lineTo(-8, -2); ctx.lineTo(4, -14); ctx.lineTo(20, -14); ctx.lineTo(30, -2);
      ctx.lineTo(44, 2); ctx.lineTo(46, 14); ctx.closePath();
      ctx.moveTo(6, -24); ctx.arc(0, -24, 6, 0, Math.PI * 2);
      ctx.moveTo(-14, 22); ctx.arc(-24, 22, 10, 0, Math.PI * 2); ctx.moveTo(40, 22); ctx.arc(30, 22, 10, 0, Math.PI * 2);
      ctx.moveTo(-48, -14); ctx.lineTo(-60, -14); ctx.moveTo(-50, -4); ctx.lineTo(-64, -4); ctx.stroke();
    } else if (key === 'mGun') {                                 // a zombie face: X eyes and a stitched mouth
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.moveTo(-22, -16); ctx.lineTo(-10, -4); ctx.moveTo(-10, -16); ctx.lineTo(-22, -4);
      ctx.moveTo(10, -16); ctx.lineTo(22, -4); ctx.moveTo(22, -16); ctx.lineTo(10, -4);
      ctx.moveTo(-20, 18); ctx.lineTo(20, 18);
      for (var zx = -14; zx <= 14; zx += 7) { ctx.moveTo(zx, 12); ctx.lineTo(zx, 24); }
      ctx.stroke();
    } else if (key === 'mDash') {                                // a road with a car and an "x"
      ctx.moveTo(-42, -46); ctx.lineTo(-42, 46); ctx.moveTo(42, -46); ctx.lineTo(42, 46); ctx.stroke();
      ctx.beginPath(); ctx.setLineDash([8, 8]); ctx.moveTo(0, -46); ctx.lineTo(0, 46); ctx.stroke(); ctx.setLineDash([]);
      roundRect(ctx, -32, 4, 26, 40, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -36); ctx.lineTo(34, -8); ctx.moveTo(34, -36); ctx.lineTo(10, -8); ctx.stroke();
    } else if (key === 'mHiLo') {                                // two cards with ▲ / ▼
      roundRect(ctx, -48, -34, 40, 60, 7); ctx.stroke(); roundRect(ctx, 8, -34, 40, 60, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-28, -14); ctx.lineTo(-20, 0); ctx.closePath();
      ctx.moveTo(20, -10); ctx.lineTo(28, 4); ctx.lineTo(36, -10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-28, 40); ctx.lineTo(28, 40); ctx.stroke();
    } else if (key === 'm24') {                                  // two playing cards with "24"
      ctx.save(); ctx.rotate(-0.22); roundRect(ctx, -44, -40, 52, 74, 8); ctx.stroke(); ctx.restore();
      ctx.beginPath(); roundRect(ctx, -12, -36, 56, 78, 8); ctx.stroke();
      ctx.font = '800 30px ' + (SJ.FONT || 'sans-serif'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('24', 16, 4);
    } else if (key === 'eWhack') {                               // a mallet over a hole
      ctx.save(); ctx.translate(26, -34); ctx.rotate(0.6); roundRect(ctx, -24, -13, 48, 26, 6); ctx.stroke(); ctx.restore();   // the head
      ctx.beginPath(); ctx.ellipse(-4, 32, 42, 12, 0, 0, Math.PI * 2);
      ctx.moveTo(-8, 18); ctx.lineTo(20, -26);                                              // the handle
      ctx.moveTo(-44, -6); ctx.lineTo(-32, -1); ctx.moveTo(-48, 10); ctx.lineTo(-35, 10); ctx.moveTo(-40, -20); ctx.lineTo(-29, -11);
      ctx.stroke();
    } else if (key === 'eVerb') {                                // speech bubble with a blank
      roundRect(ctx, -44, -36, 88, 56, 12); ctx.moveTo(-20, 20); ctx.lineTo(-28, 40); ctx.lineTo(-4, 20);
      ctx.moveTo(-30, -16); ctx.lineTo(30, -16); ctx.moveTo(-30, 2); ctx.lineTo(-8, 2); ctx.stroke();
      ctx.beginPath(); ctx.setLineDash([5, 5]); ctx.moveTo(2, 2); ctx.lineTo(30, 2); ctx.stroke(); ctx.setLineDash([]);
    } else if (key === 'eSnake') {                               // snake + a letter
      ctx.moveTo(-46, 30); ctx.bezierCurveTo(-30, 0, -10, 50, 4, 16); ctx.bezierCurveTo(14, -6, 24, -10, 30, -20); ctx.stroke();
      ctx.beginPath(); ctx.arc(34, -24, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-40, -14); ctx.lineTo(-30, -44); ctx.lineTo(-20, -14); ctx.moveTo(-36, -24); ctx.lineTo(-24, -24); ctx.stroke();
    } else if (key === 'eError') {                               // magnifying glass over a cross
      ctx.moveTo(18, -8); ctx.arc(-6, -8, 24, 0, Math.PI * 2); ctx.moveTo(11, 9); ctx.lineTo(38, 36);
      ctx.moveTo(-16, -18); ctx.lineTo(4, 2); ctx.moveTo(4, -18); ctx.lineTo(-16, 2); ctx.stroke();
    } else {                                                     // atom (logo / science tab / other stages)
      ctx.ellipse(0, 0, 44, 16, 0, 0, Math.PI * 2);
      ctx.moveTo(22, 38); ctx.ellipse(0, 0, 44, 16, Math.PI / 3, 0, Math.PI * 2);
      ctx.moveTo(22, -38); ctx.ellipse(0, 0, 44, 16, -Math.PI / 3, 0, Math.PI * 2);
      ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  return { C: C, RANK_COLOR: RANK_COLOR, roundRect: roundRect, grid: grid, glowText: glowText, icon: icon };
})();

// Game-feel effects shared by every stage: sparks, screen shake and a colour flash.
// Stages call SJ.FX.burst(x, y, colour) in their own 800 x 900 coordinates; main.js updates and draws them.
SJ.FX = (function () {
  var parts = [], shakeT = 0, shakeA = 0, flashT = 0, flashC = '#fff', low = false, MAX = 260;
  function burst(x, y, color, n) {
    n = low ? Math.ceil((n || 20) / 3) : (n || 20);
    for (var i = 0; i < n && parts.length < MAX; i++) {
      var a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 380;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, t: 0,
                   life: 0.45 + Math.random() * 0.5, s: 4 + Math.random() * 6, c: color || '#a3ff4f' });
    }
  }
  function shake(a) { shakeA = Math.max(shakeA * (shakeT > 0 ? 1 : 0), a || 8); shakeT = 0.28; }
  function flash(color) { flashC = color || '#fff'; flashT = 0.22; }
  function update(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.t += dt; p.vy += 700 * dt; p.vx *= 0.98; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t >= p.life) parts.splice(i, 1);
    }
    shakeT = Math.max(0, shakeT - dt); flashT = Math.max(0, flashT - dt);
  }
  function draw(ctx) {
    parts.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
      ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    });
    if (flashT > 0) { ctx.globalAlpha = flashT / 0.22 * 0.35; ctx.fillStyle = flashC; ctx.fillRect(0, 0, SJ.curVW || SJ.VW || 800, SJ.VH || 900); }
    ctx.globalAlpha = 1;
  }
  function offset() {
    if (shakeT <= 0) return [0, 0];
    var k = shakeA * shakeT / 0.28;
    return [(Math.random() * 2 - 1) * k, (Math.random() * 2 - 1) * k];
  }
  return { burst: burst, shake: shake, flash: flash, update: update, draw: draw, offset: offset,
           clear: function () { parts = []; shakeT = 0; flashT = 0; },
           setLow: function (v) { low = !!v; }, count: function () { return parts.length; } };
})();
