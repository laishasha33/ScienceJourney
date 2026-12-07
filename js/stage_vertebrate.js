// 脊椎動物分類（中一）— Unit 3 (p.17: animals with / without a backbone; the five vertebrate groups).
// ONE specimen card falls (about 3.8 s to the boxes at the start, 3.4 s at the end, if you leave it; user 7 Dec: 1.5× faster). ←→ moves it between 6 boxes:
// 魚類 · 兩棲類 · 爬行類 · 鳥類 · 哺乳類 · 無脊椎動物. A drops it at once: the earlier, the bigger the SPEED bonus
// (risk / reward). Easy animals first; trick animals (鯨, 蝙蝠, 企鵝, 海馬, 八爪魚…) come in later, +5 each.
// No animal comes twice in one round; animals from the round before come last.
// Right box: 10 + speed bonus (+5 trick) + combo / FEVER. Wrong box: no points lost, 1 s pause, the game names
// the right group (e.g. 「蝙蝠是哺乳類」). The hint (Y) shows the features of every group.
(function (SJ) {
  var LANES = ['fish', 'amph', 'rept', 'bird', 'mamm', 'inv'], LW = 800 / 6;
  var TOP_Y = 252, BOX_Y = 748, CARD_W = 122, CARD_H = 112, LAND_Y = BOX_Y - CARD_H / 2 + 4;
  var FALL = [117, 132], DROP_V = 1500, FREEZE = 1.0, NEXT_GAP = 0.35, REPEAT = 0.28, REPEAT_EVERY = 0.13;
  var GROUP_COLOR = { fish: '#3be8ff', amph: '#a3ff4f', rept: '#ffc94a', bird: '#ff9ff3', mamm: '#ff7a59', inv: '#b8c2dd' };
  // animals that many students put in the wrong group (English names from js/content.js)
  var TRICK = ['Blue whale', 'Dolphin', 'Bat', 'Platypus', 'Seal', 'Pangolin', 'Penguin', 'Ostrich', 'Kiwi', 'Seahorse',
               'Eel', 'Giant salamander', 'Axolotl', 'Newt', 'Sea turtle', 'Octopus', 'Cuttlefish', 'Starfish', 'Jellyfish'];
  SJ.VERT_LANES = LANES;
  SJ.isTrick = function (d) { return TRICK.indexOf(d.en) >= 0; };

  // ── Emoji-style pictures for animals with no emoji (or an emoji that older Macs / Windows cannot show).
  // Each is drawn in a 100 x 100 box around (0, 0): flat colours, dark outline, white eye — like an emoji.
  var OUT = '#2b2b2b';
  function shape(ctx, fill, path) { ctx.beginPath(); path(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); }
  function ell(ctx, fill, x, y, rx, ry, rot) { shape(ctx, fill, function () { ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }); }
  function tube(ctx, fill, w, path) {                      // a thick outlined line (necks, tails, legs)
    ctx.lineWidth = w + 6; ctx.strokeStyle = OUT; ctx.beginPath(); path(); ctx.stroke();
    ctx.lineWidth = w; ctx.strokeStyle = fill; ctx.beginPath(); path(); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = OUT;
  }
  function eye(ctx, x, y, r) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  function dot(ctx, color, x, y, r) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function salamander(ctx, body, spots, wide, gills) {
    tube(ctx, body, 10, function () { ctx.moveTo(-26, 2); ctx.quadraticCurveTo(-40, -2, -48, -12); });
    tube(ctx, body, 6, function () { ctx.moveTo(-14, 10); ctx.lineTo(-20, 24); });
    tube(ctx, body, 6, function () { ctx.moveTo(14, 10); ctx.lineTo(20, 24); });
    ell(ctx, body, 0, 2, 30, 12 * wide);
    if (gills) ['', '', ''].forEach(function (_, k) {
      tube(ctx, gills, 4, function () { ctx.moveTo(26 + k * 5, -8); ctx.lineTo(18 + k * 10, -24 + (k === 1 ? -4 : 0)); });
    });
    ell(ctx, body, 30, -2, 14, 11 * wide);
    if (spots) [[-14, 0], [0, -4], [12, 3], [-24, -2]].forEach(function (q) { dot(ctx, spots, q[0], q[1], 3); });
    eye(ctx, 34, -5, 4);
    if (gills) { ctx.beginPath(); ctx.arc(36, 0, 5, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  }
  var PICS = {
    seahorse: function (ctx) {
      var c = '#f4a261';
      tube(ctx, c, 8, function () { ctx.moveTo(0, 26); ctx.quadraticCurveTo(-10, 40, 4, 42); ctx.quadraticCurveTo(14, 42, 10, 34); });
      tube(ctx, c, 18, function () { ctx.moveTo(2, -24); ctx.bezierCurveTo(-16, -6, 16, 8, 0, 26); });
      shape(ctx, '#ffd08a', function () { ctx.moveTo(-8, -6); ctx.quadraticCurveTo(-26, 2, -10, 14); ctx.closePath(); });
      ell(ctx, c, 4, -30, 13, 12);
      shape(ctx, c, function () { ctx.moveTo(12, -36); ctx.lineTo(36, -33); ctx.lineTo(36, -25); ctx.lineTo(12, -24); ctx.closePath(); });
      eye(ctx, 6, -32, 5);
    },
    eel: function (ctx) {
      tube(ctx, '#7a8f5a', 16, function () { ctx.moveTo(-44, 10); ctx.bezierCurveTo(-26, -16, -6, 28, 14, 2); ctx.quadraticCurveTo(26, -12, 40, -8); });
      eye(ctx, 36, -10, 4);
    },
    goldfish: function (ctx) {
      shape(ctx, '#ffb24d', function () { ctx.moveTo(-12, -7); ctx.quadraticCurveTo(-36, -30, -50, -20); ctx.quadraticCurveTo(-40, 0, -50, 20); ctx.quadraticCurveTo(-36, 30, -12, 7); ctx.closePath(); });
      shape(ctx, '#ffb24d', function () { ctx.moveTo(-6, -14); ctx.quadraticCurveTo(4, -32, 14, -14); ctx.closePath(); });
      ell(ctx, '#ff8c1a', 2, 0, 24, 17);
      eye(ctx, 14, -4, 5);
    },
    toad: function (ctx) {
      ell(ctx, '#8a6a3e', -26, 22, 11, 6); ell(ctx, '#8a6a3e', 26, 22, 11, 6);
      ell(ctx, '#9c7a4b', 0, 8, 32, 20);
      [[-14, 14], [10, 18], [18, 4], [-20, 2], [0, 22]].forEach(function (q) { dot(ctx, '#6f522d', q[0], q[1], 3.5); });
      eye(ctx, -12, -10, 7); eye(ctx, 12, -10, 7);
      ctx.beginPath(); ctx.arc(0, 2, 13, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    },
    newt: function (ctx) { salamander(ctx, '#ff7b3d', '#3a2a20', 1, null); },
    gsal: function (ctx) { salamander(ctx, '#7d6450', '#5a4636', 1.35, null); },
    axolotl: function (ctx) { salamander(ctx, '#f9a8c9', null, 1.1, '#e05a8a'); },
    chameleon: function (ctx) {
      var c = '#5cb85c';
      tube(ctx, c, 8, function () { ctx.moveTo(-24, 8); ctx.quadraticCurveTo(-46, 10, -40, 28); ctx.quadraticCurveTo(-34, 38, -27, 29); ctx.quadraticCurveTo(-24, 22, -31, 22); });
      tube(ctx, c, 6, function () { ctx.moveTo(-10, 14); ctx.lineTo(-14, 30); });
      tube(ctx, c, 6, function () { ctx.moveTo(14, 14); ctx.lineTo(18, 30); });
      shape(ctx, c, function () { ctx.moveTo(-28, 8); ctx.quadraticCurveTo(-4, -30, 24, -8); ctx.lineTo(40, 2); ctx.quadraticCurveTo(26, 18, -4, 18); ctx.quadraticCurveTo(-24, 18, -28, 8); ctx.closePath(); });
      ctx.strokeStyle = '#9be39b'; ctx.beginPath(); ctx.moveTo(-20, 8); ctx.quadraticCurveTo(0, -4, 20, 4); ctx.stroke(); ctx.strokeStyle = OUT;
      eye(ctx, 24, -2, 7);
    },
    ostrich: function (ctx) {
      var pink = '#f2a7a7';
      tube(ctx, pink, 5, function () { ctx.moveTo(-6, 22); ctx.lineTo(-10, 46); });
      tube(ctx, pink, 5, function () { ctx.moveTo(6, 22); ctx.lineTo(8, 46); });
      tube(ctx, pink, 7, function () { ctx.moveTo(14, -2); ctx.quadraticCurveTo(24, -20, 20, -38); });
      ell(ctx, '#f4f4f4', -30, 0, 10, 8);
      ell(ctx, '#3b3b3b', -4, 8, 28, 18);
      shape(ctx, '#e9c46a', function () { ctx.moveTo(26, -43); ctx.lineTo(37, -39); ctx.lineTo(26, -35); ctx.closePath(); });
      ell(ctx, pink, 21, -40, 7, 7);
      eye(ctx, 22, -42, 3);
    },
    kiwi: function (ctx) {
      tube(ctx, '#e9d8a6', 4, function () { ctx.moveTo(26, -2); ctx.lineTo(48, 14); });
      tube(ctx, '#d4a373', 4, function () { ctx.moveTo(-6, 22); ctx.lineTo(-8, 38); });
      tube(ctx, '#d4a373', 4, function () { ctx.moveTo(8, 22); ctx.lineTo(10, 38); });
      ell(ctx, '#8b5e34', -4, 4, 28, 22);
      ell(ctx, '#8b5e34', 20, -4, 11, 10);
      ctx.strokeStyle = '#5e3c1c'; ctx.lineWidth = 2;
      [[-20, 0], [-10, 12], [-2, -6], [6, 10]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - 5, q[1] + 4); ctx.stroke(); });
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      dot(ctx, '#111', 23, -7, 2.5);
    },
    platypus: function (ctx) {
      ell(ctx, '#6b4226', -34, 8, 14, 7);
      ell(ctx, '#3d3d3d', -12, 18, 7, 4); ell(ctx, '#3d3d3d', 12, 18, 7, 4);
      ell(ctx, '#8b5a3c', 0, 4, 28, 15);
      shape(ctx, '#3d3d3d', function () { SJ.UI.roundRect(ctx, 22, -4, 26, 13, 6); });
      eye(ctx, 18, -4, 4);
    },
    seal: function (ctx) {
      var c = '#9aa7b3', d = '#7d8a96';
      shape(ctx, d, function () { ctx.moveTo(-36, 12); ctx.lineTo(-50, 2); ctx.lineTo(-48, 22); ctx.closePath(); });
      ell(ctx, c, -6, 10, 34, 15, -0.15);
      ell(ctx, c, 26, -6, 14, 13);
      ell(ctx, d, 8, 22, 10, 5, 0.4);
      dot(ctx, '#111', 28, -9, 3); dot(ctx, '#111', 38, -4, 2.5);
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(38, -1); ctx.lineTo(48, -5); ctx.moveTo(38, 0); ctx.lineTo(48, 2); ctx.stroke(); ctx.lineWidth = 3;
    },
    pangolin: function (ctx) {
      var c = '#a47148';
      tube(ctx, c, 12, function () { ctx.moveTo(-26, 8); ctx.quadraticCurveTo(-44, 10, -46, 28); });
      tube(ctx, c, 6, function () { ctx.moveTo(-10, 18); ctx.lineTo(-12, 30); });
      tube(ctx, c, 6, function () { ctx.moveTo(12, 18); ctx.lineTo(14, 30); });
      ell(ctx, c, -2, 4, 30, 18);
      shape(ctx, '#c89f7a', function () { ctx.moveTo(22, -2); ctx.lineTo(46, 10); ctx.lineTo(22, 16); ctx.closePath(); });
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2;
      [-6, 4, 13].forEach(function (y, row) {
        for (var x = -22 + (row % 2) * 5; x <= 18; x += 10) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI); ctx.stroke(); }
      });
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      dot(ctx, '#111', 30, 6, 2.2);
    },
    starfish: function (ctx) {
      shape(ctx, '#ff8a5b', function () {
        for (var k = 0; k < 10; k++) {
          var a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? 18 : 44;
          if (k) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad + 4); else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad + 4);
        }
        ctx.closePath();
      });
      for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / 5; dot(ctx, '#ffd0b5', Math.cos(a) * 22, Math.sin(a) * 22 + 4, 3); dot(ctx, '#ffd0b5', Math.cos(a) * 32, Math.sin(a) * 32 + 4, 2.5); }
    },
    jelly: function (ctx) {
      [-18, -6, 6, 18].forEach(function (x) {
        tube(ctx, '#d9b3ff', 4, function () { ctx.moveTo(x, 6); ctx.quadraticCurveTo(x - 8, 20, x, 30); ctx.quadraticCurveTo(x + 8, 40, x, 48); });
      });
      shape(ctx, '#c77dff', function () {
        ctx.moveTo(-32, 8); ctx.arc(0, 8, 32, Math.PI, 2 * Math.PI);
        for (var x = 32; x > -32; x -= 16) ctx.quadraticCurveTo(x - 8, 16, x - 16, 8);
        ctx.closePath();
      });
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-6, -2, 18, 1.15 * Math.PI, 1.45 * Math.PI); ctx.stroke(); ctx.strokeStyle = OUT;
    }
  };
  SJ.ANIMAL_PICS = Object.keys(PICS);
  SJ.drawAnimal = function (ctx, name, x, y, size) {
    var f = PICS[name]; if (!f) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100);
    ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    f(ctx);
    ctx.restore();
  };

  SJ.vertAnswer = function (d, lang) {
    var g = SJ.t(lang, 'g_' + d.g);
    return lang === 'en' ? d.en + ' → ' + g : d[lang] + '是' + g;
  };
  SJ.laneX = function (k) { return LW * (k + 0.5); };
  var lastShown = [];                                   // animals of the round before (kept while the page is open)

  SJ.makeVertebrate = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x7e57ab1e);
    var P = [];
    for (var i = 0; i < n; i++) {
      P.push({ card: null, gapT: 0.6, score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(),
               recent: [], holdDir: 0, holdT: 0, boxFx: null, count: 0 });
    }
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    // level 1: easy animals · level 2: about half are trick animals · level 3: mostly trick animals, a bit faster
    st.level = function () { return st.elapsed < 12 ? 1 : (st.elapsed < 27 ? 2 : 3); };
    var TRICK_SHARE = [0, 0.45, 0.7];

    // NO animal twice in one round (user, 7 Dec: 「請不要重複」). There are 44 animals; even a very fast player sees
    // about 35 in 45 s. Animals from the previous round come last, so 再玩一次 shows new animals first.
    var shown = [], avoid = lastShown.slice();
    lastShown = shown;
    function pick(p) {
      var all = SJ.VERTEBRATES, wantTrick = r() < TRICK_SHARE[st.level() - 1];
      if (all.every(function (d) { return shown.indexOf(d) >= 0; })) shown.length = 0;   // all 44 seen: start again
      var last2 = p.recent.slice(-2).map(function (x) { return x.g; });
      function fresh(d) { return shown.indexOf(d) < 0 && p.recent.indexOf(d) < 0; }
      function notThree(d) { return !(last2.length === 2 && last2[0] === d.g && last2[1] === d.g); }   // not 3 of one group in a row
      function wanted(d) { return SJ.isTrick(d) === wantTrick; }
      function newToday(d) { return avoid.indexOf(d) < 0; }
      var tiers = [
        function (d) { return fresh(d) && wanted(d) && notThree(d) && newToday(d); },
        function (d) { return fresh(d) && wanted(d) && notThree(d); },
        function (d) { return fresh(d) && notThree(d); },
        fresh
      ], list = [];
      for (var k = 0; k < tiers.length && !list.length; k++) list = all.filter(tiers[k]);
      var d = list[Math.floor(r() * list.length)];
      shown.push(d);
      p.recent.push(d); if (p.recent.length > 5) p.recent.shift();
      return d;
    }
    function spawn(p) {
      var d = pick(p), right = LANES.indexOf(d.g), lane;
      do { lane = Math.floor(r() * LANES.length); } while (lane === right);   // never starts above the right box
      p.card = { d: d, lane: lane, x: SJ.laneX(lane), y: TOP_Y, dropping: false, bonus: 0 };
      p.count++;
    }
    // speed bonus if dropped now: 10 at the top, 0 at the boxes
    st.speedBonus = function (c) { return Math.max(0, Math.round(10 * (1 - (c.y - TOP_Y) / (LAND_Y - TOP_Y)))); };

    function move(p, dir) {
      var c = p.card;
      if (!c || c.dropping) return;
      var k = Math.max(0, Math.min(LANES.length - 1, c.lane + dir));
      if (k !== c.lane) { c.lane = k; SJ.sfx('move'); }
    }

    function land(p) {
      var c = p.card, ok = LANES[c.lane] === c.d.g, x = SJ.laneX(c.lane);
      if (ok) {
        var trick = SJ.isTrick(c.d);
        SJ.award(p, 10 + c.bonus + (trick ? 5 : 0), { x: x, y: BOX_Y - 70, color: GROUP_COLOR[c.d.g], perfect: trick || c.bonus >= 7,
          label: c.bonus ? '⚡' : '', size: 36 });          // no 「陷阱題」 label (user, 7 Dec); the +5 stays
        p.boxFx = { lane: c.lane, ok: true, t: 0.5 };
        p.gapT = NEXT_GAP;
      } else {
        SJ.oops(p);
        p.freeze = FREEZE;
        p.reveal = { text: SJ.vertAnswer(c.d, lang), t: FREEZE + 0.5 };
        p.boxFx = { lane: LANES.indexOf(c.d.g), ok: false, wrong: c.lane, t: FREEZE + 0.5 };
        p.gapT = FREEZE;
      }
      p.card = null;
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      var f = st.elapsed / st.duration;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.boxFx) { p.boxFx.t -= dt; if (p.boxFx.t <= 0) p.boxFx = null; }
        if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
        if (!p.card) { p.gapT -= dt; if (p.gapT <= 0 && p.freeze <= 0) spawn(p); return; }
        // ←→: one box per press; holding the stick / D-pad repeats
        if (inp.left) move(p, -1);
        if (inp.right) move(p, 1);
        var held = inp.x > 0.6 ? 1 : (inp.x < -0.6 ? -1 : 0);
        if (held !== p.holdDir) { p.holdDir = held; p.holdT = 0; }
        else if (held) { p.holdT += dt; if (p.holdT > REPEAT) { p.holdT -= REPEAT_EVERY; move(p, held); } }
        var c = p.card;
        if (inp.aPressed && !c.dropping) { c.dropping = true; c.bonus = st.speedBonus(c); SJ.sfx('drop'); }
        c.x += (SJ.laneX(c.lane) - c.x) * Math.min(1, dt * 18);
        c.y += (c.dropping ? DROP_V : SJ.lerp(FALL[0], FALL[1], f)) * dt;
        if (c.y >= LAND_Y) { c.y = LAND_Y; c.x = SJ.laneX(c.lane); land(p); }
      });
    };

    function card(ctx, c, lang) {
      var x = c.x - CARD_W / 2, y = c.y - CARD_H / 2;
      ctx.save(); ctx.shadowColor = '#3be8ff'; ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(16,26,54,0.97)'; SJ.UI.roundRect(ctx, x, y, CARD_W, CARD_H, 14); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(200,220,255,0.8)'; ctx.lineWidth = 2; SJ.UI.roundRect(ctx, x, y, CARD_W, CARD_H, 14); ctx.stroke();
      if (c.d.e.charAt(0) === '#') SJ.drawAnimal(ctx, c.d.e.slice(1), c.x, c.y - 14, 74);
      else SJ.emoji(ctx, c.d.e, c.x, c.y - 14, 50);
      SJ.fitText(ctx, c.d[lang], c.x, c.y + 36, CARD_W - 10, 24, '#e8f1ff');
    }

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, c = p.card;
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, t, 50);
      // task line
      ctx.fillStyle = 'rgba(6,10,23,0.92)'; ctx.fillRect(0, 80, SJ.VW, 104);
      SJ.fitText(ctx, SJ.t(lang, 'vertTask'), 400, 116, 740, 30, '#e8f1ff');
      SJ.fitText(ctx, SJ.tA(lang, 'vertSub'), 400, 156, 740, 22, '#ffc94a', 'center', '600');
      // lanes: faint columns, the card's column lights up
      LANES.forEach(function (g, k) {
        var x0 = LW * k, on = c && c.lane === k;
        ctx.fillStyle = on ? 'rgba(59,232,255,0.10)' : (k % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0)');
        ctx.fillRect(x0, 184, LW, BOX_Y - 184);
      });
      // boxes
      LANES.forEach(function (g, k) {
        var x0 = LW * k + 5, w = LW - 10, col = GROUP_COLOR[g], fx = p.boxFx, on = c && c.lane === k;
        var flashOk = fx && fx.ok && fx.lane === k, right = fx && !fx.ok && fx.lane === k, wrong = fx && !fx.ok && fx.wrong === k;
        ctx.save();
        if (on || flashOk || right) { ctx.shadowColor = right ? '#a3ff4f' : col; ctx.shadowBlur = 24; }
        ctx.fillStyle = flashOk ? col : (wrong ? 'rgba(255,84,104,0.55)' : (right && Math.sin(t * 20) > 0 ? 'rgba(163,255,79,0.6)' : 'rgba(14,22,46,0.95)'));
        SJ.UI.roundRect(ctx, x0, BOX_Y, w, 142, 14); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = col; ctx.lineWidth = on ? 5 : 3; SJ.UI.roundRect(ctx, x0, BOX_Y, w, 142, 14); ctx.stroke();
        SJ.fitText(ctx, SJ.t(lang, 'g_' + g), x0 + w / 2, BOX_Y + 66, w - 12, 26, flashOk ? '#060a17' : col);
      });
      if (c) {
        // drop guide + the speed bonus you would get right now
        ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(SJ.laneX(c.lane), c.y + CARD_H / 2 + 6); ctx.lineTo(SJ.laneX(c.lane), BOX_Y - 6); ctx.stroke(); ctx.setLineDash([]);
        card(ctx, c, lang);
        if (!c.dropping) {
          var sb = st.speedBonus(c);
          if (sb > 0) SJ.UI.glowText(ctx, '⚡+' + sb, c.x, c.y - CARD_H / 2 - 22, 26, '#ffc94a', 'center', '800', 8);
        }
      }
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 70, 420, SJ.VW - 140, 90, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 400, 465, SJ.VW - 180, 40, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
