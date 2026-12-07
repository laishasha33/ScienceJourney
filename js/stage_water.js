// 水的三態（中一）— Unit 2: the heating curve as a game ("heating-curve run").
// The temperature–time graph scrolls to the left. ↑ (or →) heats the sample, ↓ (or ←) cools it; the longer you
// hold, the faster the temperature changes. GATES come from the right: each one needs a state (冰 / 水 / 水汽)
// AND a temperature band. Steer the line through the gap: +10, through the middle +5 more (then combo / FEVER).
// Real physics from the textbook graph: at 0 °C (melting point) and 100 °C (boiling point) the temperature
// STAYS PUT while the state changes — the line goes flat — so you must start heating (or cooling) early.
// Missing a gate: no points lost, no pause; the game shows "now" vs "needed". Gates come faster and narrower.
(function (SJ) {
  var RATE_MIN = 15, RATE_MAX = 50, RAMP = 0.9, CHANGE = 0.6, TMIN = -30, TMAX = 130, FREEZE = 1.0;
  var STATE_KEYS = ['ice', 'liquid', 'vapour'];
  var STATE_COLOR = ['#9be7ff', '#3b8bff', '#e8f1ff'];

  // Move the sample's temperature. b = {T, s, prog, hold, dir}; dir = +1 heat, -1 cool, 0 nothing.
  // The rate grows from 15 to 50 °C/s while the button is held, and starts slow again after each change of state
  // (so players can stop inside a band just above 100 °C or below 0 °C; tested with a 0.3 s reaction delay).
  // Returns 'melt' | 'freeze' | 'boil' | 'condense' when the state changes, otherwise null.
  SJ.waterHeat = function (b, dir, dt) {
    if (dir !== b.dir) { b.dir = dir; b.hold = 0; b.prog = 0; }   // changing direction cancels a half-done change
    if (!dir) return null;
    b.hold += dt;
    var rate = RATE_MIN + (RATE_MAX - RATE_MIN) * Math.min(1, b.hold / RAMP);
    if (dir > 0) {
      if ((b.s === 0 && b.T >= 0) || (b.s === 1 && b.T >= 100)) {   // at the melting / boiling point
        b.prog += dt / CHANGE;
        if (b.prog >= 1) { b.prog = 0; b.hold = 0; b.s++; return b.s === 1 ? 'melt' : 'boil'; }
        return null;
      }
      var up = b.T + rate * dt;
      if (b.s === 0 && up > 0) up = 0;
      if (b.s === 1 && up > 100) up = 100;
      b.T = Math.min(TMAX, up);
    } else {
      if ((b.s === 2 && b.T <= 100) || (b.s === 1 && b.T <= 0)) {    // at the condensing / freezing point
        b.prog += dt / CHANGE;
        if (b.prog >= 1) { b.prog = 0; b.hold = 0; b.s--; return b.s === 1 ? 'condense' : 'freeze'; }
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
    var PEN_X = 230, GX0 = 60, GX1 = 790, GY0 = 200, GY1 = 840, V = [120, 165];
    var FIRST = 3.2, GAP = [3.4, 2.3], HW = [14, 11, 8], MARGIN = [0.75, 0.6, 0.45];
    var st = { elapsed: 0, duration: duration || 45, dist: 0 };
    st.done = function () { return false; };
    st.level = function () { var f = st.elapsed / st.duration; return f < 0.3 ? 1 : (f < 0.65 ? 2 : 3); };
    function speed() { return SJ.lerp(V[0], V[1], st.elapsed / st.duration); }

    // seconds needed to get from (state s, temperature T) into gate g, holding the right button all the way
    SJ.waterTravel = function (s, T, g) {
      var b = { T: T, s: s, prog: 0, hold: 0, dir: 0 }, dt = 1 / 60;
      for (var k = 0; k < 60 * 8; k++) {
        if (b.s === g.s && b.T >= g.lo + 1 && b.T <= g.hi - 1) return k * dt;
        var up = b.s < g.s || (b.s === g.s && b.T < g.lo + 1);
        SJ.waterHeat(b, up ? 1 : -1, dt);
      }
      return 99;
    };
    function band(s, lv, mid) {
      var hw = HW[lv - 1];
      if (s === 0) return { s: 0, lo: -15 - hw * 0.7, hi: -15 + hw * 0.7 };
      if (s === 2) return { s: 2, lo: 115 - hw * 0.7, hi: 115 + hw * 0.7 };
      return { s: 1, lo: mid - hw, hi: mid + hw };
    }
    // a new gate that a quick player can reach from the middle of the previous one
    function nextGate(prev, gapT) {
      var lv = st.level(), best = null;
      for (var tries = 0; tries < 30; tries++) {
        var s = r() < 0.55 ? [0, 1, 2].filter(function (x) { return x !== prev.s; })[Math.floor(r() * 2)] : prev.s;
        var mid = 3 + HW[lv - 1] + r() * (94 - 2 * HW[lv - 1]);
        var g = band(s, lv, Math.round(mid));
        var pm = (prev.lo + prev.hi) / 2, gm = (g.lo + g.hi) / 2;
        if (g.s === prev.s && Math.abs(gm - pm) < 25) continue;                    // must be a real change
        var need = SJ.waterTravel(prev.s, pm, g);
        if (need <= gapT - MARGIN[lv - 1]) { best = g; break; }
        if (!best || need < best.need) { best = g; best.need = need; }
      }
      return best;
    }

    var P = [];
    for (var i = 0; i < n; i++) {
      var b = { T: 20, s: 1, prog: 0, hold: 0, dir: 0 };
      P.push({ b: b, score: 0, streak: 0, wrongRow: 0, reveal: null, pop: new SJ.Popups(), hist: [], gates: [],
               passed: 0, missed: 0 });
    }
    // the same gates for every player: first a warm-water gate, then boiling, then random
    var gates = [];
    function addGate() {
      var last = gates[gates.length - 1], g;
      if (!last) g = Object.assign(band(1, 1, 62), { d: FIRST * V[0] });
      else {
        var gapT = SJ.lerp(GAP[0], GAP[1], st.elapsed / st.duration);
        g = gates.length === 1 ? band(2, 1) : nextGate(last, gapT);
        g.d = last.d + gapT * speed(); g.gap = gapT;
      }
      g.mid = (g.lo + g.hi) / 2;
      gates.push(g);
    }
    while (gates.length < 3) addGate();
    st.gates = gates;

    function label(s, T) { return (T === undefined ? '' : Math.round(T) + '°C ') + SJ.t(lang, STATE_KEYS[s]); }
    function range(g) { return SJ.t(lang, STATE_KEYS[g.s]) + ' ' + Math.round(g.lo) + '~' + Math.round(g.hi) + '°C'; }
    st.nextGate = function (i) {
      for (var k = 0; k < gates.length; k++) if (!(P[i || 0].gates[k])) return gates[k];
      return null;
    };

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      st.dist += speed() * dt;
      while (gates[gates.length - 1].d - st.dist < GX1 - PEN_X + 400) addGate();
      P.forEach(function (p, i) {
        var inp = inputs[i], b = p.b;
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        var heat = inp.x > 0.5 || inp.y < -0.5, cool = inp.x < -0.5 || inp.y > 0.5;
        var dir = heat && !cool ? 1 : (cool && !heat ? -1 : 0);
        var change = SJ.waterHeat(b, dir, dt);
        if (change) { p.pop.add(SJ.t(lang, change) + '!', PEN_X + 90, gy(b.T) - 40, dir > 0 ? '#ff9f43' : '#7fd8ff', 30); SJ.sfx('switch'); }
        p.hist.push({ d: st.dist, T: b.T, s: b.s });
        while (p.hist.length && st.dist - p.hist[0].d > PEN_X - GX0 + 10) p.hist.shift();
        // a gate reaches the line
        gates.forEach(function (g, k) {
          if (p.gates[k] || st.dist < g.d) return;
          var ok = b.s === g.s && b.T >= g.lo && b.T <= g.hi;
          if (ok) {
            var precise = Math.abs(b.T - g.mid) <= (g.hi - g.lo) * 0.18;
            SJ.award(p, precise ? 15 : 10, { x: PEN_X + 60, y: gy(b.T) - 30, color: '#a3ff4f', perfect: precise,
              label: precise ? SJ.t(lang, 'precise') : '', size: 34 });
            p.passed++;
          } else {
            SJ.oops(p, 7); p.missed++;
            p.reveal = { text: SJ.t(lang, 'now') + ' ' + label(b.s, b.T) + '  →  ' + SJ.t(lang, 'need') + ' ' + range(g), t: 1.6 };
          }
          p.gates[k] = ok ? 1 : -1;
        });
      });
    };

    function gy(T) { return GY1 - (T - TMIN) / (TMAX - TMIN) * (GY1 - GY0); }
    function gxOf(d) { return PEN_X + (d - st.dist); }
    var STATE_LINE = ['#bdf0ff', '#3b8bff', '#ffffff'];

    function stateIcon(ctx, s, x, y, k) {                     // small drawn icons: ice cube / drop / steam
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineWidth = 3;
      if (s === 0) { ctx.fillStyle = '#bdf0ff'; ctx.strokeStyle = '#fff'; SJ.UI.roundRect(ctx, -12, -12, 24, 24, 5); ctx.fill(); ctx.stroke(); }
      else if (s === 1) { ctx.fillStyle = '#3b8bff'; ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(13, 2, 0, 13); ctx.quadraticCurveTo(-13, 2, 0, -15); ctx.fill(); }
      else { ctx.strokeStyle = '#e8f1ff'; for (var w = -1; w <= 1; w++) { ctx.beginPath(); ctx.moveTo(w * 9, 13); ctx.bezierCurveTo(w * 9 - 7, 4, w * 9 + 7, -4, w * 9, -13); ctx.stroke(); } }
      ctx.restore();
    }

    st.draw = function (ctx, i) {
      var p = P[i], b = p.b, t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      // state zones behind the graph
      ctx.fillStyle = 'rgba(155,231,255,0.07)'; ctx.fillRect(GX0, gy(0), GX1 - GX0, GY1 - gy(0));
      ctx.fillStyle = 'rgba(59,139,255,0.06)'; ctx.fillRect(GX0, gy(100), GX1 - GX0, gy(0) - gy(100));
      ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(GX0, GY0, GX1 - GX0, gy(100) - GY0);
      ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,201,74,0.7)'; ctx.lineWidth = 2;
      [[0, 'mp'], [100, 'bp']].forEach(function (m) {
        ctx.beginPath(); ctx.moveTo(GX0, gy(m[0])); ctx.lineTo(GX1, gy(m[0])); ctx.stroke();
        SJ.text(ctx, m[0] + '°C ' + SJ.t(lang, m[1]), GX0 + 8, gy(m[0]) - 14, 18, '#ffc94a', 'left', '600');
      });
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(GX0, GY0); ctx.lineTo(GX0, GY1); ctx.lineTo(GX1, GY1); ctx.stroke();
      SJ.text(ctx, SJ.t(lang, 'timeAxis'), GX1, GY1 + 18, 16, '#8391b8', 'right', '500');
      [-20, 20, 40, 60, 80, 120].forEach(function (T) { SJ.text(ctx, String(T), GX0 - 8, gy(T), 14, '#56607e', 'right', '500'); });
      // gates
      gates.forEach(function (g, k) {
        var x = gxOf(g.d), res = p.gates[k];
        if (x < GX0 - 30 || x > GX1 + 40) return;
        var col = res === 1 ? '#a3ff4f' : (res === -1 ? '#ff5468' : ['#9be7ff', '#3b8bff', '#e8f1ff'][g.s]);
        ctx.save(); ctx.globalAlpha = res ? 0.45 : 1; ctx.shadowColor = col; ctx.shadowBlur = res ? 0 : 16; ctx.fillStyle = col;
        ctx.fillRect(x - 12, GY0, 24, gy(g.hi) - GY0); ctx.fillRect(x - 12, gy(g.lo), 24, GY1 - gy(g.lo));
        ctx.restore();
        if (!res) {
          ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
          ctx.beginPath(); ctx.moveTo(x, gy(g.hi)); ctx.lineTo(x, gy(g.lo)); ctx.stroke(); ctx.setLineDash([]);
          var lx = x > GX1 - 70 ? x - 40 : x + 40, my = Math.max(GY0 + 30, Math.min(GY1 - 30, (gy(g.hi) + gy(g.lo)) / 2));
          stateIcon(ctx, g.s, lx, my - 16, 0.9);
          SJ.fitText(ctx, SJ.t(lang, STATE_KEYS[g.s]), lx, my + 12, 70, 18, col, 'center', '700');
        }
      });
      // the heating curve so far
      ctx.save(); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowBlur = 12;
      for (var k = 1; k < p.hist.length; k++) {
        var h0 = p.hist[k - 1], h1 = p.hist[k];
        ctx.strokeStyle = STATE_LINE[h1.s]; ctx.shadowColor = STATE_LINE[h1.s];
        ctx.beginPath(); ctx.moveTo(gxOf(h0.d), gy(h0.T)); ctx.lineTo(gxOf(h1.d), gy(h1.T)); ctx.stroke();
      }
      ctx.restore();
      // the pen: where the temperature is now, flame / snowflake while heating / cooling
      var py = gy(b.T);
      ctx.save(); ctx.shadowColor = STATE_LINE[b.s]; ctx.shadowBlur = 20; ctx.fillStyle = STATE_LINE[b.s];
      ctx.beginPath(); ctx.arc(PEN_X, py, 11, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (b.dir > 0) { var fl = 26 + Math.sin(t * 30) * 5; ctx.fillStyle = '#ff9f43'; ctx.beginPath(); ctx.moveTo(PEN_X - 10, py + 40); ctx.quadraticCurveTo(PEN_X, py + 40 - fl, PEN_X + 10, py + 40); ctx.fill(); }
      else if (b.dir < 0) SJ.text(ctx, '❄', PEN_X, py + 34, 26, '#7fd8ff');
      if (b.prog > 0) {                                         // melting / boiling … : the flat part of the graph
        var key = b.dir > 0 ? (b.s === 0 ? 'melt' : 'boil') : (b.s === 2 ? 'condense' : 'freeze');
        ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(PEN_X, py, 20, -Math.PI / 2, -Math.PI / 2 + b.prog * Math.PI * 2); ctx.stroke();
        SJ.UI.glowText(ctx, SJ.t(lang, key) + '…', PEN_X + 30, py - 34, 26, '#ffc94a', 'left', '800', 8);
      }
      // header: now + next gate
      ctx.fillStyle = 'rgba(6,10,23,0.94)'; ctx.fillRect(0, 80, SJ.VW, 110);
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.95)'; ctx.fillRect(0, 80, SJ.VW, 110);
        SJ.fitText(ctx, p.reveal.text, 400, 135, SJ.VW - 40, 32, '#fff');
      } else {
        SJ.text(ctx, SJ.t(lang, 'now'), 30, 112, 20, '#8391b8', 'left', '700');
        stateIcon(ctx, b.s, 50, 154, 1.2);
        SJ.UI.glowText(ctx, Math.round(b.T) + '°C', 80, 154, 42, '#ffffff', 'left', '800', 8);
        SJ.fitText(ctx, SJ.t(lang, STATE_KEYS[b.s]), 300, 154, 150, 30, STATE_LINE[b.s] === '#ffffff' ? '#e8f1ff' : STATE_LINE[b.s], 'center');
        var ng = st.nextGate(i);
        if (ng) {
          SJ.text(ctx, SJ.t(lang, 'nextGate'), 560, 112, 20, '#8391b8', 'center', '700');
          SJ.fitText(ctx, range(ng), 560, 154, 300, 32, ['#9be7ff', '#3b8bff', '#ffffff'][ng.s]);
        }
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    st.players = P;
    return st;
  };
})(SJ);
