// 重力 — Unit 11: Force and motion (gravity).
// WIDE (9 Dec): the sky and ground fill a play area as wide as the screen (SJ.stageVW); the pads stay within the
// same distance of the start as at 800 wide, so the game is not harder. Earth in the Moon's sky, clouds on Earth.
// 10 Dec (more fun / choice): ⭐ stars on the way down (+5 each, random places: worth a detour?), a CENTRE landing
// (within 18 px of the middle of the pad) +10, and on Earth (level 3) the pad slides slowly left and right.
// Land a rocket gently on the pad: hold A to fire the engine (slows the fall), ←→ to line up.
// The places take turns: Moon (weak gravity) -> Mars -> Earth (strong gravity) -> Moon ...
// Safe landing +20. Too fast or off the pad: no points lost; 1 s pause, a tip, then try the same place again.
// Secondary level: pad 140 wide, safe speed 100; a very soft landing (speed 50 or less) is PERFECT, +30.
(function (SJ) {
  var GROUND = 790, HALF_H = 40, START_Y = 300, CEILING = 260, THRUST = 210, SIDE = 210;
  var PAD_W = 140, SAFE = 100, PERFECT = 50, FREEZE = 1.0, LANDED = 0.9;

  SJ.makeRocket = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x40c4e7);
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2, OX = CX - 400;
    function newPad() { return OX + 140 + r() * 520; }
    function newStars(p) {                                  // 3 stars between the start height and the ground, not on the start line
      p.stars = [];
      for (var k = 0; k < 3; k++) p.stars.push({ x: OX + 90 + r() * 620, y: 380 + k * 120 + r() * 60, got: false });
    }
    var P = [];
    for (var i = 0; i < n; i++) P.push({ place: 0, x: CX, y: START_Y, vy: 50, padX: 0, thrust: false,
                                         phase: 'fly', timer: 0, reveal: null, score: 0, streak: 0, wrongRow: 0, pop: new SJ.Popups() });
    P.forEach(function (p) { p.padX = newPad(); p.pad0 = p.padX; newStars(p); });
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
    st.done = function () { return false; };
    st.placeOf = function (i) { return SJ.PLACES[P[i].place % SJ.PLACES.length]; };
    // level = the strongest gravity reached so far: Moon 1, Mars 2, Earth 3
    st.level = function (i) { return Math.min(3, P[i || 0].place + 1); };

    function restart(p, nextPlace) {
      if (nextPlace) { p.place++; p.padX = newPad(); p.pad0 = p.padX; }
      p.x = CX; p.y = START_Y; p.vy = 50; p.phase = 'fly'; newStars(p);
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
        if (place.id === 'earth') p.padX = Math.max(OX + 110, Math.min(OX + 690, p.pad0 + 110 * Math.sin(st.elapsed * 0.8)));   // a moving pad
        // stars: fly through one = +5 (no combo change)
        p.stars.forEach(function (sr) {
          if (!sr.got && Math.abs(sr.x - p.x) < 40 && Math.abs(sr.y - p.y) < 46) {
            sr.got = true; p.score += 5; p.pop.add('⭐+5', sr.x, sr.y - 30, '#ffd84a', 30); SJ.sfx('ok', 1);
            if (SJ.FX) SJ.FX.burst(sr.x, sr.y, '#ffd84a', 12);
          }
        });
        p.vy += (place.g - (p.thrust ? THRUST : 0)) * dt;           // gravity pulls down, the engine pushes up
        p.vy = Math.max(-160, p.vy);
        p.y = Math.max(CEILING, p.y + p.vy * dt);
        if (p.y === CEILING && p.vy < 0) p.vy = 0;
        p.x = Math.max(60, Math.min(VWS - 60, p.x + inp.x * SIDE * dt));
        if (p.y + HALF_H >= GROUND) {
          p.y = GROUND - HALF_H;
          var onPad = Math.abs(p.x - p.padX) <= PAD_W / 2, slow = p.vy <= SAFE;
          if (onPad && slow) {
            var perfect = p.vy <= PERFECT, centre = Math.abs(p.x - p.padX) <= 18;
            SJ.award(p, (perfect ? 30 : 20) + (centre ? 10 : 0), { x: p.x, y: GROUND - 140, color: perfect ? '#ffd84a' : '#a3ff4f', perfect: perfect || centre,
              size: 36, label: SJ.t(lang, perfect ? 'perfectLand' : 'landed') + (centre ? '  🎯' : '') });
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
      ctx.fillStyle = place.sky; ctx.fillRect(0, 0, VWS, SJ.VH);
      if (place.id !== 'earth') {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        for (var s = 0; s < 40 + (VWS - SJ.VW) / 20; s++) ctx.fillRect((s * 197) % VWS, 150 + (s * 113) % 560, 2, 2);
      }
      if (place.id === 'moon') SJ.emoji(ctx, '🌍', VWS - 190, 300, 70);              // the Earth in the Moon's sky
      if (place.id === 'earth') { SJ.emoji(ctx, '☁️', CX - 260, 300, 70); SJ.emoji(ctx, '☁️', CX + 300, 420, 56); }
      ctx.fillStyle = place.ground; ctx.fillRect(0, GROUND, VWS, SJ.VH - GROUND);
      // ground details: craters on the Moon, rocks on Mars, grass on Earth
      for (var gk = 0; gk < VWS / 90; gk++) {
        var gx = (gk * 137 + 40) % VWS, gy = GROUND + 22 + (gk * 53) % 70;
        if (place.id === 'moon') { ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.ellipse(gx, gy, 26 + gk % 3 * 10, 8 + gk % 2 * 3, 0, 0, Math.PI * 2); ctx.fill(); }
        else if (place.id === 'mars') { ctx.fillStyle = 'rgba(90,30,10,0.35)'; ctx.beginPath(); ctx.ellipse(gx, gy, 14 + gk % 3 * 5, 7, 0, Math.PI, 2 * Math.PI); ctx.fill(); }
        else { ctx.strokeStyle = 'rgba(30,90,30,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx - 6, gy + 6); ctx.lineTo(gx - 2, gy - 6); ctx.moveTo(gx, gy + 6); ctx.lineTo(gx + 2, gy - 8); ctx.moveTo(gx + 6, gy + 6); ctx.lineTo(gx + 8, gy - 4); ctx.stroke(); }
      }
      // stars still in the sky
      p.stars.forEach(function (sr, k) { if (!sr.got) SJ.emoji(ctx, '⭐', sr.x, sr.y + 3 * Math.sin(st.elapsed * 4 + k), 40); });
      // landing pad (+ the centre mark: land on it for +10)
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(p.padX - PAD_W / 2, GROUND - 10, PAD_W, 14);
      ctx.fillStyle = '#ff5468'; ctx.fillRect(p.padX - 3, GROUND - 24, 6, 14);
      ctx.fillStyle = '#1d1d1d';
      for (var k = 0; k < PAD_W; k += 34) ctx.fillRect(p.padX - PAD_W / 2 + k, GROUND - 10, 17, 14);
      // where am I + how strong is gravity here
      SJ.text(ctx, place[lang], CX, 112, 40, '#fff');
      SJ.PLACES.forEach(function (pl, k) {
        var on = pl.id === place.id, bx = OX + 70 + k * 230;
        ctx.fillStyle = on ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.25)';
        ctx.fillRect(bx, 150, 200, 34);
        SJ.text(ctx, pl[lang] + ' ' + SJ.t(lang, 'gravity') + ' ' + '▮'.repeat(Math.round(pl.g / 25)), bx + 100, 167, 18, on ? '#1d1d1d' : '#fff');
      });
      // speed meter (right): green while slow enough to land
      var v = Math.max(0, p.vy), frac = Math.min(1, v / (SAFE * 2.5)), MXR = VWS - 60;
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(MXR, 260, 34, 400);
      ctx.fillStyle = 'rgba(81,207,102,0.5)'; ctx.fillRect(MXR, 660 - 400 * (SAFE / (SAFE * 2.5)), 34, 400 * (SAFE / (SAFE * 2.5)));
      ctx.fillStyle = 'rgba(255,216,74,0.55)'; ctx.fillRect(MXR, 660 - 400 * (PERFECT / (SAFE * 2.5)), 34, 400 * (PERFECT / (SAFE * 2.5)));   // perfect band
      ctx.fillStyle = v <= PERFECT ? '#ffd84a' : (v <= SAFE ? '#51cf66' : '#ff6b6b'); ctx.fillRect(MXR + 8, 656 - 392 * frac, 18, 392 * frac);
      SJ.text(ctx, SJ.t(lang, 'speed'), MXR + 17, 214, 20, '#fff');
      SJ.text(ctx, String(Math.round(v)), MXR + 17, 242, 24, v <= PERFECT ? '#ffd84a' : (v <= SAFE ? '#51cf66' : '#ff6b6b'), 'center', '800');
      // gravity arrow under the rocket
      if (p.phase === 'fly') {
        var len = 20 + place.g * 0.6;
        ctx.strokeStyle = '#ffa8a8'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(p.x - 60, p.y - 20); ctx.lineTo(p.x - 60, p.y - 20 + len); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x - 70, p.y - 30 + len); ctx.lineTo(p.x - 60, p.y - 18 + len); ctx.lineTo(p.x - 50, p.y - 30 + len); ctx.stroke();
        SJ.text(ctx, SJ.t(lang, 'gravity'), p.x - 60, p.y - 36, 18, '#ffa8a8');
      }
      if (p.phase === 'crash') SJ.emoji(ctx, '💥', p.x, p.y, 110);
      else { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1.25, 1.25); drawRocket(ctx, 0, 0, p.thrust && p.phase === 'fly'); ctx.restore(); }   // 25% bigger
      if (p.reveal) {
        var rw = Math.min(VWS - 160, 760);
        ctx.fillStyle = 'rgba(201,42,42,0.93)'; ctx.fillRect(CX - rw / 2, 400, rw, 90);
        SJ.fitText(ctx, p.reveal.text, CX, 445, rw - 40, 38, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
