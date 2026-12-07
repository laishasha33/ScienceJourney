// 重力（中三）— Unit 11: Force and motion (gravity).
// Land a rocket gently on the pad: hold A to fire the engine (slows the fall), ←→ to line up.
// The places take turns: Moon (weak gravity) -> Mars -> Earth (strong gravity) -> Moon ...
// Safe landing +20. Too fast or off the pad: no points lost; 1 s pause, a tip, then try the same place again.
// Secondary level: pad 140 wide, safe speed 100; a very soft landing (speed 50 or less) is PERFECT, +30.
(function (SJ) {
  var GROUND = 790, HALF_H = 40, START_Y = 300, CEILING = 260, THRUST = 210, SIDE = 210;
  var PAD_W = 140, SAFE = 100, PERFECT = 50, FREEZE = 1.0, LANDED = 0.9;

  SJ.makeRocket = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x40c4e7);
    function newPad() { return 140 + r() * 520; }
    var P = [];
    for (var i = 0; i < n; i++) P.push({ place: 0, x: 400, y: START_Y, vy: 50, padX: 0, thrust: false,
                                         phase: 'fly', timer: 0, reveal: null, score: 0, streak: 0, wrongRow: 0, pop: new SJ.Popups() });
    P.forEach(function (p) { p.padX = newPad(); });
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.placeOf = function (i) { return SJ.PLACES[P[i].place % SJ.PLACES.length]; };
    // level = the strongest gravity reached so far: Moon 1, Mars 2, Earth 3
    st.level = function (i) { return Math.min(3, P[i || 0].place + 1); };

    function restart(p, nextPlace) {
      if (nextPlace) { p.place++; p.padX = newPad(); }
      p.x = 400; p.y = START_Y; p.vy = 50; p.phase = 'fly';
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i], place = SJ.PLACES[p.place % SJ.PLACES.length];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.phase !== 'fly') {                                   // landed or crashed: short pause
          p.timer -= dt;
          if (p.timer <= 0) restart(p, p.phase === 'landed');
          return;
        }
        p.thrust = !!inp.aHeld;
        p.vy += (place.g - (p.thrust ? THRUST : 0)) * dt;           // gravity pulls down, the engine pushes up
        p.vy = Math.max(-160, p.vy);
        p.y = Math.max(CEILING, p.y + p.vy * dt);
        if (p.y === CEILING && p.vy < 0) p.vy = 0;
        p.x = Math.max(60, Math.min(740, p.x + inp.x * SIDE * dt));
        if (p.y + HALF_H >= GROUND) {
          p.y = GROUND - HALF_H;
          var onPad = Math.abs(p.x - p.padX) <= PAD_W / 2, slow = p.vy <= SAFE;
          if (onPad && slow) {
            var perfect = p.vy <= PERFECT;
            SJ.award(p, perfect ? 30 : 20, { x: p.x, y: GROUND - 140, color: perfect ? '#ffd84a' : '#a3ff4f', perfect: perfect,
              size: 36, label: SJ.t(lang, perfect ? 'perfectLand' : 'landed') });
            p.phase = 'landed'; p.timer = LANDED;
          } else {
            SJ.oops(p, 16);
            if (SJ.FX) SJ.FX.burst(p.x, GROUND - 30, '#ff922b', 30);
            p.phase = 'crash'; p.timer = FREEZE;
            p.reveal = { text: SJ.t(lang, slow ? 'offPad' : 'tooFast'), t: FREEZE };
          }
          p.vy = 0;
        }
      });
    };

    function drawRocket(ctx, x, y, flame) {
      if (flame) {
        ctx.fillStyle = '#ff922b';
        ctx.beginPath(); ctx.moveTo(x - 14, y + 34); ctx.lineTo(x + 14, y + 34); ctx.lineTo(x, y + 80 + Math.random() * 18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.moveTo(x - 7, y + 34); ctx.lineTo(x + 7, y + 34); ctx.lineTo(x, y + 60); ctx.closePath(); ctx.fill();
      }
      ctx.lineWidth = 3; ctx.strokeStyle = '#1d1d1d';
      ctx.fillStyle = '#e03131';                                    // fins
      ctx.beginPath(); ctx.moveTo(x - 20, y + 10); ctx.lineTo(x - 34, y + 40); ctx.lineTo(x - 20, y + 36); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 20, y + 10); ctx.lineTo(x + 34, y + 40); ctx.lineTo(x + 20, y + 36); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8f9fa';                                    // body
      ctx.beginPath(); ctx.moveTo(x - 20, y + 36); ctx.lineTo(x - 20, y - 14); ctx.quadraticCurveTo(x, y - 60, x + 20, y - 14); ctx.lineTo(x + 20, y + 36); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4dabf7'; ctx.beginPath(); ctx.arc(x, y - 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    st.draw = function (ctx, i) {
      var p = P[i], place = st.placeOf(i);
      ctx.fillStyle = place.sky; ctx.fillRect(0, 0, SJ.VW, SJ.VH);
      if (place.id !== 'earth') {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        for (var s = 0; s < 40; s++) ctx.fillRect((s * 197) % SJ.VW, 150 + (s * 113) % 560, 2, 2);
      }
      ctx.fillStyle = place.ground; ctx.fillRect(0, GROUND, SJ.VW, SJ.VH - GROUND);
      // landing pad
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(p.padX - PAD_W / 2, GROUND - 10, PAD_W, 14);
      ctx.fillStyle = '#1d1d1d';
      for (var k = 0; k < PAD_W; k += 34) ctx.fillRect(p.padX - PAD_W / 2 + k, GROUND - 10, 17, 14);
      // where am I + how strong is gravity here
      SJ.text(ctx, place[lang], 400, 112, 40, '#fff');
      SJ.PLACES.forEach(function (pl, k) {
        var on = pl.id === place.id, bx = 70 + k * 230;
        ctx.fillStyle = on ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)';
        ctx.fillRect(bx, 150, 200, 34);
        SJ.text(ctx, pl[lang] + ' ' + SJ.t(lang, 'gravity') + ' ' + '▮'.repeat(Math.round(pl.g / 25)), bx + 100, 167, 18, on ? '#1d1d1d' : '#fff');
      });
      // speed meter (right): green while slow enough to land
      var v = Math.max(0, p.vy), frac = Math.min(1, v / (SAFE * 2.5));
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(740, 260, 34, 400);
      ctx.fillStyle = 'rgba(81,207,102,0.5)'; ctx.fillRect(740, 660 - 400 * (SAFE / (SAFE * 2.5)), 34, 400 * (SAFE / (SAFE * 2.5)));
      ctx.fillStyle = 'rgba(255,216,74,0.55)'; ctx.fillRect(740, 660 - 400 * (PERFECT / (SAFE * 2.5)), 34, 400 * (PERFECT / (SAFE * 2.5)));   // perfect band
      ctx.fillStyle = v <= PERFECT ? '#ffd84a' : (v <= SAFE ? '#51cf66' : '#ff6b6b'); ctx.fillRect(748, 656 - 392 * frac, 18, 392 * frac);
      SJ.text(ctx, SJ.t(lang, 'speed'), 757, 214, 20, '#fff');
      SJ.text(ctx, String(Math.round(v)), 757, 242, 24, v <= PERFECT ? '#ffd84a' : (v <= SAFE ? '#51cf66' : '#ff6b6b'), 'center', '800');
      // gravity arrow under the rocket
      if (p.phase === 'fly') {
        var len = 20 + place.g * 0.6;
        ctx.strokeStyle = '#ffa8a8'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(p.x - 60, p.y - 20); ctx.lineTo(p.x - 60, p.y - 20 + len); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x - 70, p.y - 30 + len); ctx.lineTo(p.x - 60, p.y - 18 + len); ctx.lineTo(p.x - 50, p.y - 30 + len); ctx.stroke();
        SJ.text(ctx, SJ.t(lang, 'gravity'), p.x - 60, p.y - 36, 18, '#ffa8a8');
      }
      if (p.phase === 'crash') SJ.emoji(ctx, '💥', p.x, p.y, 110);
      else drawRocket(ctx, p.x, p.y, p.thrust && p.phase === 'fly');
      if (p.reveal) {
        ctx.fillStyle = 'rgba(201,42,42,0.93)'; ctx.fillRect(80, 400, SJ.VW - 160, 90);
        SJ.fitText(ctx, p.reveal.text, 400, 445, SJ.VW - 200, 38, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
