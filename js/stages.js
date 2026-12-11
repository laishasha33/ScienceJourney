// The three stages. Each stage draws into a virtual 800 x 900 area per player.
// make(seed, nPlayers, lang, duration) -> { update(dt, inputs), draw(ctx, i), score(i), done(), elapsed }
var SJ = (typeof SJ !== 'undefined') ? SJ : {};

SJ.VW = 800; SJ.VH = 900;
var M = { x: 330, y: 500 }; // mirror pivot for stage 3
SJ.STAGE_TIME = 60;

SJ.FONT = '"PingFang TC","PingFang SC","Microsoft JhengHei","Microsoft YaHei","Noto Sans CJK TC",system-ui,sans-serif';

SJ.text = function (ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || '700') + ' ' + size + 'px ' + SJ.FONT;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || '#fff';
  ctx.fillText(str, x, y);
};
// Like SJ.text, but shrinks the font until the text fits maxW (English is often 2-3x wider).
SJ.fitText = function (ctx, str, x, y, maxW, size, color, align, weight) {
  var w = weight || '700', fs = size;
  ctx.font = w + ' ' + fs + 'px ' + SJ.FONT;
  while (fs > 12 && ctx.measureText(str).width > maxW) { fs--; ctx.font = w + ' ' + fs + 'px ' + SJ.FONT; }
  SJ.text(ctx, str, x, y, fs, color, align, w);
};
SJ.emoji = function (ctx, e, x, y, size) {
  ctx.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000';
  ctx.fillText(e, x, y);
};
// Split text into lines that fit maxW (words for English, characters for Chinese).
// "a b  c" → ["a ", "b ", " ", "c"]: cut after every space. (Not a split with a regex "look-behind": Safari before 16.4
// cannot read one, and then this whole file fails to load and the menu stays black — 11 Dec, a laptop with an older Safari.)
function splitAfterSpaces(str) {
  var p = str.replace(/ /g, ' \u0000').split('\u0000');
  if (p.length > 1 && p[p.length - 1] === '') p.pop();
  return p;
}
SJ.wrap = function (ctx, str, maxW) {
  // Chinese: one character at a time, but keep English words / numbers (e.g. "Enter", "pH 7") in one piece
  var parts = /[\u3400-\u9fff]/.test(str) ? (str.match(/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]|[^\s\u3000-\u303f\u3400-\u9fff\uff00-\uffef]+\s*|\s+/g) || []) : splitAfterSpaces(str);
  var lines = [], line = '';
  parts.forEach(function (w) {
    if (ctx.measureText(line + w).width > maxW && line) { lines.push(line.trim()); line = w; } else line += w;
  });
  if (line.trim()) lines.push(line.trim());
  return lines;
};
// Text with {A} replaced by the confirm button: "A" with a controller, "Enter" on keyboard only.
// {Y} = the hint button: "Y" with a controller, "💡" on a touch screen, "H" on keyboard only.
SJ.btn = function (str) {
  var pad = !!(SJ.Input && SJ.Input.padCount && SJ.Input.padCount() > 0);
  var touch = !pad && !!(SJ.Touch && SJ.Touch.active());
  return str.split('{A}').join(pad || touch ? 'A' : 'Enter').split('{Y}').join(pad ? 'Y' : (touch ? '💡' : 'H'));
};
SJ.tA = function (lang, key) { return SJ.btn(SJ.t(lang, key)); };
SJ.lerp = function (a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); };

// Hold-to-repeat on one direction (D-pad / stick / arrow keys): a press = 1 step, holding repeats.
// step(negPressed, posPressed, axis, dt) returns -1, 0 or +1 for this frame.
SJ.Repeat = function (first, every) { this.dir = 0; this.t = 0; this.first = first || 0.28; this.every = every || 0.13; };
SJ.Repeat.prototype.step = function (negPressed, posPressed, axis, dt) {
  var held = axis > 0.6 ? 1 : (axis < -0.6 ? -1 : 0), out = negPressed ? -1 : (posPressed ? 1 : 0);
  if (held !== this.dir) { this.dir = held; this.t = 0; }
  else if (held) { this.t += dt; if (this.t > this.first) { this.t -= this.every; out = held; } }
  return out;
};

