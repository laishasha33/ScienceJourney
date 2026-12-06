// 水的三態（中一）— Unit 2: Water.  One-button flying stage.
// Press A (or ▲) to HEAT the droplet: it rises. Let go: it falls. Fly through the gaps between the
// mountains (bottom) and the clouds (top): +10 for each gap.
// Science built into the play: the higher you go, the colder it is, so the droplet changes state with height,
// one step at a time:   warm (low): 水汽  --凝結-->  水  --凝固-->  冰 (cold, high)
//                       going down:  冰  --熔化-->  水  --蒸發-->  水汽
// Crash (mountain, cloud, sky edge or sea): no points lost; 1 s pause, then carry on from the middle.
(function (SJ) {
  var X = 220, TOP = 100, SEA = 860, R = 28;            // droplet x, sky limit, sea level, droplet radius
  var GRAVITY = 650, LIFT = -290, MAX_FALL = 400, FREEZE = 1.0;
  var COLD_Y = 360, WARM_Y = 620;                        // above COLD_Y: 冰; between: 水; below WARM_Y: 水汽
  var STATE_KEYS = ['ice', 'liquid', 'vapour'];
  var W = 110;                                            // obstacle width

  // State from height (0 = 冰, 1 = 水, 2 = 水汽).
  SJ.waterStateAt = function (y) { return y < COLD_Y ? 0 : (y < WARM_Y ? 1 : 2); };
  // Word for a one-step change between states (textbook terms).
  SJ.waterChangeWord = function (from, to) {
    if (from === 2 && to === 1) return 'condense';      // 水汽 -> 水 凝結
    if (from === 1 && to === 0) return 'freeze';        // 水 -> 冰 凝固
    if (from === 0 && to === 1) return 'melt';          // 冰 -> 水 熔化
    if (from === 1 && to === 2) return 'evaporate';     // 水 -> 水汽 蒸發
    return null;
  };

  SJ.makeWater = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x3a7e);
    var P = [];
    for (var i = 0; i < n; i++) {
      P.push({ y: 480, vy: 0, state: SJ.waterStateAt(480), obs: [], score: 0,
               freeze: 0, reveal: null, pop: new SJ.Popups(), flame: 0 });
    }
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };

    function newObstacle(f) {
      var gap = SJ.lerp(320, 230, f);                     // generous gaps, getting a little smaller
      var c = 230 + gap / 2 + r() * (SEA - 260 - gap - 230 + 30);
      return { x: 900, gapTop: c - gap / 2, gapBot: c + gap / 2, passed: false };
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      var f = st.elapsed / st.duration;
      var speed = SJ.lerp(130, 185, f), spacing = SJ.lerp(430, 340, f);   // slow start, gentle ramp
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        p.flame = Math.max(0, p.flame - dt);
        if (p.freeze > 0) {
          p.freeze = Math.max(0, p.freeze - dt);
          if (p.freeze === 0) { p.y = 480; p.vy = 0; p.state = SJ.waterStateAt(p.y); }
          return;
        }
        // one button: heat to rise
        if (inp.aPressed || inp.up) { p.vy = LIFT; p.flame = 0.25; }
        p.vy = Math.min(MAX_FALL, p.vy + GRAVITY * dt);
        p.y += p.vy * dt;
        // state follows the temperature (height), one step at a time
        var s = SJ.waterStateAt(p.y);
        while (s !== p.state) {
          var next = p.state + (s > p.state ? 1 : -1);
          var w = SJ.waterChangeWord(p.state, next);
          p.pop.add(SJ.t(lang, w) + (next < p.state ? ' ❄️' : ' 🔥'), X + 90, p.y - 40, next < p.state ? '#74c0fc' : '#ff922b', 30);
          p.state = next;
        }
        // obstacles
        var crashed = p.y - R < TOP || p.y + R > SEA;
        for (var k = p.obs.length - 1; k >= 0; k--) {
          var o = p.obs[k];
          o.x -= speed * dt;
          var overlapX = X + R > o.x - W / 2 && X - R < o.x + W / 2;
          if (overlapX && (p.y - R < o.gapTop || p.y + R > o.gapBot)) { crashed = true; o.hit = true; }
          if (!o.passed && o.x + W / 2 < X - R) {
            o.passed = true; p.score += 10;
            p.pop.add('+10', X, p.y - 60, '#7CFC7C', 36);
          }
          if (o.x < -W) p.obs.splice(k, 1);
        }
        var lastX = p.obs.length ? p.obs[p.obs.length - 1].x : -999;
        if (lastX < 900 - spacing) p.obs.push(newObstacle(f));
        if (crashed) {
          p.freeze = FREEZE;
          p.reveal = { text: SJ.t(lang, 'bump'), t: FREEZE };
          p.pop.add('💥', X, p.y, '#fff', 60);
          // clear the way: remove the obstacle that was hit and anything right next to the droplet
          p.obs = p.obs.filter(function (o) { return !o.hit && !(o.x - W / 2 < X + R + 60 && o.x + W / 2 > X - R); });
        }
      });
    };

    // Visuals are a little LARGER than the hit box near the edges, so a near-miss never looks like a crash.
    function drawMountain(ctx, o) {
      var top = o.gapBot, base = W / 2 + 46, peak = W / 2 * 0.55;
      ctx.fillStyle = '#6b8e4e'; ctx.strokeStyle = '#3b5323'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(o.x - base, SEA); ctx.lineTo(o.x - peak, top + 8);
      ctx.quadraticCurveTo(o.x, top - 10, o.x + peak, top + 8); ctx.lineTo(o.x + base, SEA); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';                   // light side
      ctx.beginPath(); ctx.moveTo(o.x - peak, top + 8); ctx.lineTo(o.x - base, SEA); ctx.lineTo(o.x - base + 30, SEA); ctx.lineTo(o.x - 4, top + 6); ctx.closePath(); ctx.fill();
    }
    function drawCloud(ctx, o) {                                 // a fluffy cloud bank hanging from the sky
      ctx.fillStyle = '#f8f9fa';
      for (var y = TOP - 30; y < o.gapTop - 20; y += 44) {
        for (var b = -1; b <= 1; b++) {
          var rad = 34 + ((Math.round(o.x / 7) + y + b * 13) % 3) * 6;
          ctx.beginPath(); ctx.arc(o.x + b * 30, y + (b === 0 ? 0 : 14), rad, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = '#e9ecef';                                  // the rounded bottom edge of the cloud
      for (var c = -1; c <= 1; c++) { ctx.beginPath(); ctx.arc(o.x + c * 32, o.gapTop - 24, 28, 0, Math.PI * 2); ctx.fill(); }
    }

    st.draw = function (ctx, i) {
      var p = P[i];
      // sky: cold (top) to warm (bottom)
      var g = ctx.createLinearGradient(0, TOP, 0, SEA);
      g.addColorStop(0, '#4c6ef5'); g.addColorStop(0.45, '#a5d8ff'); g.addColorStop(1, '#ffd8a8');
      ctx.fillStyle = g; ctx.fillRect(0, 80, SJ.VW, SEA - 80);
      ctx.fillStyle = '#1c7ed6'; ctx.fillRect(0, SEA, SJ.VW, SJ.VH - SEA);                // sea
      // height bands (dashed lines) + temperature labels
      ctx.setLineDash([10, 12]); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
      [COLD_Y, WARM_Y].forEach(function (y) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SJ.VW, y); ctx.stroke(); });
      ctx.setLineDash([]);
      p.obs.forEach(function (o) { drawCloud(ctx, o); drawMountain(ctx, o); });
      SJ.text(ctx, '❄️ ' + SJ.t(lang, 'cold'), 60, 130, 20, '#fff');
      SJ.text(ctx, '🔥 ' + SJ.t(lang, 'warm'), 60, SEA - 20, 20, '#c2410c');
      // the droplet in its current state
      if (p.freeze > 0) ctx.globalAlpha = 0.5 + 0.3 * Math.sin(st.elapsed * 25);
      if (p.flame > 0) SJ.emoji(ctx, '🔥', X, p.y + 44, 30);
      if (p.state === 0) SJ.emoji(ctx, '🧊', X, p.y, 62);
      else if (p.state === 1) SJ.emoji(ctx, '💧', X, p.y, 62);
      else {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        [[-18, 6, 20], [0, -8, 25], [20, 6, 18], [4, 12, 20]].forEach(function (c) { ctx.beginPath(); ctx.arc(X + c[0], p.y + c[1], c[2], 0, Math.PI * 2); ctx.fill(); });
      }
      ctx.globalAlpha = 1;
      // label only for 水汽 (the 🧊 and 💧 emoji speak for themselves; the vapour cloud needs a name)
      if (p.state === 2) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(X + 40, p.y - 17, 120, 34);
        SJ.fitText(ctx, SJ.t(lang, STATE_KEYS[p.state]), X + 100, p.y, 112, 24, '#1d1d1d', 'center', '700');
      }
      // the rule stays on screen
      ctx.font = '700 20px ' + SJ.FONT;
      var hl = SJ.wrap(ctx, SJ.t(lang, 'hintWater'), 640);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(130, 86, SJ.VW - 160, 10 + hl.length * 26);
      hl.forEach(function (ln, k) { SJ.text(ctx, ln, 450, 104 + k * 26, 20, '#1864ab', 'center', '700'); });
      if (p.reveal) {
        ctx.fillStyle = 'rgba(201,42,42,0.93)'; ctx.fillRect(120, 420, SJ.VW - 240, 80);
        SJ.fitText(ctx, p.reveal.text, 400, 460, SJ.VW - 280, 34, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
