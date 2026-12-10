// 脊椎動物分類 — Unit 3 (p.17: animals with / without a backbone; the five vertebrate groups).
// ONE specimen card falls (about 3.8 s to the boxes at the start, 3.4 s at the end, if you leave it; user 7 Dec: 1.5× faster). ←→ moves it between 6 boxes:
// 魚類 · 兩棲類 · 爬行類 · 鳥類 · 哺乳類 · 無脊椎動物. A drops it at once: the earlier, the bigger the SPEED bonus
// (risk / reward). Easy animals first; trick animals (鯨, 蝙蝠, 企鵝, 海馬, 八爪魚…) come in later, +5 each.
// No animal comes twice in one round; animals from the round before come last.
// Right box: 10 + speed bonus (+5 trick) + combo / FEVER. Wrong box: no points lost, 1 s pause, the game names
// the right group (e.g. 「蝙蝠是哺乳類」).
// WIDE (8 Dec, user: 「畫面有點小」): the play area is as wide as the screen allows (SJ.stageVW, 800–1600, set by
// main.js); lanes, cards and text grow with it. No task lines at the top any more (they covered the play area).
(function (SJ) {
  var LANES = ['fish', 'amph', 'rept', 'bird', 'mamm', 'inv'];
  var BOX_Y = 748, BOX_H = 142;
  // FALL = speed in px/s for the old 444 px fall (252 → 696): about 3.8 s → 3.4 s. Each round scales it to its own
  // fall height, so the TIME stays the same whatever the screen size.
  var FALL = [117, 132], OLD_FALL = 444, DROP_V = 1500, FREEZE = 1.0, NEXT_GAP = 0.35, REPEAT = 0.28, REPEAT_EVERY = 0.13;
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
  // a round sticky toe pad / disc (geckos, tree frogs)
  function pads(ctx, color, x, y, ang, len) {
    for (var k = -1; k <= 1; k++) {
      var a = ang + k * 0.55, tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len;
      ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tx, ty, 3.2, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
    }
    ctx.lineWidth = 3;
  }
  // a smooth body along a wavy centre line (eels): w(t) = half width at t (0 = tail, 1 = head)
  function wavyBody(ctx, fill, pts, w) {
    var top = [], bot = [];
    for (var k = 0; k < pts.length; k++) {
      var a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      var nx = -dy / l, ny = dx / l, hw = w(k / (pts.length - 1));
      top.push([pts[k][0] + nx * hw, pts[k][1] + ny * hw]); bot.push([pts[k][0] - nx * hw, pts[k][1] - ny * hw]);
    }
    shape(ctx, fill, function () {
      ctx.moveTo(top[0][0], top[0][1]);
      top.forEach(function (q) { ctx.lineTo(q[0], q[1]); });
      var bb = bot[bot.length - 1];
      ctx.lineTo(bb[0], bb[1]);
      for (var k = bot.length - 1; k >= 0; k--) ctx.lineTo(bot[k][0], bot[k][1]);
      ctx.closePath();
    });
    return { top: top, bot: bot };
  }
  function sCurve(x0, x1, amp, waves, n) {
    var out = [];
    for (var k = 0; k <= n; k++) { var t = k / n; out.push([x0 + (x1 - x0) * t, Math.sin(t * Math.PI * 2 * waves + 0.6) * amp * (0.5 + 0.5 * (1 - t))]); }
    return out;
  }
  var PICS = {
    seahorse: function (ctx) {
      var c = '#f4a261', d = '#e07a3a';
      // dorsal fin on the back
      shape(ctx, '#ffd08a', function () { ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-24, 0, -12, 14); ctx.quadraticCurveTo(-8, 6, -6, -4); ctx.closePath(); });
      // curled tail
      tube(ctx, c, 9, function () { ctx.moveTo(2, 22); ctx.quadraticCurveTo(-2, 40, 10, 42); ctx.quadraticCurveTo(20, 40, 16, 32); ctx.quadraticCurveTo(12, 28, 9, 33); });
      // body: belly bulges forward
      shape(ctx, c, function () {
        ctx.moveTo(-2, -26); ctx.quadraticCurveTo(-14, -6, -6, 10); ctx.quadraticCurveTo(-2, 20, 2, 26);
        ctx.quadraticCurveTo(12, 18, 16, 6); ctx.quadraticCurveTo(18, -8, 10, -22); ctx.closePath();
      });
      // ridges on the belly
      ctx.strokeStyle = d; ctx.lineWidth = 2;
      [-12, -4, 4, 12].forEach(function (y) { ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(14, y + 1); ctx.stroke(); });
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      // head with a long snout and a little crown
      shape(ctx, c, function () { ctx.moveTo(12, -34); ctx.lineTo(36, -31); ctx.quadraticCurveTo(40, -28, 36, -25); ctx.lineTo(12, -22); ctx.closePath(); });
      ell(ctx, c, 4, -30, 12, 11);
      shape(ctx, d, function () { ctx.moveTo(-2, -40); ctx.lineTo(1, -46); ctx.lineTo(4, -40); ctx.lineTo(7, -45); ctx.lineTo(9, -39); ctx.closePath(); });
      eye(ctx, 6, -31, 4.5);
    },
    eel: function (ctx) {
      // long S-shaped body (olive back, pale belly), a thin fin along the back to the tail, rounded head
      var pts = sCurve(-48, 30, 11, 1.05, 28), c = '#5f7340';
      var w = function (t) { return 2.5 + 8 * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2); };
      // the fin: a thin light band along the top edge, from the middle of the body to the tail
      var fin = [], i0 = Math.round(pts.length * 0.2), i1 = Math.round(pts.length * 0.72);
      for (var k = i0; k <= i1; k++) {
        var a2 = pts[k - 1], b2 = pts[Math.min(pts.length - 1, k + 1)], dx = b2[0] - a2[0], dy = b2[1] - a2[1], l = Math.hypot(dx, dy) || 1;
        fin.push([pts[k][0] + dy / l * (w(k / (pts.length - 1)) + 5), pts[k][1] - dx / l * (w(k / (pts.length - 1)) + 5)]);
      }
      shape(ctx, '#a8b56c', function () {
        ctx.moveTo(pts[i0][0], pts[i0][1]);
        fin.forEach(function (q) { ctx.lineTo(q[0], q[1]); });
        ctx.lineTo(pts[i1][0], pts[i1][1]); ctx.closePath();
      });
      var bd = wavyBody(ctx, c, pts, w);
      ctx.strokeStyle = '#b9c48a'; ctx.lineWidth = 3; ctx.beginPath();
      bd.bot.slice(3, -3).forEach(function (q, k) { if (k) ctx.lineTo(q[0], q[1] - 3); else ctx.moveTo(q[0], q[1] - 3); }); ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      var h = pts[pts.length - 1];
      ell(ctx, c, h[0] + 2, h[1], 11, 9.5);                                   // rounded head
      ell(ctx, '#7f9455', h[0] - 10, h[1] + 7, 6, 3.5, 0.5);                  // small fin behind the head
      ctx.beginPath(); ctx.moveTo(h[0] + 13, h[1] + 3); ctx.quadraticCurveTo(h[0] + 8, h[1] + 6, h[0] + 3, h[1] + 4); ctx.stroke();   // mouth
      eye(ctx, h[0] + 4, h[1] - 3, 3.5);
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
    // 蠑螈: side view, slim, dark brown with orange spots (like the Hong Kong newt), flat paddle tail
    newt: function (ctx) {
      var c = '#5a3d2b', o = '#ff7b3d';
      tube(ctx, c, 5, function () { ctx.moveTo(-8, 8); ctx.lineTo(-14, 20); ctx.lineTo(-19, 21); });
      tube(ctx, c, 5, function () { ctx.moveTo(18, 8); ctx.lineTo(22, 19); ctx.lineTo(27, 20); });
      shape(ctx, c, function () {
        ctx.moveTo(42, -2); ctx.quadraticCurveTo(40, -12, 28, -10);                       // head
        ctx.quadraticCurveTo(6, -12, -14, -8);                                               // back
        ctx.quadraticCurveTo(-34, -12, -50, -2);                                             // top of the flat tail
        ctx.quadraticCurveTo(-34, 8, -14, 8);                                                // bottom of the tail
        ctx.quadraticCurveTo(10, 12, 28, 8); ctx.quadraticCurveTo(42, 8, 42, -2); ctx.closePath();
      });
      [[-30, 1], [-16, 3], [-2, 5], [12, 5], [24, 3]].forEach(function (q) { dot(ctx, o, q[0], q[1], 3); });
      ctx.strokeStyle = o; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -9); ctx.quadraticCurveTo(10, -12, 24, -9); ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      tube(ctx, c, 5, function () { ctx.moveTo(-2, 8); ctx.lineTo(-6, 21); ctx.lineTo(-1, 23); });
      tube(ctx, c, 5, function () { ctx.moveTo(26, 8); ctx.lineTo(31, 18); ctx.lineTo(36, 18); });
      ctx.beginPath(); ctx.moveTo(42, 1); ctx.lineTo(34, 2); ctx.stroke();
      eye(ctx, 34, -5, 3.5);
    },
    // 娃娃魚 (Chinese giant salamander): seen from above, huge flat head, tiny eyes, wrinkled skin folds along the sides
    gsal: function (ctx) {
      var c = '#7d6450', d = '#5a4636';
      tube(ctx, c, 7, function () { ctx.moveTo(14, -12); ctx.lineTo(20, -26); ctx.lineTo(26, -28); });
      tube(ctx, c, 7, function () { ctx.moveTo(14, 12); ctx.lineTo(20, 26); ctx.lineTo(26, 28); });
      tube(ctx, c, 7, function () { ctx.moveTo(-18, -10); ctx.lineTo(-22, -24); ctx.lineTo(-16, -28); });
      tube(ctx, c, 7, function () { ctx.moveTo(-18, 10); ctx.lineTo(-22, 24); ctx.lineTo(-16, 28); });
      shape(ctx, c, function () {
        ctx.moveTo(-26, -9); ctx.quadraticCurveTo(-44, -6, -52, 0); ctx.quadraticCurveTo(-44, 6, -26, 9);     // tail
        for (var x = -26; x < 16; x += 7) ctx.quadraticCurveTo(x + 3.5, 15, x + 7, 11);                      // wrinkly side
        ctx.quadraticCurveTo(26, 13, 30, 18); ctx.quadraticCurveTo(54, 16, 52, 0); ctx.quadraticCurveTo(54, -16, 30, -18);   // wide flat head
        ctx.quadraticCurveTo(26, -13, 16, -11);
        for (var x2 = 16; x2 > -26; x2 -= 7) ctx.quadraticCurveTo(x2 - 3.5, -15, x2 - 7, -11);
        ctx.closePath();
      });
      [[-14, -3], [-2, 4], [8, -4], [-30, 1], [38, 8], [20, 2]].forEach(function (q) { dot(ctx, d, q[0], q[1], 3.2); });
      dot(ctx, '#111', 42, -9, 2.2); dot(ctx, '#111', 42, 9, 2.2);                        // tiny eyes
    },
    // 六角恐龍 (axolotl): front view, pink smiling face, 3 feathery gills on each side = the six "horns"
    axolotl: function (ctx) {
      var c = '#f9a8c9', g = '#e0457b';
      [-1, 1].forEach(function (sd) {
        [-0.5, 0, 0.5].forEach(function (a) {
          var ang = (sd < 0 ? Math.PI : 0) + sd * a - sd * 0.15, x0 = sd * 22, y0 = -8 + a * 10, x1 = x0 + Math.cos(ang) * 22, y1 = y0 - 10 + Math.sin(ang) * 18;
          tube(ctx, g, 4, function () { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); });
          ctx.strokeStyle = g; ctx.lineWidth = 2.5;
          for (var f = 0.35; f <= 0.95; f += 0.2) {
            var fx = x0 + (x1 - x0) * f, fy = y0 + (y1 - y0) * f;
            ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + sd * 1, fy - 6); ctx.moveTo(fx, fy); ctx.lineTo(fx + sd * 1, fy + 6); ctx.stroke();
          }
          ctx.strokeStyle = OUT; ctx.lineWidth = 3;
        });
      });
      ell(ctx, c, 0, 30, 16, 12);                                   // body peeking below
      tube(ctx, c, 6, function () { ctx.moveTo(-12, 30); ctx.lineTo(-22, 40); });
      tube(ctx, c, 6, function () { ctx.moveTo(12, 30); ctx.lineTo(22, 40); });
      ell(ctx, c, 0, 2, 30, 22);                                     // big round head
      dot(ctx, '#ff7aa8', -20, 10, 5); dot(ctx, '#ff7aa8', 20, 10, 5);   // cheeks
      dot(ctx, '#111', -13, -2, 4); dot(ctx, '#111', 13, -2, 4);
      dot(ctx, '#fff', -12, -3.5, 1.3); dot(ctx, '#fff', 14, -3.5, 1.3);
      ctx.beginPath(); ctx.arc(0, 2, 12, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();       // smile
    },
    // 壁虎 (gecko): seen from above, pale with brown spots, splayed legs with round sticky toe pads
    gecko: function (ctx) {
      var c = '#d8c7a0', d = '#9a7b55';
      tube(ctx, c, 8, function () { ctx.moveTo(0, 14); ctx.quadraticCurveTo(4, 34, 18, 44); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
        var sx = q[0], fy = q[1] < 0 ? -12 : 10, ex = sx * 22, ey = fy + (q[1] < 0 ? -10 : 8);
        tube(ctx, c, 5, function () { ctx.moveTo(sx * 6, fy); ctx.lineTo(sx * 16, fy + (q[1] < 0 ? 2 : -2)); ctx.lineTo(ex, ey); });
        ctx.strokeStyle = OUT; pads(ctx, c, ex, ey, Math.atan2(ey - fy, ex - sx * 16), 7);
      });
      ell(ctx, c, 0, -1, 10, 19);
      ell(ctx, c, 0, -26, 10, 11);
      [[0, -8], [-4, 2], [4, 6], [0, 12], [-3, -16]].forEach(function (q) { dot(ctx, d, q[0], q[1], 2.4); });
      eye(ctx, -8, -29, 3.5); eye(ctx, 8, -29, 3.5);
    },
    // 盧氏小樹蛙 (Romer's tree frog): a small brown frog clinging to a green leaf, round toe discs
    treefrog: function (ctx) {
      var c = '#c49a6c', d = '#7a5232', leaf = '#4caf50';
      shape(ctx, leaf, function () { ctx.moveTo(-46, 30); ctx.quadraticCurveTo(-30, -44, 44, -34); ctx.quadraticCurveTo(30, 40, -46, 30); ctx.closePath(); });
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-40, 26); ctx.quadraticCurveTo(0, 4, 38, -30); ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
        var sx = q[0], back = q[1] > 0, x0 = sx * 9, y0 = back ? 12 : -4;
        var kx = sx * (back ? 22 : 18), ky = back ? 14 : -8, ex = sx * (back ? 18 : 22), ey = back ? 28 : -20;
        tube(ctx, c, 5, function () { ctx.moveTo(x0, y0); ctx.lineTo(kx, ky); ctx.lineTo(ex, ey); });
        ctx.strokeStyle = OUT; pads(ctx, '#e7c79a', ex, ey, Math.atan2(ey - ky, ex - kx), 6);
      });
      ell(ctx, c, 0, 4, 13, 16);
      ell(ctx, c, 0, -12, 12, 9);
      ctx.strokeStyle = d; ctx.lineWidth = 2.5;                          // the dark X on its back
      ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, 10); ctx.moveTo(6, -2); ctx.lineTo(-6, 10); ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      eye(ctx, -8, -16, 4.5); eye(ctx, 8, -16, 4.5);
    },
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
      // long legs with knees, big feet
      tube(ctx, pink, 5, function () { ctx.moveTo(-6, 18); ctx.lineTo(-2, 32); ctx.lineTo(-10, 46); ctx.lineTo(-2, 47); });
      tube(ctx, pink, 5, function () { ctx.moveTo(8, 18); ctx.lineTo(14, 32); ctx.lineTo(8, 46); ctx.lineTo(16, 47); });
      // fluffy black body with white wing and tail plumes
      shape(ctx, '#f4f4f4', function () { ctx.moveTo(-26, -4); ctx.quadraticCurveTo(-46, -16, -44, 2); ctx.quadraticCurveTo(-42, 14, -26, 8); ctx.closePath(); });
      shape(ctx, '#333', function () {
        ctx.moveTo(-28, 4);
        for (var k = 0; k <= 6; k++) { var a = Math.PI + k * Math.PI / 6; ctx.quadraticCurveTo(Math.cos(a - 0.26) * 34 + 2, Math.sin(a - 0.26) * 22 + 4, Math.cos(a) * 30 + 2, Math.sin(a) * 20 + 4); }
        ctx.quadraticCurveTo(10, 24, -6, 22); ctx.quadraticCurveTo(-24, 20, -28, 4); ctx.closePath();
      });
      shape(ctx, '#f4f4f4', function () { ctx.moveTo(-6, 0); ctx.quadraticCurveTo(10, -6, 20, 2); ctx.quadraticCurveTo(10, 10, -6, 0); ctx.closePath(); });
      // long pink neck and small head
      tube(ctx, pink, 7, function () { ctx.moveTo(22, -6); ctx.quadraticCurveTo(28, -24, 22, -40); });
      ell(ctx, pink, 23, -42, 8, 7);
      shape(ctx, '#e9c46a', function () { ctx.moveTo(29, -45); ctx.lineTo(40, -42); ctx.lineTo(29, -38); ctx.closePath(); });
      eye(ctx, 23, -44, 3.6);
    },
    kiwi: function (ctx) {
      var c = '#8b5e34', l = '#b07d4f';
      // strong legs with 3 toes
      [[-6, -14], [10, 6]].forEach(function (q) {
        tube(ctx, '#d4a373', 5, function () { ctx.moveTo(q[0], 20); ctx.lineTo(q[0] - 1, 36); });
        tube(ctx, '#d4a373', 3, function () { ctx.moveTo(q[0] - 1, 36); ctx.lineTo(q[0] - 9, 40); ctx.moveTo(q[0] - 1, 36); ctx.lineTo(q[0] + 1, 42); ctx.moveTo(q[0] - 1, 36); ctx.lineTo(q[0] + 8, 39); });
      });
      // round fluffy body (soft bumpy edge) and small head
      shape(ctx, c, function () {
        var n = 18;
        for (var k = 0; k <= n; k++) { var a = k / n * Math.PI * 2, rr = k % 2 ? 26 : 28.5, x = -4 + Math.cos(a) * rr * 1.12, y = 4 + Math.sin(a) * rr * 0.86; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.closePath();
      });
      ell(ctx, c, 22, -6, 11, 10);
      // soft feather marks
      ctx.strokeStyle = l; ctx.lineWidth = 2.5;
      [[-22, -4], [-12, -12], [-14, 8], [-2, -2], [4, 12], [8, -10]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); });
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      // long, thin, slightly curved beak
      tube(ctx, '#f1e3b3', 4, function () { ctx.moveTo(30, -4); ctx.quadraticCurveTo(44, 2, 50, 22); });
      dot(ctx, '#111', 25, -9, 2.6); dot(ctx, '#fff', 25.8, -9.8, 0.9);
    },
    platypus: function (ctx) {
      var c = '#8b5a3c', d = '#5e3a24', bill = '#4a4f57';
      // flat beaver-like tail
      shape(ctx, d, function () { ctx.moveTo(-24, -2); ctx.quadraticCurveTo(-50, -12, -52, 4); ctx.quadraticCurveTo(-50, 18, -24, 10); ctx.closePath(); });
      ctx.strokeStyle = '#7a4c30'; ctx.lineWidth = 1.5;
      [-42, -36, -30].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x, 10); ctx.stroke(); });
      ctx.strokeStyle = OUT; ctx.lineWidth = 3;
      // webbed feet
      [[-12, 1], [14, 1]].forEach(function (q) {
        shape(ctx, d, function () { ctx.moveTo(q[0] - 3, 14); ctx.lineTo(q[0] - 10, 26); ctx.quadraticCurveTo(q[0], 30, q[0] + 9, 26); ctx.lineTo(q[0] + 4, 14); ctx.closePath(); });
      });
      // low furry body
      ell(ctx, c, -2, 4, 28, 15);
      // the duck bill: wide, flat and rounded
      shape(ctx, bill, function () { ctx.moveTo(24, -6); ctx.quadraticCurveTo(34, -12, 48, -8); ctx.quadraticCurveTo(56, 0, 48, 8); ctx.quadraticCurveTo(34, 10, 24, 6); ctx.closePath(); });
      dot(ctx, '#2a2d33', 44, -3, 1.6); dot(ctx, '#2a2d33', 44, 3, 1.6);
      eye(ctx, 18, -5, 3.8);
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
  var lastShown = [];                                   // animals of the round before (kept while the page is open)

  SJ.makeVertebrate = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x7e57ab1e);
    var P = [];
    for (var i = 0; i < n; i++) {
      P.push({ card: null, gapT: 0.6, score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(),
               recent: [], holdDir: 0, holdT: 0, boxFx: null, count: 0 });
    }
    // geometry for this round: wide screens get a wide play area (bigger lanes, cards and text)
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), LW = VWS / LANES.length;
    var K = Math.min(1.6, LW / (SJ.VW / LANES.length));            // 1 at 800 wide, up to 1.6
    var CARD_W = Math.round(122 * K), CARD_H = Math.round(112 * K);
    var TOP_Y = 80 + CARD_H / 2 + 44, LAND_Y = BOX_Y - CARD_H / 2 + 4, SPEED = (LAND_Y - TOP_Y) / OLD_FALL;
    function laneX(k) { return LW * (k + 0.5); }
    SJ.laneX = laneX;
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
    st.done = function () { return false; };
    // level 1: easy animals · level 2: about half are trick animals · level 3: mostly trick animals, a bit faster
    st.level = function () { return st.elapsed < 12 ? 1 : (st.elapsed < 27 ? 2 : 3); };
    var TRICK_SHARE = [0, 0.45, 0.7];

    // NO animal twice in one round (user, 7 Dec: 「請不要重複」). There are 58 animals (10 Dec: +14 for 50 s rounds);
    // even a very fast player sees about 48 in 50 s. Animals from the previous round come last, so 再玩一次 shows new animals first.
    var shown = [], avoid = lastShown.slice();
    lastShown = shown;
    function pick(p) {
      var all = SJ.VERTEBRATES, wantTrick = r() < TRICK_SHARE[st.level() - 1];
      if (all.every(function (d) { return shown.indexOf(d) >= 0; })) shown.length = 0;   // all seen: start again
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
      p.card = { d: d, lane: lane, x: laneX(lane), y: TOP_Y, dropping: false, bonus: 0 };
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
      var c = p.card, ok = LANES[c.lane] === c.d.g, x = laneX(c.lane);
      if (ok) {
        var trick = SJ.isTrick(c.d);
        SJ.award(p, 10 + c.bonus + (trick ? 5 : 0), { x: x, y: BOX_Y - 70, color: GROUP_COLOR[c.d.g], perfect: trick || c.bonus >= 7,
          label: c.bonus ? '⚡' : '', size: 36 });          // no 「陷阱題」 label (user, 7 Dec); the +5 stays
        p.boxFx = { lane: c.lane, ok: true, t: 0.5 };
        p.gapT = NEXT_GAP;
      } else {
        SJ.oops(p); SJ.penalty(p, x, BOX_Y - 70);                      // −5 (user, 10 Dec: every game where you pick an answer)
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
        c.x += (laneX(c.lane) - c.x) * Math.min(1, dt * 18);
        c.y += (c.dropping ? DROP_V : SJ.lerp(FALL[0], FALL[1], f) * SPEED) * dt;
        if (c.y >= LAND_Y) { c.y = LAND_Y; c.x = laneX(c.lane); land(p); }
      });
    };

    function card(ctx, c, lang) {
      var x = c.x - CARD_W / 2, y = c.y - CARD_H / 2;
      ctx.save(); ctx.shadowColor = '#3be8ff'; ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(16,26,54,0.97)'; SJ.UI.roundRect(ctx, x, y, CARD_W, CARD_H, 14); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(200,220,255,0.8)'; ctx.lineWidth = 2; SJ.UI.roundRect(ctx, x, y, CARD_W, CARD_H, 14); ctx.stroke();
      if (c.d.e.charAt(0) === '#') SJ.drawAnimal(ctx, c.d.e.slice(1), c.x, c.y - 14 * K, 74 * K);
      else SJ.emoji(ctx, c.d.e, c.x, c.y - 14 * K, 50 * K);
      SJ.fitText(ctx, c.d[lang], c.x, c.y + 36 * K, CARD_W - 10, Math.round(24 * Math.min(K, 1.35)), '#e8f1ff');
    }

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, c = p.card;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // lanes: faint columns, the card's column lights up
      LANES.forEach(function (g, k) {
        var x0 = LW * k, on = c && c.lane === k;
        ctx.fillStyle = on ? 'rgba(59,232,255,0.10)' : (k % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0)');
        ctx.fillRect(x0, 80, LW, BOX_Y - 80);
      });
      // boxes
      LANES.forEach(function (g, k) {
        var x0 = LW * k + 5, w = LW - 10, col = GROUP_COLOR[g], fx = p.boxFx, on = c && c.lane === k;
        var flashOk = fx && fx.ok && fx.lane === k, right = fx && !fx.ok && fx.lane === k, wrong = fx && !fx.ok && fx.wrong === k;
        ctx.save();
        if (on || flashOk || right) { ctx.shadowColor = right ? '#a3ff4f' : col; ctx.shadowBlur = 24; }
        ctx.fillStyle = flashOk ? col : (wrong ? 'rgba(255,84,104,0.55)' : (right && Math.sin(t * 20) > 0 ? 'rgba(163,255,79,0.6)' : 'rgba(14,22,46,0.95)'));
        SJ.UI.roundRect(ctx, x0, BOX_Y, w, BOX_H, 14); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = col; ctx.lineWidth = on ? 5 : 3; SJ.UI.roundRect(ctx, x0, BOX_Y, w, BOX_H, 14); ctx.stroke();
        SJ.fitText(ctx, SJ.t(lang, 'g_' + g), x0 + w / 2, BOX_Y + 66, w - 12, Math.round(26 * Math.min(K, 1.3)), flashOk ? '#060a17' : col);
      });
      if (c) {
        // drop guide + the speed bonus you would get right now
        ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(laneX(c.lane), c.y + CARD_H / 2 + 6); ctx.lineTo(laneX(c.lane), BOX_Y - 6); ctx.stroke(); ctx.setLineDash([]);
        card(ctx, c, lang);
        if (!c.dropping) {
          var sb = st.speedBonus(c);
          if (sb > 0) SJ.UI.glowText(ctx, '⚡+' + sb, c.x, c.y - CARD_H / 2 - 22, Math.round(26 * Math.min(K, 1.3)), '#ffc94a', 'center', '800', 8);
        }
      }
      if (p.reveal) {
        var rw = Math.min(VWS - 140, 900);
        ctx.fillStyle = 'rgba(30,110,50,0.95)'; SJ.UI.roundRect(ctx, (VWS - rw) / 2, 420, rw, 90, 16); ctx.fill();   // the right answer: green (9 Dec)
        SJ.fitText(ctx, p.reveal.text, VWS / 2, 465, rw - 40, 40, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