// A bag of questions for one round: no question twice in the round. Across rounds (while the page is open) the
// questions shown the FEWEST times come first, so every question of a level is used before any comes back
// (user, 10 Dec: 改錯 「問來問去好像也只是那幾條」 — before, only the last round was avoided).
// next(level, ok) prefers this level, then the next level, then any.
var bagSeen = {};                                     // key -> how many times each question (by index) was shown
SJ.Bag = function (key, bank, r) {
  this.bank = bank; this.r = r; this.shown = []; this.seen = bagSeen[key] || (bagSeen[key] = []);
};
SJ.Bag.reset = function () { bagSeen = {}; };        // tests only: forget what was shown
SJ.Bag.prototype.next = function (lv, ok) {
  var self = this, all = this.bank;
  function fresh(q) { return self.shown.indexOf(q) < 0 && (!ok || ok(q)); }
  function seen(q) { return self.seen[all.indexOf(q)] || 0; }
  if (!all.some(fresh)) this.shown.length = 0;                       // all used: start again
  var tiers = [
    function (q) { return fresh(q) && q.lv === lv; },
    function (q) { return fresh(q) && Math.abs(q.lv - lv) === 1; },
    fresh,
    function (q) { return !ok || ok(q); }
  ], list = [];
  for (var k = 0; k < tiers.length && !list.length; k++) list = all.filter(tiers[k]);
  if (!list.length) list = all;
  var least = Math.min.apply(null, list.map(seen));                   // the least-used questions of that tier
  list = list.filter(function (q) { return seen(q) === least; });
  var q = list[Math.floor(this.r() * list.length)];
  this.shown.push(q); this.seen[all.indexOf(q)] = seen(q) + 1;
  return q;
};
// The time-based level used by the newer stages: 0–12 s level 1, 12–27 s level 2, then level 3.
SJ.timeLevel = function (t) { return t < 12 ? 1 : (t < 27 ? 2 : 3); };
// A speed bonus that shrinks from `max` to 0 over `secs` seconds.
SJ.speedBonus = function (t, secs, max) { return Math.max(0, Math.round((max || 10) * (1 - t / secs))); };

// Floating "+10" style messages.
function Popups() { this.list = []; }
Popups.prototype.add = function (text, x, y, color, size) {
  this.list.push({ text: text, x: x, y: y, color: color, size: size || 40, t: 0 });
};
Popups.prototype.update = function (dt) {
  for (var i = this.list.length - 1; i >= 0; i--) {
    this.list[i].t += dt;
    if (this.list[i].t > 1.1) this.list.splice(i, 1);
  }
};
Popups.prototype.draw = function (ctx) {
  this.list.forEach(function (p) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / 1.1);
    SJ.text(ctx, p.text, p.x, p.y - p.t * 70, p.size, p.color);
  });
  ctx.globalAlpha = 1;
};
SJ.Popups = Popups;

// ───────────────────────── Stage 1: Living or Not? ─────────────────────────
SJ.makeLiving = function (seed, n, lang, duration) {
  var seq = SJ.shuffleSeq(SJ.LIVING, 400, seed);
  var r = SJ.rng(seed ^ 0x9e3779b9), xs = [];
  for (var k = 0; k < 400; k++) xs.push(90 + r() * 620);
  var NET_Y = 790, NET_W = 150;
  var P = [];
  for (var i = 0; i < n; i++) P.push({ netX: 400, items: [], idx: 0, spawnT: 0.3, score: 0, pop: new Popups(), hint: null, freeze: 0 });
  var FREEZE = 1.0; // seconds the net cannot move after catching a non-living thing (no points lost)
  var st = { elapsed: 0, duration: duration || 60 };
  st.done = function () { return false; };

  st.update = function (dt, inputs) {
    st.elapsed += dt;
    var f = st.elapsed / st.duration;
    var interval = SJ.lerp(0.9, 0.45, f), speed = SJ.lerp(230, 430, f);
    P.forEach(function (p, i) {
      var inp = inputs[i];
      if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
      else p.netX = Math.max(80, Math.min(720, p.netX + inp.x * 680 * dt));
      p.spawnT -= dt;
      while (p.spawnT <= 0) {
        p.items.push({ d: seq[p.idx], x: xs[p.idx], y: -50 });
        p.idx++; p.spawnT += interval;
      }
      for (var j = p.items.length - 1; j >= 0; j--) {
        var it = p.items[j], oldY = it.y;
        it.y += speed * dt;
        if (oldY < NET_Y && it.y >= NET_Y && Math.abs(it.x - p.netX) < NET_W / 2 + 15) {
          if (it.d.alive) { p.score += 10; p.pop.add('+10', it.x, NET_Y - 60, '#7CFC7C'); }
          else {
            p.freeze = FREEZE; p.pop.add('✗', it.x, NET_Y - 60, '#ff6b6b', 48);
            var sep = lang === 'en' ? ' ' : '';
            p.hint = { text: it.d.e + ' ' + it.d[lang] + sep + SJ.t(lang, 'notAlive'), t: 1.6 };
          }
          p.items.splice(j, 1);
        } else if (it.y > SJ.VH + 60) p.items.splice(j, 1);
      }
      if (p.hint) { p.hint.t -= dt; if (p.hint.t <= 0) p.hint = null; }
      p.pop.update(dt);
    });
  };

  st.draw = function (ctx, i) {
    var p = P[i];
    var g = ctx.createLinearGradient(0, 0, 0, SJ.VH);
    g.addColorStop(0, '#7ec8f2'); g.addColorStop(0.75, '#c9ecff'); g.addColorStop(0.75, '#5cb85c'); g.addColorStop(1, '#3d8b3d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, SJ.VW, SJ.VH);
    p.items.forEach(function (it) {
      SJ.emoji(ctx, it.d.e, it.x, it.y, 68);
      SJ.text(ctx, it.d[lang], it.x, it.y + 50, 24, '#123', 'center');
    });
    // Net
    ctx.save();
    ctx.translate(p.netX, NET_Y);
    ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, 110); ctx.stroke();
    if (p.freeze > 0) ctx.globalAlpha = 0.45 + 0.3 * Math.sin(st.elapsed * 25); // frozen net blinks
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.strokeStyle = p.freeze > 0 ? '#ff6b6b' : '#fff'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 0, NET_W / 2, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-NET_W / 2, 0); ctx.quadraticCurveTo(0, 90, NET_W / 2, 0); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
    if (p.hint) {
      ctx.fillStyle = 'rgba(180,30,30,0.85)'; ctx.fillRect(40, 160, SJ.VW - 80, 70);
      SJ.fitText(ctx, p.hint.text, SJ.VW / 2, 195, SJ.VW - 110, 34, '#fff');
    }
    p.pop.draw(ctx);
  };
  st.score = function (i) { return P[i].score; };
  st.players = P;
  return st;
};

