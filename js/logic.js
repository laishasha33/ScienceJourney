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
