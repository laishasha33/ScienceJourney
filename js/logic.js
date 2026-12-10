// Pure game logic: no DOM. Shared by the browser (global SJ) and Node tests.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};

(function (SJ) {
  // Mulberry32 seeded random number generator: same seed -> same sequence.
  SJ.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // n items picked from list in a seeded order (repeats only after the list runs out).
  SJ.shuffleSeq = function (list, n, seed) {
    var r = SJ.rng(seed), out = [], bag = [];
    while (out.length < n) {
      if (bag.length === 0) {
        bag = list.slice();
        for (var i = bag.length - 1; i > 0; i--) {
          var j = Math.floor(r() * (i + 1)); var tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
        }
      }
      out.push(bag.pop());
    }
    return out;
  };

  // Reflect direction (dx,dy) off a mirror whose surface line has angle `a` (radians).
  SJ.reflect = function (dx, dy, a) {
    var tx = Math.cos(a), ty = Math.sin(a);
    var dot = dx * tx + dy * ty;
    return { dx: 2 * dot * tx - dx, dy: 2 * dot * ty - dy };
  };

  // Distance t along the ray (origin + t*dir) where it crosses segment (x1,y1)-(x2,y2), or null.
  SJ.raySegment = function (ox, oy, dx, dy, x1, y1, x2, y2) {
    var sx = x2 - x1, sy = y2 - y1;
    var den = dx * sy - dy * sx;
    if (Math.abs(den) < 1e-9) return null;
    var t = ((x1 - ox) * sy - (y1 - oy) * sx) / den;
    var u = ((x1 - ox) * dy - (y1 - oy) * dx) / den;
    if (t > 1e-6 && u >= 0 && u <= 1) return t;
    return null;
  };

  // Distance from point to ray (only forward part). Returns {t, d} or null if behind.
  SJ.rayPointDist = function (ox, oy, dx, dy, px, py) {
    var len = Math.hypot(dx, dy); dx /= len; dy /= len;
    var t = (px - ox) * dx + (py - oy) * dy;
    if (t < 0) return null;
    var cx = ox + dx * t, cy = oy + dy * t;
    return { t: t, d: Math.hypot(px - cx, py - cy) };
  };

  SJ.comboBonus = function (streak) { return streak >= 3 ? 5 : 0; };

  // FEVER: from the 5th right answer in a row, every point is doubled until the next mistake. Bonus only.
  SJ.FEVER_AT = 5;
  SJ.fever = function (p) { return (p.streak || 0) >= SJ.FEVER_AT; };
  // A right answer: combo (+5 from the 3rd in a row), FEVER (×2), score, "+N" text, sparks and sound.
  // o = { x, y, color, label, size, perfect }. Returns the points given.
  SJ.award = function (p, base, o) {
    o = o || {};
    p.streak = (p.streak || 0) + 1; p.wrongRow = 0;
    var pts = (base + SJ.comboBonus(p.streak)) * (SJ.fever(p) ? 2 : 1);
    p.score += pts;
    if (o.x !== undefined) {
      if (p.pop) p.pop.add('+' + pts + (o.label ? '  ' + o.label : ''), o.x, o.y, o.color || '#a3ff4f', o.size || 40);
      if (SJ.FX) SJ.FX.burst(o.x, o.y, o.color || '#a3ff4f', o.perfect ? 42 : 24);
    }
    SJ.sfx(o.perfect ? 'perfect' : 'ok', p.streak);
    if (p.streak === SJ.FEVER_AT) SJ.sfx('fever');
    return pts;
  };
  // A mistake: no points lost, the combo ends, a "bad" sound and a small screen shake.
  SJ.oops = function (p, shake) {
    p.streak = 0; p.wrongRow = (p.wrongRow || 0) + 1;
    SJ.sfx('bad');
    if (SJ.FX) SJ.FX.shake(shake || 9);
  };
  // A wrong answer costs points, never below 0. Shows a red "−5" at (x, y). User, 10 Dec: first only in 詞彙打地鼠 and
  // 大過定細過; later the same day in EVERY game where you pick an answer (11 games). Not in 冰壺, 水的三態, 翻翻樂, 合24
  // (no wrong answer there: a short push, a gate hit, a card not remembered).
  SJ.WRONG_COST = 5;
  // 🍬 a small prize at the booth for rank A or S (user, 10 Dec; each game's A line is set so random pressing
  // cannot reach it — see the bot tests)
  SJ.prize = function (rank) { return rank === 'A' || rank === 'S'; };
  SJ.penalty = function (p, x, y) {
    var lost = Math.min(SJ.WRONG_COST, p.score);
    p.score -= lost;
    if (lost && p.pop && x !== undefined) p.pop.add('\u2212' + lost, x, y, '#ff5468', 40);
    return lost;
  };

  // Star rating (1-3) from a stage score; th = [score for 2 stars, score for 3 stars].
  SJ.stars = function (score, th) {
    if (score >= th[1]) return 3;
    if (score >= th[0]) return 2;
    return 1;
  };

  // Sound effect hook. js/sound.js replaces this in the browser; in tests it does nothing.
  SJ.sfx = SJ.sfx || function () {};

  // Rank letter from a stage score; th = [score for B, score for A, score for S].
  SJ.rank = function (score, th) {
    if (score >= th[2]) return 'S';
    if (score >= th[1]) return 'A';
    if (score >= th[0]) return 'B';
    return 'C';
  };

  // Today's top-5 list (scores only, highest first). Returns { list, place } where place is 1-5, or 0 if not in it.
  SJ.addTop = function (list, score) {
    var out = (list || []).slice(0, 5), place = 0;
    for (var i = 0; i <= out.length; i++) {
      if (i === out.length || score > out[i]) { out.splice(i, 0, score); place = i + 1; break; }
    }
    out = out.slice(0, 5);
    return { list: out, place: place <= 5 ? place : 0 };
  };

  SJ.t = function (lang, key) {
    var T = SJ.T || {};
    var v = T[lang] && T[lang][key];
    if (v === undefined) v = T.en && T.en[key];
    return v === undefined ? key : v;
  };
})(SJ);

if (typeof module !== 'undefined') module.exports = SJ;