// ── Drawn containers for stage 2 items that have no matching emoji ──
// d.pic = [shape, colour, corrosive?]. Drawn centred at (x, y), about `size` px tall,
// with the item's name on a white label and a ⚠ sign for corrosive items.
SJ.drawPic = function (ctx, d, x, y, size, lang) {
  var u = size / 100, shape = d.pic[0], col = d.pic[1], danger = d.pic[2];
  var OUT = '#1d1d1d';
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3 * u; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  function rr(x0, y0, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x0 + r, y0); ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, r); ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, r);
    ctx.arcTo(x0, y0 + h, x0, y0, r); ctx.arcTo(x0, y0, x0 + w, y0, r); ctx.closePath();
  }
  function shapeFill(c) { ctx.fillStyle = c; ctx.fill(); ctx.stroke(); }
  var body; // label area [x, y, w, h] inside the main body
  if (shape === 'bottle') {
    rr(-10 * u, -50 * u, 20 * u, 12 * u, 3 * u); shapeFill('#333');            // cap
    rr(-8 * u, -40 * u, 16 * u, 14 * u, 2 * u); shapeFill(col);                // neck
    rr(-26 * u, -28 * u, 52 * u, 78 * u, 12 * u); shapeFill(col);              // body
    body = [-22, -10, 44, 30];
  } else if (shape === 'spray') {
    rr(-14 * u, -50 * u, 34 * u, 16 * u, 4 * u); shapeFill('#f8f9fa');        // trigger head
    ctx.beginPath(); ctx.moveTo(20 * u, -46 * u); ctx.lineTo(30 * u, -44 * u); ctx.stroke(); // nozzle
    rr(-4 * u, -36 * u, 12 * u, 10 * u, 2 * u); shapeFill('#f8f9fa');          // neck
    rr(-24 * u, -26 * u, 48 * u, 76 * u, 10 * u); shapeFill(col);
    body = [-20, -8, 40, 30];
  } else if (shape === 'jug') {
    rr(-30 * u, -30 * u, 60 * u, 80 * u, 14 * u); shapeFill(col);
    ctx.beginPath(); ctx.arc(30 * u, -5 * u, 12 * u, -Math.PI / 2, Math.PI / 2); ctx.stroke(); // handle
    rr(-12 * u, -46 * u, 24 * u, 16 * u, 3 * u); shapeFill('#e63946');         // cap
    body = [-26, -8, 52, 30];
  } else if (shape === 'box' || shape === 'carton') {
    if (shape === 'carton') {                                                  // drink carton with a peaked top
      ctx.beginPath(); ctx.moveTo(-26 * u, -30 * u); ctx.lineTo(0, -48 * u); ctx.lineTo(26 * u, -30 * u); ctx.closePath(); shapeFill(col);
      rr(-26 * u, -30 * u, 52 * u, 80 * u, 3 * u); shapeFill(col);
    } else {
      rr(-34 * u, -40 * u, 68 * u, 88 * u, 4 * u); shapeFill(col);
      ctx.beginPath(); ctx.moveTo(-34 * u, -28 * u); ctx.lineTo(34 * u, -28 * u); ctx.stroke(); // flap
    }
    body = [-24, -10, 48, 30];
  } else if (shape === 'jar') {
    rr(-30 * u, -44 * u, 60 * u, 14 * u, 4 * u); shapeFill('#adb5bd');         // lid
    rr(-28 * u, -30 * u, 56 * u, 78 * u, 10 * u); shapeFill(col);
    body = [-24, -8, 48, 30];
  } else if (shape === 'cup') {
    ctx.beginPath(); ctx.moveTo(-32 * u, -30 * u); ctx.lineTo(32 * u, -30 * u); ctx.lineTo(24 * u, 48 * u); ctx.lineTo(-24 * u, 48 * u); ctx.closePath(); shapeFill(col);
    rr(-36 * u, -40 * u, 72 * u, 12 * u, 4 * u); shapeFill('#e9ecef');         // foil lid
    body = [-26, -8, 52, 30];
  } else if (shape === 'pills') {
    rr(-26 * u, -40 * u, 52 * u, 18 * u, 4 * u); shapeFill('#f77f00');         // cap
    rr(-24 * u, -22 * u, 48 * u, 68 * u, 8 * u); shapeFill(col);
    body = [-20, -8, 40, 30];
  } else if (shape === 'tube') {                                               // toothpaste tube, lying flat
    ctx.beginPath(); ctx.moveTo(-46 * u, -22 * u); ctx.lineTo(30 * u, -14 * u); ctx.lineTo(30 * u, 14 * u); ctx.lineTo(-46 * u, 22 * u); ctx.closePath(); shapeFill(col);
    rr(30 * u, -10 * u, 18 * u, 20 * u, 3 * u); shapeFill('#f8f9fa');           // cap
    body = [-40, -14, 64, 28];
  } else if (shape === 'flask') {                                              // lab bottle with stopper
    rr(-9 * u, -50 * u, 18 * u, 12 * u, 3 * u); shapeFill('#6c757d');          // stopper
    ctx.beginPath(); ctx.moveTo(-8 * u, -38 * u); ctx.lineTo(8 * u, -38 * u); ctx.lineTo(8 * u, -22 * u);
    ctx.lineTo(30 * u, 30 * u); ctx.quadraticCurveTo(30 * u, 50 * u, 12 * u, 50 * u); ctx.lineTo(-12 * u, 50 * u);
    ctx.quadraticCurveTo(-30 * u, 50 * u, -30 * u, 30 * u); ctx.lineTo(-8 * u, -22 * u); ctx.closePath(); shapeFill(col);
    body = [-24, 10, 48, 28];
  } else if (shape === 'battery') {
    rr(-26 * u, -40 * u, 12 * u, 10 * u, 2 * u); shapeFill('#adb5bd');         // terminals
    rr(14 * u, -40 * u, 12 * u, 10 * u, 2 * u); shapeFill('#adb5bd');
    rr(-42 * u, -30 * u, 84 * u, 70 * u, 6 * u); shapeFill(col);
    SJ.text(ctx, '+', -20 * u, -48 * u, 20 * u, '#fff'); SJ.text(ctx, '−', 20 * u, -48 * u, 20 * u, '#fff');
    body = [-36, -6, 72, 28];
  } else if (shape === 'coil') {                                               // coil of wire
    ctx.lineWidth = 6 * u; ctx.strokeStyle = col;
    for (var c = 0; c < 6; c++) { ctx.beginPath(); ctx.ellipse(-30 * u + c * 12 * u, -14 * u, 8 * u, 26 * u, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.lineWidth = 3 * u; ctx.strokeStyle = OUT;
    body = [-32, 18, 64, 26];
  } else if (shape === 'foil') {                                               // crumpled foil sheet
    ctx.beginPath(); ctx.moveTo(-40 * u, -30 * u); ctx.lineTo(-10 * u, -42 * u); ctx.lineTo(20 * u, -34 * u); ctx.lineTo(42 * u, -40 * u);
    ctx.lineTo(36 * u, 0); ctx.lineTo(44 * u, 30 * u); ctx.lineTo(10 * u, 40 * u); ctx.lineTo(-20 * u, 34 * u); ctx.lineTo(-44 * u, 40 * u); ctx.lineTo(-36 * u, 0); ctx.closePath();
    shapeFill(col);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(-26 * u, -24 * u); ctx.lineTo(-6 * u, -12 * u); ctx.lineTo(20 * u, -24 * u); ctx.stroke(); ctx.strokeStyle = OUT;
    body = [-28, 0, 56, 26];
  } else if (shape === 'nail' || shape === 'bar') {                            // iron nail / iron bar, lying flat
    if (shape === 'nail') {
      rr(-46 * u, -22 * u, 8 * u, 24 * u, 2 * u); shapeFill(col);               // head
      ctx.beginPath(); ctx.moveTo(-38 * u, -14 * u); ctx.lineTo(30 * u, -14 * u); ctx.lineTo(46 * u, -10 * u); ctx.lineTo(30 * u, -6 * u); ctx.lineTo(-38 * u, -6 * u); ctx.closePath(); shapeFill(col);
    } else {
      rr(-46 * u, -24 * u, 92 * u, 20 * u, 4 * u); shapeFill(col);
    }
    body = [-34, 8, 68, 26];
  } else if (shape === 'can') {                                                // drink / food can
    rr(-26 * u, -40 * u, 52 * u, 88 * u, 8 * u); shapeFill(col);
    ctx.beginPath(); ctx.ellipse(0, -40 * u, 26 * u, 6 * u, 0, 0, Math.PI * 2); ctx.fillStyle = '#ced4da'; ctx.fill(); ctx.stroke();
    body = [-22, -8, 44, 28];
  } else if (shape === 'lead') {                                               // pencil with its graphite tip showing
    ctx.beginPath(); ctx.moveTo(-46 * u, -24 * u); ctx.lineTo(20 * u, -24 * u); ctx.lineTo(20 * u, -4 * u); ctx.lineTo(-46 * u, -4 * u); ctx.closePath(); shapeFill(col);
    ctx.beginPath(); ctx.moveTo(20 * u, -24 * u); ctx.lineTo(38 * u, -14 * u); ctx.lineTo(20 * u, -4 * u); ctx.closePath(); shapeFill('#f4d6a0'); // wood
    ctx.beginPath(); ctx.moveTo(32 * u, -17 * u); ctx.lineTo(46 * u, -14 * u); ctx.lineTo(32 * u, -11 * u); ctx.closePath(); shapeFill('#343a40'); // graphite
    body = [-34, 6, 68, 26];
  } else if (shape === 'eraser') {
    rr(-40 * u, -26 * u, 80 * u, 50 * u, 8 * u); shapeFill(col);
    rr(-40 * u, -26 * u, 26 * u, 50 * u, 8 * u); shapeFill('#4361ee');          // paper sleeve
    body = [-12, -12, 48, 24];
  } else if (shape === 'glass') {                                              // see-through glass cup
    ctx.beginPath(); ctx.moveTo(-30 * u, -40 * u); ctx.lineTo(30 * u, -40 * u); ctx.lineTo(24 * u, 46 * u); ctx.lineTo(-24 * u, 46 * u); ctx.closePath();
    shapeFill(col);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(-20 * u, -30 * u); ctx.lineTo(-16 * u, 30 * u); ctx.stroke(); ctx.strokeStyle = OUT;
    body = [-22, -6, 44, 26];
  } else {
    rr(-30 * u, -40 * u, 60 * u, 88 * u, 8 * u); shapeFill(col);
    body = [-26, -8, 52, 30];
  }
  // White label with the item's name (shrinks to fit)
  var bx = body[0] * u, by = body[1] * u, bw = body[2] * u, bh = body[3] * u;
  ctx.lineWidth = 1.5 * u; rr(bx, by, bw, bh, 3 * u); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  var name = d[lang], fs = 20 * u;
  ctx.font = '700 ' + fs + 'px ' + SJ.FONT;
  while (fs > 8 && ctx.measureText(name).width > bw - 4 * u) { fs -= 1; ctx.font = '700 ' + fs + 'px ' + SJ.FONT; }
  SJ.text(ctx, name, bx + bw / 2, by + bh / 2, fs, '#1d1d1d');
  // Corrosive warning sign
  if (danger) {
    var tx = (body[0] + body[2]) * u - 2 * u, ty = by - 26 * u;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 14 * u, ty + 24 * u); ctx.lineTo(tx - 14 * u, ty + 24 * u); ctx.closePath();
    ctx.fillStyle = '#ffd60a'; ctx.fill(); ctx.lineWidth = 2 * u; ctx.stroke();
    SJ.text(ctx, '!', tx, ty + 15 * u, 16 * u, '#1d1d1d');
  }
  ctx.restore();
};

