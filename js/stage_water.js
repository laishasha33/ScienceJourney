// 水的三態（中一）— Unit 2: heating-curve lab.
// → heat, ← cool (the longer you hold, the faster the temperature changes), A = submit the sample.
// Tasks: reach a STATE (冰 / 水 / 水汽), or a STATE + TEMPERATURE (within ±5 °C; within ±2 °C = precise, +20).
// Real physics from the textbook graph: at 0 °C (melting point) and 100 °C (boiling point) the temperature
// STAYS PUT while the state changes; you must keep heating (or cooling) to finish the change.
// A live temperature–time graph shows those flat parts. Wrong submit: no points lost, 1 s pause, the game
// shows "now" vs "target".
(function (SJ) {
  var RATE_MIN = 15, RATE_MAX = 70, RAMP = 0.9, CHANGE = 0.6, TMIN = -30, TMAX = 130, FREEZE = 1.0;
  var STATE_KEYS = ['ice', 'liquid', 'vapour'];
  var STATE_COLOR = ['#9be7ff', '#3b8bff', '#e8f1ff'];

  // Move the sample's temperature. b = {T, s, prog, hold, dir}; dir = +1 heat, -1 cool, 0 nothing.
  // Returns 'melt' | 'freeze' | 'boil' | 'condense' when the state changes, otherwise null.
  SJ.waterHeat = function (b, dir, dt) {
    if (dir !== b.dir) { b.dir = dir; b.hold = 0; b.prog = 0; }   // changing direction cancels a half-done change
    if (!dir) return null;
    b.hold += dt;
    var rate = RATE_MIN + (RATE_MAX - RATE_MIN) * Math.min(1, b.hold / RAMP);
    if (dir > 0) {
      if ((b.s === 0 && b.T >= 0) || (b.s === 1 && b.T >= 100)) {   // at the melting / boiling point
        b.prog += dt / CHANGE;
        if (b.prog >= 1) { b.prog = 0; b.s++; return b.s === 1 ? 'melt' : 'boil'; }
        return null;
      }
      var up = b.T + rate * dt;
      if (b.s === 0 && up > 0) up = 0;
      if (b.s === 1 && up > 100) up = 100;
      b.T = Math.min(TMAX, up);
    } else {
      if ((b.s === 2 && b.T <= 100) || (b.s === 1 && b.T <= 0)) {    // at the condensing / freezing point
        b.prog += dt / CHANGE;
        if (b.prog >= 1) { b.prog = 0; b.s--; return b.s === 1 ? 'condense' : 'freeze'; }
        return null;
      }
      var down = b.T - rate * dt;
      if (b.s === 2 && down < 100) down = 100;
      if (b.s === 1 && down < 0) down = 0;
      b.T = Math.max(TMIN, down);
    }
    return null;
  };

  // Is the sample right for the task? Returns 0 (no), 1 (yes) or 2 (precise).
  SJ.waterCheck = function (b, task) {
    if (b.s !== task.s) return 0;
    if (task.T === undefined) return 1;
    var d = Math.abs(b.T - task.T);
    return d <= 2 ? 2 : (d <= 5 ? 1 : 0);
  };

  SJ.makeWater = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x3a7e);
    function newTask(b) {
      var t;
      if (r() < 0.5) {                                   // a different state
        var s; do { s = Math.floor(r() * 3); } while (s === b.s);
        t = { s: s };
      } else {                                           // a state + temperature
        // never the current state AND temperature (at least 15 °C away); limited tries so it can never hang
        for (var tries = 0; tries < 40 && !t; tries++) {
          var band = r();
          var s2 = band < 0.6 ? 1 : (band < 0.8 ? 0 : 2);
          var T = s2 === 1 ? 10 + 5 * Math.floor(r() * 17) : (s2 === 0 ? -25 + 5 * Math.floor(r() * 5) : 105 + 5 * Math.floor(r() * 5));
          if (s2 !== b.s || Math.abs(T - b.T) >= 15) t = { s: s2, T: T };
        }
        if (!t) t = { s: b.s === 1 ? 2 : 1 };
      }
      return t;
    }
    var P = [];
    for (var i = 0; i < n; i++) {
      var b = { T: 20, s: 1, prog: 0, hold: 0, dir: 0 };
      P.push({ b: b, task: null, score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null,
               pop: new SJ.Popups(), hist: [], histT: 0 });
      P[i].task = newTask(b);
    }
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };

    function label(s, T) { return (T === undefined ? '' : Math.round(T) + '°C ') + SJ.t(lang, STATE_KEYS[s]); }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i], b = p.b;
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        var dir = 0;
        if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
        else dir = inp.x > 0.5 ? 1 : (inp.x < -0.5 ? -1 : 0);
        var change = SJ.waterHeat(b, dir, dt);
        if (change) p.pop.add(SJ.t(lang, change), 250, 300, dir > 0 ? '#ff9f43' : '#7fd8ff', 40);
        // graph samples
        p.histT += dt;
        if (p.histT >= 0.1) { p.histT = 0; p.hist.push({ T: b.T, s: b.s }); if (p.hist.length > 120) p.hist.shift(); }
        if (inp.aPressed && p.freeze <= 0) {
          var ok = SJ.waterCheck(b, p.task);
          if (ok) {
            p.streak++; p.wrongRow = 0;
            var pts = (ok === 2 ? 20 : 10) + SJ.comboBonus(p.streak);
            p.score += pts;
            p.pop.add('+' + pts + (ok === 2 ? ' ' + SJ.t(lang, 'precise') : ''), 400, 210, '#a3ff4f', 40);
            SJ.sfx(ok === 2 ? 'perfect' : 'ok', p.streak);
            p.task = newTask(b);
          } else {
            p.streak = 0; p.wrongRow++; p.freeze = FREEZE;
            p.reveal = { text: SJ.t(lang, 'now') + ' ' + label(b.s, b.T) + '  →  ' + SJ.t(lang, 'goal') + ' ' + label(p.task.s, p.task.T), t: FREEZE + 0.6 };
            SJ.sfx('bad');
          }
        }
      });
    };

    var GX = 70, GY = 660, GW = 660, GH = 190;                     // graph box
    function gy(T) { return GY + GH - (T - TMIN) / (TMAX - TMIN) * GH; }
    var TX = 610, TY0 = 240, TY1 = 570;                            // thermometer
    function ty(T) { return TY1 - (T - TMIN) / (TMAX - TMIN) * (TY1 - TY0); }

    function drawBeaker(ctx, p) {
      var b = p.b, x = 160, y = 290, w = 180, h = 230, t = st.elapsed;
      // contents
      ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y, w - 8, h - 4); ctx.clip();
      if (b.s === 0 || (b.s === 1 && b.dir < 0 && b.prog > 0)) {   // ice cubes
        ctx.globalAlpha = b.s === 0 ? 1 - (b.dir > 0 ? b.prog * 0.6 : 0) : b.prog;
        ctx.fillStyle = '#bdf0ff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        [[20, 160], [80, 165], [130, 158], [45, 110], [105, 112]].forEach(function (c) {
          SJ.UI.roundRect(ctx, x + c[0], y + c[1], 46, 46, 8); ctx.fill(); ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }
      if (b.s === 1 || (b.s === 0 && b.dir > 0 && b.prog > 0) || (b.s === 2 && b.dir < 0 && b.prog > 0)) {   // water
        var level = b.s === 1 ? 0.7 : 0.7 * b.prog;
        if (b.s === 1 && b.dir > 0 && b.prog > 0) level = 0.7 * (1 - b.prog * 0.5);
        var top = y + h - h * level;
        ctx.fillStyle = 'rgba(59,139,255,0.75)';
        ctx.beginPath(); ctx.moveTo(x, top);
        for (var k = 0; k <= w; k += 10) ctx.lineTo(x + k, top + Math.sin(t * 4 + k / 15) * 3);
        ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
        if (b.T > 70 && b.s === 1) {                               // bubbles when it gets hot
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          var nb = Math.round((b.T - 70) / 6);
          for (var q = 0; q < nb; q++) { var bx = x + 20 + ((q * 53) % (w - 40)), by = y + h - ((t * 120 + q * 37) % (h * level)); ctx.beginPath(); ctx.arc(bx, by, 4 + (q % 3), 0, Math.PI * 2); ctx.fill(); }
        }
      }
      ctx.restore();
      if (b.s === 2 || (b.s === 1 && b.dir > 0 && b.prog > 0)) {   // steam rising out of the beaker
        ctx.fillStyle = 'rgba(232,241,255,0.55)';
        for (var s = 0; s < 9; s++) {
          var sx = x + 30 + ((s * 41) % (w - 60)) + Math.sin(t * 2 + s) * 10, sy = y + h - 30 - ((t * 90 + s * 47) % (h + 60));
          ctx.beginPath(); ctx.arc(sx, sy, 14 + (s % 3) * 5, 0, Math.PI * 2); ctx.fill();
        }
      }
      // glass
      ctx.strokeStyle = 'rgba(220,235,255,0.9)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - 8, y - 10); ctx.lineTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y); ctx.stroke();
      // heater (flame) or cooler (ice bath) under the beaker
      var hx = x + w / 2, hy = y + h + 40;
      ctx.fillStyle = '#2a3558'; ctx.fillRect(x - 10, y + h + 70, w + 20, 14);
      if (b.dir > 0) {
        var fl = 34 + Math.sin(t * 30) * 6;
        ctx.save(); ctx.shadowColor = '#ff9f43'; ctx.shadowBlur = 25;
        ctx.fillStyle = '#4dabf7'; ctx.beginPath(); ctx.moveTo(hx - 16, hy + 26); ctx.quadraticCurveTo(hx, hy - fl, hx + 16, hy + 26); ctx.fill();
        ctx.fillStyle = '#ff9f43'; ctx.beginPath(); ctx.moveTo(hx - 9, hy + 26); ctx.quadraticCurveTo(hx, hy - fl * 0.6, hx + 9, hy + 26); ctx.fill();
        ctx.restore();
        SJ.text(ctx, SJ.t(lang, 'heat'), hx + 120, hy + 10, 26, '#ff9f43');
      } else if (b.dir < 0) {
        ctx.save(); ctx.shadowColor = '#7fd8ff'; ctx.shadowBlur = 20; ctx.strokeStyle = '#7fd8ff'; ctx.lineWidth = 4;
        for (var c = -1; c <= 1; c++) {
          var cx = hx + c * 50, cy = hy + 10;
          for (var a = 0; a < 3; a++) { var an = a * Math.PI / 3; ctx.beginPath(); ctx.moveTo(cx - Math.cos(an) * 16, cy - Math.sin(an) * 16); ctx.lineTo(cx + Math.cos(an) * 16, cy + Math.sin(an) * 16); ctx.stroke(); }
        }
        ctx.restore();
        SJ.text(ctx, SJ.t(lang, 'cool'), hx + 120, hy + 10, 26, '#7fd8ff');
      }
    }

    st.draw = function (ctx, i) {
      var p = P[i], b = p.b, task = p.task;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, st.elapsed, 50);
      // task card
      ctx.fillStyle = 'rgba(6,10,23,0.9)'; ctx.fillRect(0, 80, SJ.VW, 100);
      SJ.text(ctx, SJ.t(lang, 'task'), 90, 130, 26, '#8391b8');
      var goal = task.T === undefined ? SJ.t(lang, 'makeIt') + ' ' + SJ.t(lang, STATE_KEYS[task.s]) : label(task.s, task.T) + '  ±5°C';
      SJ.UI.glowText(ctx, goal, 440, 128, 46, STATE_COLOR[task.s] === '#e8f1ff' ? '#ffffff' : STATE_COLOR[task.s]);
      drawBeaker(ctx, p);
      // thermometer
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; SJ.UI.roundRect(ctx, TX - 14, TY0 - 14, 28, TY1 - TY0 + 28, 14); ctx.fill();
      ctx.fillStyle = '#ff5468'; ctx.fillRect(TX - 6, ty(b.T), 12, TY1 - ty(b.T) + 10);
      ctx.beginPath(); ctx.arc(TX, TY1 + 22, 20, 0, Math.PI * 2); ctx.fill();
      [[0, 'mp'], [100, 'bp']].forEach(function (m) {
        ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(TX - 26, ty(m[0])); ctx.lineTo(TX + 26, ty(m[0])); ctx.stroke();
        SJ.text(ctx, m[0] + '°C', TX + 34, ty(m[0]) - 12, 20, '#ffc94a', 'left');
        SJ.text(ctx, SJ.t(lang, m[1]), TX + 34, ty(m[0]) + 12, 18, '#ffc94a', 'left', '500');
      });
      SJ.UI.glowText(ctx, Math.round(b.T) + '°C', 470, 250, 44, '#ffffff', 'center', '800', 10);
      SJ.fitText(ctx, SJ.t(lang, STATE_KEYS[b.s]), 470, 296, 150, 30, STATE_COLOR[b.s]);
      // temperature–time graph (last 12 s)
      ctx.fillStyle = 'rgba(6,10,23,0.8)'; ctx.fillRect(GX - 50, GY - 34, GW + 70, GH + 60);
      SJ.text(ctx, SJ.t(lang, 'graph'), GX + GW / 2, GY - 16, 20, '#8391b8', 'center', '500');
      ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,201,74,0.6)'; ctx.lineWidth = 2;
      [0, 100].forEach(function (T) { ctx.beginPath(); ctx.moveTo(GX, gy(T)); ctx.lineTo(GX + GW, gy(T)); ctx.stroke(); SJ.text(ctx, T + '°C', GX - 8, gy(T), 16, '#ffc94a', 'right', '500'); });
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(GX, GY); ctx.lineTo(GX, GY + GH); ctx.lineTo(GX + GW, GY + GH); ctx.stroke();
      SJ.text(ctx, SJ.t(lang, 'timeAxis'), GX + GW, GY + GH + 14, 16, '#8391b8', 'right', '500');
      if (p.hist.length > 1) {
        ctx.save(); ctx.shadowColor = '#3be8ff'; ctx.shadowBlur = 10; ctx.strokeStyle = '#3be8ff'; ctx.lineWidth = 4;
        ctx.beginPath();
        p.hist.forEach(function (h, k) { var x = GX + GW - (p.hist.length - 1 - k) * (GW / 119); if (k) ctx.lineTo(x, gy(h.T)); else ctx.moveTo(x, gy(h.T)); });
        ctx.stroke(); ctx.restore();
      }
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 40, 400, SJ.VW - 80, 84, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 400, 442, SJ.VW - 120, 34, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
