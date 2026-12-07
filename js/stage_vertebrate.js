// 脊椎動物分類（中一）— Unit 3: the five vertebrate groups.
// Specimen cards fall slowly (5–8 s from top to net), at most 3 on screen (4 in the second half).
// ←→ moves the net. Catch ONLY animals of the TARGET group; the target changes every 15 s and the board is cleared.
// Right catch: +10 (+5 combo from the 3rd in a row). Wrong catch: no points lost, the net freezes 1 s and the
// game shows the right group (e.g. 「蝙蝠是哺乳類」). The hint (Y) shows the key features of the current target group.
(function (SJ) {
  var NET_Y = 800, NET_W = 170, NET_SPEED = 600, CARD_W = 168, CARD_H = 112;
  var SWITCH = 15, FREEZE = 1.0, GROUND = 880;
  var SPEED = [75, 125], GAP = [2.2, 1.5];                 // fall speed (px/s) and seconds between cards, start -> end
  var GROUP_COLOR = { fish: '#3be8ff', amph: '#a3ff4f', rept: '#ffc94a', bird: '#ff9ff3', mamm: '#ff7a59' };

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

  SJ.makeVertebrate = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x7e57ab1e);
    // target order: the 5 groups shuffled, repeated, never the same group twice in a row
    var order = [];
    while (order.length < 30) {
      var g = SJ.VERT_GROUPS.slice().sort(function () { return r() - 0.5; });
      if (order.length && g[0] === order[order.length - 1]) g.reverse();
      order = order.concat(g);
    }
    var P = [];
    for (var i = 0; i < n; i++) {
      P.push({ netX: 400, items: [], spawnT: 0.4, score: 0, streak: 0, wrongRow: 0, freeze: 0,
               reveal: null, pop: new SJ.Popups(), last: null });
    }
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };
    st.target = function () { return order[Math.floor(st.elapsed / SWITCH) % order.length]; };
    st.hintKey = function () { return 'hint_' + st.target(); };
    var lastTarget = order[0];

    // Half of the cards are the target group: a shuffled "bag" of 2 target + 2 other cards, refilled when empty,
    // so every round gets about the same number of chances.
    function pick(target, p) {
      if (!p.bag || !p.bag.length) p.bag = [true, true, false, false].sort(function () { return r() - 0.5; });
      var want = p.bag.pop(), d;
      for (var tries = 0; tries < 20; tries++) {
        d = SJ.VERTEBRATES[Math.floor(r() * SJ.VERTEBRATES.length)];
        if ((d.g === target) === want && d !== p.last) break;
      }
      p.last = d;
      return d;
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      var f = st.elapsed / st.duration, target = st.target();
      if (target !== lastTarget) {                     // new target: clear the board so no card changes meaning mid-air
        lastTarget = target; SJ.sfx('switch');
        P.forEach(function (p) { p.items = []; p.spawnT = 0.8; p.pop.add(SJ.t(lang, 'newTarget'), 400, 300, GROUP_COLOR[target], 44); });
      }
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
        else p.netX = Math.max(NET_W / 2, Math.min(SJ.VW - NET_W / 2, p.netX + inp.x * NET_SPEED * dt));
        // new specimen cards
        p.spawnT -= dt;
        if (p.spawnT <= 0 && p.items.length < (f < 0.5 ? 3 : 4)) {
          p.spawnT = SJ.lerp(GAP[0], GAP[1], f);
          var x, lastX = p.items.length ? p.items[p.items.length - 1].x : -999;
          for (var tries = 0; tries < 10; tries++) { x = 110 + r() * 580; if (Math.abs(x - lastX) > CARD_W + 20) break; }
          p.items.push({ d: pick(target, p), x: x, y: 120, vy: SJ.lerp(SPEED[0], SPEED[1], f) + r() * 15 });
        }
        for (var k = p.items.length - 1; k >= 0; k--) {
          var it = p.items[k];
          it.y += it.vy * dt;
          var caught = it.y + CARD_H / 2 >= NET_Y - 20 && it.y < NET_Y + 30 && Math.abs(it.x - p.netX) < NET_W / 2 + 30;
          if (caught) {
            p.items.splice(k, 1);
            if (it.d.g === target) {
              p.streak++; p.wrongRow = 0;
              var pts = 10 + SJ.comboBonus(p.streak);
              p.score += pts;
              p.pop.add('+' + pts, p.netX, NET_Y - 70, '#a3ff4f', 40);
              SJ.sfx('ok', p.streak);
            } else {
              p.streak = 0; p.wrongRow++; p.freeze = FREEZE;
              p.reveal = { text: SJ.vertAnswer(it.d, lang), t: FREEZE + 0.4 };
              SJ.sfx('bad');
            }
          } else if (it.y - CARD_H / 2 > GROUND) {
            p.items.splice(k, 1);
            if (it.d.g === target) p.streak = 0;         // missed one: the combo ends, no points lost
          }
        }
      });
    };

    function card(ctx, it, lang) {
      var x = it.x - CARD_W / 2, y = it.y - CARD_H / 2;
      ctx.fillStyle = 'rgba(16,26,54,0.95)';
      SJ.UI.roundRect(ctx, x, y, CARD_W, CARD_H, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(200,220,255,0.55)'; ctx.lineWidth = 2; ctx.stroke();
      if (it.d.e.charAt(0) === '#') SJ.drawAnimal(ctx, it.d.e.slice(1), it.x, it.y - 14, 84);
      else SJ.emoji(ctx, it.d.e, it.x, it.y - 14, 54);
      SJ.fitText(ctx, it.d[lang], it.x, it.y + 34, CARD_W - 14, 24, '#e8f1ff');
    }

    st.draw = function (ctx, i) {
      var p = P[i], target = st.target(), col = GROUP_COLOR[target];
      SJ.UI.grid(ctx, 0, 80, SJ.VW, SJ.VH - 80, st.elapsed, 50);
      p.items.forEach(function (it) { card(ctx, it, lang); });   // cards slide out from under the banner
      // target banner + time until the target changes
      ctx.fillStyle = '#070b19'; ctx.fillRect(0, 80, SJ.VW, 96);
      SJ.text(ctx, SJ.t(lang, 'target'), 120, 128, 26, '#8391b8');
      SJ.UI.glowText(ctx, SJ.t(lang, 'g_' + target), 430, 126, 52, col);
      var left = 1 - (st.elapsed % SWITCH) / SWITCH;
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, 172, SJ.VW, 4);
      ctx.fillStyle = col; ctx.fillRect(0, 172, SJ.VW * left, 4);
      // floor + net
      ctx.strokeStyle = 'rgba(59,232,255,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(SJ.VW, GROUND); ctx.stroke();
      if (p.freeze > 0) ctx.globalAlpha = 0.45 + 0.3 * Math.sin(st.elapsed * 25);
      ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.strokeStyle = col; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(p.netX - NET_W / 2, NET_Y - 20);
      ctx.quadraticCurveTo(p.netX, NET_Y + 60, p.netX + NET_W / 2, NET_Y - 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.netX - NET_W / 2 - 6, NET_Y - 20); ctx.lineTo(p.netX + NET_W / 2 + 6, NET_Y - 20); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
      if (p.reveal) {
        ctx.fillStyle = 'rgba(160,20,50,0.94)'; SJ.UI.roundRect(ctx, 70, 430, SJ.VW - 140, 90, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, 400, 475, SJ.VW - 180, 40, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
