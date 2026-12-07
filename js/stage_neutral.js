// 酸鹼中和（中二）— Unit 9: universal indicator, pH scale, neutralization.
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
    var st = { elapsed: 0, duration: duration || 60, players: P };
    st.done = function () { return false; };
    st.level = function (i) { var f = P[i || 0].flasks; return f < 3 ? 1 : (f < 6 ? 2 : 3); };
    function newFlask(lv) {
      var acid = r() < 0.6, a = START[(lv || 1) - 1];
      return (acid ? -1 : 1) * (a[0] + a[1] * r());
    }
    for (var i = 0; i < n; i++) {
      var x0 = newFlask(1);
      P.push({ x: x0, startAcid: x0 < 0, drops: [], holdL: 0, holdR: 0, streamT: 0, score: 0, streak: 0,
               wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), shown: SJ.phOf(x0), flasks: 0, flaskT: 0 });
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
          var g = SJ.phGrade(ph), txt = 'pH ' + ph.toFixed(1);
          if (g) {
            var sb = st.speedBonus(i);
            SJ.award(p, (g === 2 ? 20 : 10) + sb, { x: 400, y: 330, color: SJ.phColor(ph), perfect: g === 2, size: 40,
              label: txt });
            p.pop.add(SJ.t(lang, g === 2 ? 'perfectN' : 'goodN') + (sb ? '  ⚡+' + sb : ''), 400, 380, '#ffffff', 30);
            p.flasks++;
            p.x = newFlask(st.level(i)); p.drops = []; p.startAcid = p.x < 0; p.shown = SJ.phOf(p.x); p.flaskT = 0;
          } else {
            SJ.oops(p); p.freeze = FREEZE;
            p.reveal = { text: txt + '：' + SJ.t(lang, ph < 7 ? 'stillAcid' : 'tooAlkali'), t: FREEZE + 0.6 };
          }
        }
      });
    };

    function burette(ctx, x, label, color, on) {
      ctx.fillStyle = 'rgba(220,235,255,0.12)'; ctx.fillRect(x - 13, 190, 26, 120);
      ctx.fillStyle = color; ctx.globalAlpha = 0.55; ctx.fillRect(x - 9, 210, 18, 96); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(220,235,255,0.8)'; ctx.lineWidth = 3; ctx.strokeRect(x - 13, 190, 26, 120);
      ctx.beginPath(); ctx.moveTo(x - 5, 310); ctx.lineTo(x - 2, TIP_Y); ctx.lineTo(x + 2, TIP_Y); ctx.lineTo(x + 5, 310); ctx.stroke();
      ctx.fillStyle = on ? '#ffffff' : '#56607e'; ctx.fillRect(x - 18, 300, 36, 8);                 // tap
      var lx = x < 400 ? x - 30 : x + 30, al = x < 400 ? 'right' : 'left';
      SJ.text(ctx, label, lx, 230, 24, color, al);
    }

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      // task + indicator colour chart
      ctx.fillStyle = 'rgba(6,10,23,0.9)'; ctx.fillRect(0, 80, SJ.VW, 96);
      SJ.fitText(ctx, SJ.tA(lang, 'neutralTask'), 400, 104, 720, 28, '#e8f1ff');
      if (st.level(i) < 3) {
        for (var k = 0; k <= 14; k++) {
          ctx.fillStyle = SJ.PH_COLORS[k]; ctx.fillRect(130 + k * 36, 128, 36, 22);
          if (k % 7 === 0) SJ.text(ctx, String(k), 148 + k * 36, 164, 16, '#8391b8', 'center', '500');
        }
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeRect(130 + 7 * 36, 126, 36, 26);
      } else SJ.fitText(ctx, SJ.t(lang, 'chartHidden'), 400, 146, 720, 24, '#ff4fd8', 'center', '700');
      // speed bonus for this flask: shrinks over 7 s
      var sb = st.speedBonus(i);
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; SJ.UI.roundRect(ctx, 590, 400, 170, 22, 11); ctx.fill();
      if (sb > 0) { ctx.fillStyle = '#ffc94a'; SJ.UI.roundRect(ctx, 590, 400, 170 * (1 - p.flaskT / SPEED_T), 22, 11); ctx.fill(); }
      SJ.text(ctx, '⚡ ' + SJ.t(lang, 'speedB') + ' +' + sb, 675, 380, 22, sb ? '#ffc94a' : '#56607e', 'center', '800');
      burette(ctx, BUR_L, SJ.t(lang, 'hcl'), '#ff6b81', p.holdL > 0);
      burette(ctx, BUR_R, SJ.t(lang, 'naoh'), '#6ea8ff', p.holdR > 0);
      // conical flask
      var col = SJ.phColor(p.shown);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(368, 380); ctx.lineTo(368, 440); ctx.lineTo(240, 660); ctx.lineTo(560, 660); ctx.lineTo(432, 440); ctx.lineTo(432, 380);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 30;
      ctx.beginPath(); ctx.moveTo(200, SURFACE_Y + Math.sin(t * 3) * 4);
      for (var sx = 200; sx <= 600; sx += 20) ctx.lineTo(sx, SURFACE_Y + Math.sin(t * 3 + sx / 40) * 4);
      ctx.lineTo(600, 700); ctx.lineTo(200, 700); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(220,235,255,0.95)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(362, 372); ctx.lineTo(368, 380); ctx.lineTo(368, 440); ctx.lineTo(240, 660); ctx.lineTo(560, 660); ctx.lineTo(432, 440); ctx.lineTo(432, 380); ctx.lineTo(438, 372); ctx.stroke();
      // falling drops
      p.drops.forEach(function (d) {
        var x = d.side < 0 ? BUR_L : BUR_R, y = TIP_Y + (SURFACE_Y - TIP_Y) * (d.t / FALL);
        x += (400 - x) * (d.t / FALL);
        ctx.fillStyle = d.side < 0 ? '#ff6b81' : '#6ea8ff';
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      });
      // bench
      ctx.fillStyle = '#1b2547'; ctx.fillRect(160, 664, 480, 16);
      SJ.text(ctx, SJ.t(lang, 'flaskNo') + ' ' + (p.flasks + 1), 400, 720, 24, '#8391b8', 'center', '500');
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 60, 760, SJ.VW - 120, 84, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 400, 802, SJ.VW - 160, 34, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
