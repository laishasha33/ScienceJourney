// 酸鹼中和 — Unit 9: universal indicator, pH scale, neutralization.
// WIDE (9 Dec): the lab is centred in a play area as wide as the screen (SJ.stageVW); bigger flask and colour chart,
// no instruction line (the intro has it), ◀ ▶ cues on the burettes, bubbles in the flask.
// TARGET: always pH 7 (green). (A 10 Dec try gave later flasks other targets such as pH 4; in a NEUTRALISATION game
// "pH 6 → add acid" looked wrong to the science teacher, so it went back to pH 7. The 🎯 and the chart mark pH 7.)
// A flask holds an acid (or an alkali) with universal indicator. → drips sodium hydroxide (alkali), ← drips
// hydrochloric acid. Tap = one drop, hold = a stream. A = test the pH. The pH number is hidden until you test:
// judge by the colour (green = pH 7, neutral). Near pH 7 the colour changes very fast, like a real titration.
// pH 6.5–7.5: perfect +20 · pH 6–8: +10 · plus a SPEED bonus (up to +10, shrinks over 7 s per flask: pour fast and
// risk overshooting, or go drop by drop) · combo / FEVER. Otherwise no points lost, 1 s pause, the real pH is shown.
// Levels: flasks 1–3 start close to neutral; from flask 4 they start further away; from flask 7 the colour chart
// is hidden (remember: green = pH 7).
(function (SJ) {
  var DROP = 0.4, W = 4, STREAM_AFTER = 0.35, STREAM_RATE = 10, FALL = 0.28, FREEZE = 1.0, SPEED_T = 7;
  var START = [[8, 3], [11, 4], [13, 4]];                          // per level: start between a and a + b units away
  var BUR_L = 352, BUR_R = 448, TIP_Y = 330, SURFACE_Y = 520;

  // pH from the amount of extra alkali x (negative = extra acid). Steep near 0, like a titration curve.
  SJ.phOf = function (x) { return 7 + 6.5 * Math.tanh(x / W); };
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  // Universal indicator colour for any pH (blends the 15 colours in content.js).
  SJ.phColor = function (ph) {
    var v = Math.max(0, Math.min(14, ph)), k = Math.min(13, Math.floor(v)), f = v - k;
    var a = hex(SJ.PH_COLORS[k]), b = hex(SJ.PH_COLORS[k + 1]);
    return 'rgb(' + a.map(function (c, i) { return Math.round(c + (b[i] - c) * f); }).join(',') + ')';
  };
  // 2 = perfect, 1 = good, 0 = not neutral yet
  SJ.phGrade = function (ph) { var d = Math.abs(ph - 7); return d <= 0.5 ? 2 : (d <= 1 ? 1 : 0); };

  SJ.makeNeutral = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x9a11);
    var P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2, OX = CX - 400, FS = 1.2;
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
    st.done = function () { return false; };
    st.level = function (i) { var f = P[i || 0].flasks; return f < 3 ? 1 : (f < 6 ? 2 : 3); };
    var TARGETS = [[7], [7], [7]];                                  // neutralise: always pH 7
    function xOf(ph) { var u = Math.max(-0.97, Math.min(0.97, (ph - 7) / 6.5)); return W * 0.5 * Math.log((1 + u) / (1 - u)); }   // pH → x
    SJ.phX = xOf;
    // a new flask: a target pH, and a start that is clearly on one side of it (acid side or alkali side)
    function newFlask(p, lv) {
      var tl = TARGETS[(lv || 1) - 1], target = tl[Math.floor(r() * tl.length)], a = START[(lv || 1) - 1];
      var xT = xOf(target), side = r() < 0.6 ? -1 : 1;
      if (target <= 4) side = 1; else if (target >= 10) side = -1;        // start on the side with room to move
      p.target = target; p.x = xT + side * (a[0] + a[1] * r());
      p.startAcid = SJ.phOf(p.x) < target; p.shown = SJ.phOf(p.x); p.drops = []; p.flaskT = 0;
    }
    st.target = function (i) { return P[i || 0].target; };
    for (var i = 0; i < n; i++) {
      var p0 = { x: 0, startAcid: true, drops: [], holdL: 0, holdR: 0, streamT: 0, score: 0, streak: 0, target: 7,
                 wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), shown: 7, flasks: 0, flaskT: 0 };
      newFlask(p0, 1); P.push(p0);
    }
    st.speedBonus = function (i) { return Math.max(0, Math.round(10 * (1 - P[i || 0].flaskT / SPEED_T))); };
    st.ph = function (i) { return SJ.phOf(P[i].x); };

    function addDrop(p, side) { p.drops.push({ side: side, t: 0 }); }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.done) { p.done.t -= dt; if (p.done.t <= 0) p.done = null; }
        if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
        var can = p.freeze <= 0;
        if (can) p.flaskT += dt;
        // ← acid, → alkali: one drop on press, then a stream while held
        var dirs = [['L', -1, inp.left, inp.x < -0.5], ['R', 1, inp.right, inp.x > 0.5]];
        dirs.forEach(function (d) {
          var key = 'hold' + d[0];
          if (can && d[3]) {
            if (p[key] === 0) addDrop(p, d[1]);
            p[key] += dt;
            if (p[key] > STREAM_AFTER) {
              p.streamT += dt;
              while (p.streamT >= 1 / STREAM_RATE) { p.streamT -= 1 / STREAM_RATE; addDrop(p, d[1]); }
            }
          } else { p[key] = 0; }
        });
        if (!(inp.x < -0.5 || inp.x > 0.5)) p.streamT = 0;
        // drops fall, then mix in
        for (var k = p.drops.length - 1; k >= 0; k--) {
          var dr = p.drops[k];
          dr.t += dt;
          if (dr.t >= FALL) { p.x += dr.side * DROP; p.drops.splice(k, 1); }
        }
        var ph = SJ.phOf(p.x);
        p.shown += (ph - p.shown) * Math.min(1, dt * 8);              // the colour swirls into place
        if (inp.aPressed && can) {
          var g = SJ.phGrade(ph - p.target + 7), txt = 'pH ' + ph.toFixed(1);
          if (g) {
            var sb = st.speedBonus(i);
            SJ.award(p, (g === 2 ? 20 : 10) + sb, { x: CX, y: 430, color: SJ.phColor(ph), perfect: g === 2, size: 44,
              label: txt });
            p.pop.add(SJ.t(lang, p.target !== 7 ? (g === 2 ? 'perfectT' : 'goodT') : (g === 2 ? 'perfectN' : 'goodN')) + (sb ? '  ⚡+' + sb : ''), CX, 480, '#ffffff', 32);
            p.done = { col: SJ.phColor(ph), t: 0.5 };
            p.flasks++;
            newFlask(p, st.level(i));
          } else {
            SJ.oops(p); SJ.penalty(p, CX, 430); p.freeze = FREEZE;            // −5
            var key = p.target === 7 ? (ph < 7 ? 'stillAcid' : 'tooAlkali') : (ph < p.target ? 'needAlkali' : 'needAcid');
            p.reveal = { text: txt + '：' + SJ.t(lang, key), t: FREEZE + 0.6 };
          }
        }
      });
    };

    function burette(ctx, x, label, color, on, arrow) {
      ctx.fillStyle = 'rgba(220,235,255,0.12)'; ctx.fillRect(x - 13, 190, 26, 120);
      ctx.fillStyle = color; ctx.globalAlpha = 0.55; ctx.fillRect(x - 9, 210, 18, 96); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(220,235,255,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(x - 13, 190, 26, 120);
      ctx.beginPath(); ctx.moveTo(x - 5, 310); ctx.lineTo(x - 2, TIP_Y); ctx.lineTo(x + 2, TIP_Y); ctx.lineTo(x + 5, 310); ctx.stroke();
      ctx.fillStyle = on ? '#ffffff' : '#56607e'; ctx.fillRect(x - 18, 300, 36, 8);                 // tap
      var left = x < 400, lx = left ? x - 30 : x + 30, al = left ? 'right' : 'left';
      SJ.text(ctx, label, lx, 230, 26, color, al, '800');
      // the button that pours it: ◀ for the acid (left), ▶ for the alkali (right)
      ctx.save(); if (on) { ctx.shadowColor = color; ctx.shadowBlur = 16; }
      SJ.text(ctx, arrow, left ? x - 80 : x + 80, 280, 40, on ? '#ffffff' : color, 'center', '800'); ctx.restore();
    }

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // the universal indicator colour chart (hidden from flask 7: remember green = pH 7)
      var cw = Math.min(64, (VWS - 80) / 15), x0 = CX - cw * 7.5, tg = p.target;
      for (var k = 0; k <= 14; k++) {
        ctx.fillStyle = SJ.PH_COLORS[k]; ctx.fillRect(x0 + k * cw, 100, cw, 34);
        SJ.text(ctx, String(k), x0 + k * cw + cw / 2, 150, 16, k === tg ? '#ffffff' : '#56607e', 'center', k === tg ? '800' : '500');
      }
      ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.strokeRect(x0 + tg * cw - 2, 96, cw + 4, 42); ctx.restore();                       // the target, marked
      SJ.text(ctx, 'pH', x0 - 28, 117, 20, '#8391b8', 'center', '700');
      ctx.save(); ctx.translate(OX, 0);                          // the lab, centred
      burette(ctx, BUR_L, SJ.t(lang, 'hcl'), '#ff6b81', p.holdL > 0, '◀');
      burette(ctx, BUR_R, SJ.t(lang, 'naoh'), '#6ea8ff', p.holdR > 0, '▶');
      // conical flask (bigger: scaled around the liquid surface)
      ctx.save(); ctx.translate(400, SURFACE_Y); ctx.scale(FS, FS); ctx.translate(-400, -SURFACE_Y);
      var col = p.done ? p.done.col : SJ.phColor(p.shown);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(368, 380); ctx.lineTo(368, 440); ctx.lineTo(240, 660); ctx.lineTo(560, 660); ctx.lineTo(432, 440); ctx.lineTo(432, 380);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 30;
      ctx.beginPath(); ctx.moveTo(200, SURFACE_Y + Math.sin(t * 3) * 4);
      for (var sx = 200; sx <= 600; sx += 20) ctx.lineTo(sx, SURFACE_Y + Math.sin(t * 3 + sx / 40) * 4);
      ctx.lineTo(600, 700); ctx.lineTo(200, 700); ctx.closePath(); ctx.fill();
      // bubbles rising in the liquid
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (var bk = 0; bk < 9; bk++) {
        var ph2 = (t * 0.45 + bk * 0.37) % 1, bx = 300 + ((bk * 53) % 200) + Math.sin(t * 2 + bk) * 6, by = 650 - ph2 * 120;
        ctx.beginPath(); ctx.arc(bx, by, 3 + (bk % 3) * 1.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = p.done ? '#ffffff' : 'rgba(220,235,255,0.95)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(362, 372); ctx.lineTo(368, 380); ctx.lineTo(368, 440); ctx.lineTo(240, 660); ctx.lineTo(560, 660); ctx.lineTo(432, 440); ctx.lineTo(432, 380); ctx.lineTo(438, 372); ctx.stroke();
      ctx.fillStyle = '#1b2547'; ctx.fillRect(160, 664, 480, 16);              // bench
      ctx.restore();
      // falling drops (from the burette tips to the surface)
      p.drops.forEach(function (d) {
        var x = d.side < 0 ? BUR_L : BUR_R, y = TIP_Y + (SURFACE_Y - TIP_Y) * (d.t / FALL);
        x += (400 - x) * (d.t / FALL);
        ctx.fillStyle = d.side < 0 ? '#ff6b81' : '#6ea8ff';
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      // the target colour, next to the flask: a big drop of the colour to make + its pH
      var tx = CX + 310, ty = 470;
      ctx.save(); ctx.shadowColor = SJ.phColor(tg); ctx.shadowBlur = 24; ctx.fillStyle = SJ.phColor(tg);
      ctx.beginPath(); ctx.arc(tx, ty, 46, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(tx, ty, 46, 0, Math.PI * 2); ctx.stroke();
      SJ.text(ctx, '🎯', tx, ty - 74, 30, '#fff');
      SJ.text(ctx, 'pH ' + tg, tx, ty + 76, 34, '#ffffff', 'center', '800');
      // speed bonus for this flask: a bar under the flask that runs down over 7 s; A = test
      var sb = st.speedBonus(i), bw = 300;
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; SJ.UI.roundRect(ctx, CX - bw / 2, 752, bw, 16, 8); ctx.fill();
      if (sb > 0) { ctx.fillStyle = '#ffc94a'; SJ.UI.roundRect(ctx, CX - bw / 2, 752, bw * (1 - p.flaskT / SPEED_T), 16, 8); ctx.fill(); }
      SJ.text(ctx, '⚡+' + sb, CX + bw / 2 + 40, 760, 24, sb ? '#ffc94a' : '#56607e', 'center', '800');
      if (p.reveal) {
        var rw = Math.min(VWS - 120, 700);
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, CX - rw / 2, 790, rw, 80, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, CX, 830, rw - 40, 34, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