// Draw any item: its emoji if it has one, otherwise the drawn container.
SJ.drawItem = function (ctx, d, x, y, size, lang) {
  if (d.e) SJ.emoji(ctx, d.e, x, y, size);
  else SJ.drawPic(ctx, d, x, y, size, lang);
};

// ───────────────────────── Stage 2: Acid or Alkali? ─────────────────────────
SJ.makeAcid = function (seed, n, lang, duration) {
  var seq = SJ.shuffleSeq(SJ.ACIDBASE, SJ.ACIDBASE.length, seed); // each item once
  var BEAKER = [{ x: 200, y: 670 }, { x: 600, y: 670 }];
  var P = [];
  for (var i = 0; i < n; i++) {
    P.push({ idx: 0, cur: null, streak: 0, score: 0, pop: new Popups(), flash: [null, null], gap: 0.2, done: false, bonus: 0, reveal: null });
  }
  var st = { elapsed: 0, duration: duration || 60 };
  st.done = function () { return false; };

  function next(p) { p.cur = { d: seq[p.idx++], x: 400, y: 150, state: 'fall', t: 0 }; }
  var REVEAL = 1.0; // seconds the right answer is shown after a wrong or missed item (no points lost)

  // e.g. 「肥皂是鹼  pH 10」 / "Soap is an alkali  (pH 10)"
  SJ.answerText = function (d, lang) {
    return (d.e ? d.e + ' ' : '') + d[lang] + SJ.t(lang, d.ph < 7 ? 'isAcid' : 'isAlkali') + '  pH ' + d.ph;
  };
  function showAnswer(p, d) {
    var side = d.ph < 7 ? 0 : 1;
    p.streak = 0;
    p.flash[side] = { color: SJ.PH_COLORS[Math.round(d.ph)], t: REVEAL };
    p.reveal = { text: SJ.answerText(d, lang), side: side, t: REVEAL };
    p.cur = null; p.gap = REVEAL;
  }

  st.update = function (dt, inputs) {
    st.elapsed += dt;
    var speed = SJ.lerp(120, 240, st.elapsed / st.duration);
    P.forEach(function (p, i) {
      var inp = inputs[i];
      p.pop.update(dt);
      p.flash.forEach(function (f, k) { if (f) { f.t -= dt; if (f.t <= 0) p.flash[k] = null; } });
      if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
      if (!p.cur) {
        if (p.idx >= seq.length) {             // every item used: finished early
          if (!p.done) {
            p.done = true;
            p.bonus = 2 * Math.max(0, Math.ceil(st.duration - st.elapsed));
            p.score += p.bonus;
          }
          return;
        }
        p.gap -= dt; if (p.gap <= 0) next(p); return;
      }
      var c = p.cur;
      if (c.state === 'fall') {
        c.y += speed * dt;
        var side = inp.left ? 0 : inp.right ? 1 : -1;
        if (side >= 0) { c.state = 'fly'; c.side = side; c.sx = c.x; c.sy = c.y; c.t = 0; }
        else if (c.y > 540) showAnswer(p, c.d);              // not put into any beaker
      } else {
        c.t += dt / 0.22;
        var b = BEAKER[c.side];
        c.x = SJ.lerp(c.sx, b.x, c.t); c.y = SJ.lerp(c.sy, b.y - 60, c.t);
        if (c.t >= 1) {
          var isAcid = c.d.ph < 7, correct = (c.side === 0) === isAcid;
          if (correct) {
            p.flash[c.side] = { color: SJ.PH_COLORS[Math.round(c.d.ph)], t: 0.9 };
            p.streak++;
            var pts = 10 + SJ.comboBonus(p.streak);
            p.score += pts;
            p.pop.add('+' + pts + '  pH ' + c.d.ph + ' ✓', b.x, b.y - 170, '#7CFC7C', 36);
            p.cur = null; p.gap = 0.15;
          } else {
            p.pop.add('✗', b.x, b.y - 170, '#ff6b6b', 48);
            showAnswer(p, c.d);                                 // wrong beaker
          }
        }
      }
    });
  };

  function drawBeaker(ctx, b, label, labelColor, flash) {
    ctx.save(); ctx.translate(b.x, b.y);
    var liquid = flash ? flash.color : '#dfe9f0';
    ctx.fillStyle = liquid;
    ctx.fillRect(-100, 10, 200, 100);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-110, -80); ctx.lineTo(-100, 115); ctx.lineTo(100, 115); ctx.lineTo(110, -80); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = labelColor; ctx.fillRect(b.x - 90, b.y + 135, 180, 56);
    SJ.text(ctx, label, b.x, b.y + 163, 34, '#fff');
  }

  st.draw = function (ctx, i) {
    var p = P[i];
    var g = ctx.createLinearGradient(0, 0, 0, SJ.VH);
    g.addColorStop(0, '#2b2d6e'); g.addColorStop(1, '#4a2f6e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, SJ.VW, SJ.VH);
    // pH scale strip
    for (var k = 0; k <= 14; k++) {
      ctx.fillStyle = SJ.PH_COLORS[k]; ctx.fillRect(70 + k * 44, 100, 44, 22);
      if (k % 7 === 0) SJ.text(ctx, String(k), 92 + k * 44, 138, 18, '#fff');
    }
    SJ.text(ctx, 'pH', 40, 111, 20, '#fff');
    // Hint stays on screen during play (stage 2: most visitors never learned acids/alkalis)
    ctx.font = '500 22px ' + SJ.FONT;
    SJ.wrap(ctx, SJ.t(lang, 'hint2'), 740).forEach(function (ln, k) { SJ.text(ctx, ln, 400, 175 + k * 28, 22, '#ffd166', 'center', '500'); });
    drawBeaker(ctx, BEAKER[0], SJ.t(lang, 'acid'), '#d7191c', p.flash[0]);
    drawBeaker(ctx, BEAKER[1], SJ.t(lang, 'alkali'), '#0071bc', p.flash[1]);
    SJ.text(ctx, '◀', 90, 420, 70, 'rgba(255,255,255,0.35)');
    SJ.text(ctx, '▶', 710, 420, 70, 'rgba(255,255,255,0.35)');
    if (p.cur) {
      SJ.drawItem(ctx, p.cur.d, p.cur.x, p.cur.y, 96, lang);
      if (p.cur.state === 'fall') SJ.text(ctx, p.cur.d[lang], p.cur.x, p.cur.y + 75, 32, '#fff');
    }
    if (p.streak >= 3) SJ.text(ctx, SJ.t(lang, 'combo') + ' x' + p.streak, 400, 250, 32, '#ffd166');
    if (p.reveal) {                                             // the right answer, in the right beaker's colour
      ctx.fillStyle = p.reveal.side === 0 ? 'rgba(215,25,28,0.92)' : 'rgba(0,113,188,0.92)';
      ctx.fillRect(60, 330, SJ.VW - 120, 110);
      SJ.fitText(ctx, p.reveal.text, 400, 385, SJ.VW - 160, 44, '#fff');
      SJ.text(ctx, '▼', BEAKER[p.reveal.side].x, 480, 50, '#fff');            // points at the right beaker
    }
    if (p.done) {
      SJ.text(ctx, '🎉 ' + SJ.t(lang, 'allDone'), 400, 330, 52, '#7CFC7C');
      SJ.text(ctx, SJ.t(lang, 'timeBonus') + ' +' + p.bonus, 400, 410, 40, '#ffd166');
    }
    p.pop.draw(ctx);
  };
  st.done = function () { return P.every(function (p) { return p.done; }); };
  st.score = function (i) { return P[i].score; };
  st.players = P;
  return st;
};

// ───────────────────────── Stage 3: Bend the Light ─────────────────────────
// WIDE (9 Dec): on a wide screen the mirror moves towards the middle; targets keep the same distances from it, so it
// is not harder (at 800 wide everything is exactly as before). No "practice" text line: the first 2 targets just show the whole beam.
SJ.makeLight = function (seed, n, lang, duration) {
  var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), MX = M.x + (VWS - SJ.VW) * 0.45, MY = M.y;
  var r = SJ.rng(seed ^ 0x51ed27), targets = [], spread = 120;          // same distances as at 800 wide (same difficulty)
  for (var k = 0; k < 200; k++) {
    var ang = (r() * 2 - 1) * (130 * Math.PI / 180);
    var dist = 200 + r() * spread;
    targets.push({ x: Math.max(110, Math.min(VWS - 60, MX + Math.cos(ang) * dist)), y: Math.max(200, Math.min(830, MY + Math.sin(ang) * dist)) });
  }
  // 3 TARGETS at once (10 Dec, more fun + choice): big (20 pts), medium (25), small (30) — hit any of them; a hit target
  // is replaced by a new one (never on top of the others). Through the centre: BULLSEYE +10.
  var SIZES = [{ r: 40, pts: 20, col: '#ff4d6d' }, { r: 31, pts: 25, col: '#ff922b' }, { r: 23, pts: 30, col: '#ffd84a' }];
  var P = [];
  for (var i = 0; i < n; i++) P.push({ angle: Math.PI / 4, idx: 0, score: 0, streak: 0, wrongRow: 0, pop: new Popups(), fire: 0, cool: 0,
                                       live: [], next: 0 });
  function newTarget(p, kind) {                             // the next pool place that is not too close to the other targets
    for (var tries = 0; tries < 40; tries++) {
      var tg = targets[p.next % targets.length]; p.next++;
      var ok = p.live.every(function (o) { return !o || Math.hypot(o.x - tg.x, o.y - tg.y) > 150; });
      if (ok || tries === 39) return { x: tg.x, y: tg.y, kind: kind, r: SIZES[kind].r, born: st.elapsed, ph: tries };
    }
  }
  var st = { elapsed: 0, duration: duration || 60, targets: targets, vw: VWS };
  P.forEach(function (p) { for (var k = 0; k < 3; k++) p.live.push(newTarget(p, k)); });
  st.done = function () { return false; };
  var SRC_X = 40, TR = 36, BULL = 13;
  // level 1 (first 2 targets): the whole reflected beam is shown, to learn how it moves.
  // level 2: the preview gets shorter with every hit (use i = r). level 3 (from the 7th hit): the target drifts.
  st.level = function (i) { var k = P[i || 0].idx; return k < 2 ? 1 : (k < 6 ? 2 : 3); };
  // where target j is now (from the 7th hit the targets drift slowly)
  st.targetPos = function (p, j) {
    var tg = p.live[j || 0];
    if (p.idx < 6) return tg;
    var ph = j * 2.1 + tg.ph;
    return { x: Math.max(90, Math.min(VWS - 40, tg.x + 46 * Math.sin(st.elapsed * 0.9 + ph))), y: Math.max(200, Math.min(830, tg.y + 34 * Math.cos(st.elapsed * 0.7 + ph))), r: tg.r, kind: tg.kind };
  };
  st.reach = function (p) { return p.idx < 2 ? 1400 : Math.max(80, 320 - (p.idx - 2) * 32); };

  function srcY() { return MY + 230 * Math.sin(st.elapsed * 0.7); }
  function beam(p) {
    var sy = srcY(), dx = MX - SRC_X, dy = MY - sy, len = Math.hypot(dx, dy);
    dx /= len; dy /= len;
    var rf = SJ.reflect(dx, dy, p.angle);
    return { sy: sy, rdx: rf.dx, rdy: rf.dy };
  }

  st.update = function (dt, inputs) {
    st.elapsed += dt;
    P.forEach(function (p, i) {
      var inp = inputs[i];
      p.angle += inp.x * 1.5 * dt;
      p.pop.update(dt);
      p.fire = Math.max(0, p.fire - dt); p.cool = Math.max(0, p.cool - dt);
      if (inp.aPressed && p.cool <= 0) {
        var b = beam(p), best = -1, bestT = 1e9, bestD = 0;
        p.live.forEach(function (o, j) {                              // the first target along the reflected beam
          var tg = st.targetPos(p, j), hit = SJ.rayPointDist(MX, MY, b.rdx, b.rdy, tg.x, tg.y);
          if (hit && hit.d < o.r + 6 && hit.t < bestT) { best = j; bestT = hit.t; bestD = hit.d; }
        });
        p.fire = 0.3; p.cool = 0.45;
        if (best >= 0) {
          var o = p.live[best], tp = st.targetPos(p, best), sz = SIZES[o.kind], bull = bestD < o.r * 0.36;   // through the centre: +10
          SJ.award(p, sz.pts + (bull ? 10 : 0), { x: tp.x, y: tp.y - 40, color: bull ? '#ffd84a' : '#a3ff4f', perfect: bull, size: 36,
            label: SJ.t(lang, bull ? 'bullseye' : 'hit') });
          p.idx++;
          p.live[best] = null; p.live[best] = newTarget(p, o.kind);
        } else {
          SJ.oops(p, 6);
          p.pop.add(SJ.t(lang, 'miss'), MX + b.rdx * 160, MY + b.rdy * 160, '#ffc94a', 34);
          SJ.penalty(p, MX + b.rdx * 160, MY + b.rdy * 160 + 50);                             // −5 (user, 10 Dec)
        }
      }
    });
  };

  st.draw = function (ctx, i) {
    var p = P[i];
    SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, st.elapsed, 50);
    var b = beam(p);
    // the 3 targets (big red 20, medium orange 25, small gold 30) + their points
    p.live.forEach(function (o, j) {
      var tg = st.targetPos(p, j), R = o.r * (1 + 0.08 * Math.sin(st.elapsed * 6 + j)) * Math.min(1, (st.elapsed - o.born) / 0.25 + 0.2), c = SIZES[o.kind].col;
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(tg.x, tg.y, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(tg.x, tg.y, R * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(tg.x, tg.y, R * 0.28, 0, Math.PI * 2); ctx.fill();
      SJ.text(ctx, String(SIZES[o.kind].pts), tg.x, tg.y - o.r - 18, 20, c, 'center', '800');
    });
    // laser box
    ctx.fillStyle = '#888'; ctx.fillRect(SRC_X - 30, b.sy - 18, 50, 36);
    ctx.fillStyle = '#e63946'; ctx.fillRect(SRC_X + 10, b.sy - 8, 12, 16);
    // beams
    var bright = p.fire > 0;
    ctx.lineCap = 'round';
    ctx.strokeStyle = bright ? '#ff2a2a' : 'rgba(255,60,60,0.45)';
    ctx.lineWidth = bright ? 9 : 4;
    ctx.shadowColor = '#ff0000'; ctx.shadowBlur = bright ? 25 : 8;
    // the reflected beam is only shown in full when firing; its preview gets shorter during the round,
    // so players must use "angle of incidence = angle of reflection" (secondary level)
    var reach = bright ? 1400 : st.reach(p);
    ctx.beginPath(); ctx.moveTo(SRC_X + 20, b.sy); ctx.lineTo(MX, MY);
    ctx.lineTo(MX + b.rdx * reach, MY + b.rdy * reach); ctx.stroke();
    ctx.shadowBlur = 0;
    // normal line
    var nx = -Math.sin(p.angle), ny = Math.cos(p.angle);
    ctx.setLineDash([10, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(MX - nx * 110, MY - ny * 110); ctx.lineTo(MX + nx * 110, MY + ny * 110); ctx.stroke();
    ctx.setLineDash([]);
    // mirror
    var mx = Math.cos(p.angle) * 75, my = Math.sin(p.angle) * 75;
    ctx.strokeStyle = '#cfe8ff'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(MX - mx, MY - my); ctx.lineTo(MX + mx, MY + my); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(MX, MY, 7, 0, Math.PI * 2); ctx.fill();
    // ◀ ▶ turn the mirror (a cue under the pivot)
    SJ.text(ctx, '◀  ▶', MX, MY + 140, 26, 'rgba(207,232,255,0.5)', 'center', '800');
    p.pop.draw(ctx);
  };
  st.score = function (i) { return P[i].score; };
  st.players = P;
  return st;
};
