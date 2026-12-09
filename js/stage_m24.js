// 合24 m24 — Make 24 (the user's idea, 8 Dec; like the GeoGebra activity 「合 24」: 4 playing cards, A = 1,
// J / Q / K = 10, use + − × ÷ to make 24). Every hand is checked by the solver below, so it always has an answer.
// Controller: ←→ choose, ↑↓ switch between the cards and the buttons, A = OK.
//   A on a card → it lifts up → A on + − × ÷ → A on a second card: the two cards become ONE card with the result
//   (fractions and negative numbers are allowed). One card left and it is 24 → solved.
//   💡 (or Y / H) = hint: the next step lights up green and the cursor jumps to its first card (user, 9 Dec:
//   「合24有點難玩了，能否添加hints」 — the only game with a hint). A hand solved with a hint gives 20 (no speed bonus).
//   ↺ = start this hand again · ⏭ = new hand (the answer is shown, no points, no points lost).
// Round: 3 minutes (user, 9 Dec). Right: 30 + speed bonus (up to +20, shrinks over 30 s) + 20 for a GOLD hand (only solvable with fractions) +
// combo / FEVER. Last card ≠ 24: no points lost, the hand starts again.
// Hands come from js/content_m24.js (all 566 hands of 1–10 that make 24, solved in advance by tools/make_24_table.js).
// Levels by hands solved: 1 = easy hands (many answers), 2 = fewer answers, 3 = hard (1–2 answers; sometimes GOLD).
// Wide screens: the play area is as wide as SJ.stageVW (800–1600, set by main.js).
(function (SJ) {
  var OPS = ['+', '−', '×', '÷'], BTN = OPS.concat(['hint', 'reset', 'skip']), PULSE_T = 20;
  var FREEZE_OK = 1.1, FREEZE_BAD = 0.9, FREEZE_SKIP = 2.4, SPEED_T = 30, NEXT = 0.3;
  var SUITS = ['♠', '♥', '♦', '♣'];

  // ── fractions {n, d}, d > 0, in lowest terms ──
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function F(n, d) { d = d || 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function calc(a, op, b) {
    if (op === '+') return F(a.n * b.d + b.n * a.d, a.d * b.d);
    if (op === '−') return F(a.n * b.d - b.n * a.d, a.d * b.d);
    if (op === '×') return F(a.n * b.n, a.d * b.d);
    if (b.n === 0) return null;                                   // ÷ 0
    return F(a.n * b.d, a.d * b.n);
  }
  SJ.frac = F; SJ.fracCalc = calc;
  SJ.fracText = function (v) { return (v.n < 0 ? SJ.MINUS : '') + Math.abs(v.n) + (v.d === 1 ? '' : '/' + v.d); };

  // expression text with only the brackets that are needed (p = 3 number, 2 × ÷, 1 + −)
  function join(a, op, b) {
    var hi = op === '×' || op === '÷', l = a.s, r = b.s;
    if (hi && a.p === 1) l = '(' + l + ')';
    if ((hi && b.p === 1) || (op === '÷' && b.p === 2) || (op === '−' && b.p === 1)) r = '(' + r + ')';
    return { s: l + ' ' + op + ' ' + r, p: hi ? 2 : 1 };
  }
  // all ways to make 24 from the items [{v, s, p}] (each used once). Returns { all: n, ints: n, best: text }:
  // ints = answers whose every step is a whole number; best = the shortest of those (or of all, if none).
  SJ.solve24 = function (items) {
    var seen = {}, all = 0, ints = 0, best = null, bestInt = null;
    (function go(list, intOnly) {
      if (list.length === 1) {
        var v = list[0].v;
        if (v.n === 24 && v.d === 1 && !seen[list[0].s]) {
          seen[list[0].s] = 1; all++;
          if (intOnly) { ints++; if (!bestInt || list[0].s.length < bestInt.length) bestInt = list[0].s; }
          if (!best || list[0].s.length < best.length) best = list[0].s;
        }
        return;
      }
      for (var i = 0; i < list.length; i++) for (var j = 0; j < list.length; j++) {
        if (i === j) continue;
        var rest = list.filter(function (x, k) { return k !== i && k !== j; });
        for (var o = 0; o < OPS.length; o++) {
          var op = OPS[o];
          if ((op === '+' || op === '×') && i > j) continue;     // a + b = b + a: try one order only
          var v = calc(list[i].v, op, list[j].v);
          if (!v) continue;
          var e = join(list[i], op, list[j]);
          go(rest.concat([{ v: v, s: e.s, p: e.p }]), intOnly && v.d === 1);
        }
      }
    })(items, true);
    return { all: all, ints: ints, best: bestInt || best };
  };
  function items(nums) { return nums.map(function (x) { return { v: F(x), s: String(x), p: 3 }; }); }
  SJ.solveHand = function (nums) { return SJ.solve24(items(nums)); };

  // the best next step from the cards on the table (the hint, and the test players): [i, op, j], or null when these
  // cards cannot make 24 any more. Best = keeps whole numbers, gives a positive whole number, leaves the most answers.
  SJ.m24Step = function (cards) {
    var list = cards.map(function (c) { return { v: c.v, s: 'x', p: 3 }; }), best = null, bestScore = -1;
    for (var i = 0; i < list.length; i++) for (var j = 0; j < list.length; j++) {
      if (i === j) continue;
      for (var o = 0; o < OPS.length; o++) {
        var v = calc(list[i].v, OPS[o], list[j].v), score;
        if (!v) continue;
        var rest = list.filter(function (x, k) { return k !== i && k !== j; }).concat([{ v: v, s: 'x', p: 3 }]);
        if (rest.length === 1) { if (v.n !== 24 || v.d !== 1) continue; score = 9999; }
        else {
          var sv = SJ.solve24(rest);
          if (!sv.all) continue;
          score = (sv.ints ? 1000 : 0) + (v.d === 1 && v.n > 0 ? 100 : 0) + Math.min(99, sv.ints || sv.all);
        }
        if (score > bestScore) { bestScore = score; best = [i, OPS[o], j]; }
      }
    }
    return best;
  };

  // hand level from the solver: 1 = easy (6+ whole-number answers), 2 = 3–5, 3 = 1–2, 'gold' = fractions only
  function handLevel(s) { return s.ints === 0 ? (s.all ? 'gold' : 0) : (s.ints >= 6 ? 1 : (s.ints >= 3 ? 2 : 3)); }
  SJ.m24HandLevel = function (nums) { return handLevel(SJ.solveHand(nums)); };
  var lastHands = [];                                            // hands of the round before come last

  SJ.makeM24 = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x24a5), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2;
    var st = { elapsed: 0, duration: duration || 180, players: P, vw: VWS };
    st.done = function () { return false; };
    st.level = function (i) { var s = P[i || 0].solved; return s < 2 ? 1 : (s < 4 ? 2 : 3); };
    var used = [], avoid = lastHands.slice();
    lastHands = used;
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, reveal: null, pop: new SJ.Popups(), hand: null, cards: [],
               row: 0, ci: 0, bi: 0, first: -1, op: null, qT: 0, gapT: 0.3, solved: 0, flash: null, after: null,
               hint: null, hinted: false });
    }
    st.speedBonus = function (i) { return SJ.speedBonus(P[i || 0].qT, SPEED_T, 20); };

    // draw 4 cards from a 52-card deck (A = 1, 2–10, J / Q / K = 10) until the hand fits the level
    function deal(p) {
      var lv = st.level(P.indexOf(p)), want = lv === 3 && r() < 0.25 ? 'gold' : lv, best = null;
      for (var tries = 0; tries < 400; tries++) {
        var deck = [], nums = [];
        for (var c = 0; c < 52; c++) deck.push(c);
        for (var k = 0; k < 4; k++) { var x = deck.splice(Math.floor(r() * deck.length), 1)[0]; nums.push({ v: Math.min(10, x % 13 + 1), suit: SUITS[Math.floor(x / 13)] }); }
        var key = nums.map(function (q) { return q.v; }).sort(function (a, b) { return a - b; }).join(',');
        if (used.indexOf(key) >= 0) continue;
        var h = SJ.M24_HANDS[key];                               // js/content_m24.js (solved in advance)
        if (!h) continue;                                        // no answer: draw again
        var hl = h[0] === 'g' ? 'gold' : h[0], cand = { nums: nums, key: key, sol: { best: h[1] }, lv: hl };
        if (hl === want && avoid.indexOf(key) < 0) { best = cand; break; }
        if (!best && (hl === want || (want === 'gold' && hl === 3))) best = cand;
      }
      if (!best) best = { nums: [{ v: 8, suit: '♠' }, { v: 3, suit: '♥' }, { v: 8, suit: '♦' }, { v: 3, suit: '♣' }], key: '3,3,8,8',
                          sol: { best: SJ.M24_HANDS['3,3,8,8'][1] }, lv: 'gold' };
      used.push(best.key);
      p.hand = best; p.qT = 0; p.hinted = false;
      reset(p);
    }
    function reset(p) {
      p.cards = p.hand.nums.map(function (q) { return { v: F(q.v), suit: q.suit, e: '' }; });
      p.first = -1; p.op = null; p.row = 0; p.ci = 0; p.hint = null;
    }
    st.cardsOf = function (i) { return P[i || 0].cards; };

    function merge(p, i, j) {
      var a = p.cards[i], b = p.cards[j], v = calc(a.v, p.op, b.v);
      if (!v) { SJ.sfx('bad'); if (SJ.FX) SJ.FX.shake(6); return; }                     // ÷ 0: not allowed
      var nc = { v: v, e: SJ.fracText(a.v) + ' ' + p.op + ' ' + SJ.fracText(b.v), made: true };
      p.cards.splice(j, 1, nc);
      p.cards.splice(i, 1);
      p.ci = p.cards.indexOf(nc); p.first = -1; p.op = null; p.row = 0; p.hint = null;
      SJ.sfx('drop');
      if (p.cards.length === 1) finish(p);
    }
    function finish(p) {
      var v = p.cards[0].v, i = P.indexOf(p);
      if (v.n === 24 && v.d === 1) {
        var bonus = p.hinted ? 0 : st.speedBonus(i), gold = p.hand.lv === 'gold';
        SJ.award(p, p.hinted ? 20 + (gold ? 10 : 0) : 30 + bonus + (gold ? 20 : 0), { x: CX, y: 610, color: gold ? '#ffd84a' : '#a3ff4f', perfect: gold || bonus >= 14,
                                                     label: bonus ? '⚡' : '', size: 44 });
        p.solved++; p.flash = { ok: true, t: FREEZE_OK }; p.freeze = FREEZE_OK; p.after = 'deal';
      } else {
        SJ.oops(p);
        p.reveal = { text: SJ.fracText(v) + '  ≠  24', t: FREEZE_BAD, bad: true };
        p.flash = { ok: false, t: FREEZE_BAD }; p.freeze = FREEZE_BAD; p.after = 'reset';
      }
    }
    // 💡: light up the next step and put the cursor on its first card (or point at ↺ when 24 cannot be made any more)
    function giveHint(p) {
      var s = SJ.m24Step(p.cards);
      p.hinted = true; p.first = -1; p.op = null;
      if (s) { p.hint = { i: s[0], op: s[1], j: s[2] }; p.row = 0; p.ci = s[0]; }
      else { p.hint = { dead: true }; p.row = 1; p.bi = BTN.indexOf('reset'); }
      SJ.sfx('hint');
    }
    st.giveHint = function (i) { giveHint(P[i || 0]); };
    function press(p, i) {
      if (p.row === 0) {
        var k = p.ci;
        if (p.first < 0 || (p.op === null && k !== p.first)) { p.first = k; p.row = 1; SJ.sfx('select'); return; }
        if (k === p.first) { p.first = -1; p.op = null; SJ.sfx('move'); return; }          // A again = put it back
        merge(p, p.first, k);
        return;
      }
      var b = BTN[p.bi];
      if (b === 'hint') { giveHint(p); return; }
      if (b === 'reset') { reset(p); SJ.sfx('move'); return; }
      if (b === 'skip') {
        p.streak = 0;                                            // a skip ends the combo (no points lost)
        p.reveal = { text: p.hand.sol.best + ' = 24', t: FREEZE_SKIP, ans: true };
        p.freeze = FREEZE_SKIP; p.after = 'deal'; SJ.sfx('move');
        return;
      }
      if (p.first < 0) { p.row = 0; SJ.sfx('move'); return; }     // choose a card first
      p.op = b; p.row = 0; SJ.sfx('select');
      p.ci = p.first === 0 ? 1 : 0;                               // the cursor jumps to another card
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.flash) { p.flash.t -= dt; if (p.flash.t <= 0) p.flash = null; }
        if (p.freeze > 0) {
          p.freeze = Math.max(0, p.freeze - dt);
          if (p.freeze <= 0) { if (p.after === 'deal') { p.hand = null; p.gapT = NEXT; } else if (p.after === 'reset') reset(p); p.after = null; }
          return;
        }
        if (!p.hand) { p.gapT -= dt; if (p.gapT <= 0) deal(p); return; }
        p.qT += dt;
        if (inp.up && p.row === 1) { p.row = 0; SJ.sfx('move'); }
        if (inp.down && p.row === 0) { p.row = 1; SJ.sfx('move'); }
        var dir = inp.left ? -1 : (inp.right ? 1 : 0);
        if (dir) {
          if (p.row === 0) p.ci = Math.max(0, Math.min(p.cards.length - 1, p.ci + dir));
          else p.bi = Math.max(0, Math.min(BTN.length - 1, p.bi + dir));
          SJ.sfx('move');
        }
        if (inp.hintPressed) giveHint(p);                        // Y on a controller, H on a keyboard
        if (inp.aPressed) press(p, i);
      });
    };

    // ── drawing ──
    function cardSize() { var cw = Math.max(150, Math.min(220, (VWS - 160) / 4 - 24)); return { w: cw, h: Math.round(cw * 1.32), gap: Math.max(26, Math.min(50, (VWS - 4 * cw) / 8)) }; }
    function cardX(k, n, cs) { var tot = n * cs.w + (n - 1) * cs.gap; return CX - tot / 2 + k * (cs.w + cs.gap) + cs.w / 2; }
    function drawValue(ctx, v, x, y, size, color) {
      if (v.d === 1) { SJ.UI.glowText(ctx, SJ.fracText(v), x, y, size, color, 'center', '800', 10); return; }
      var neg = v.n < 0, fs = size * 0.62, w = Math.max(String(Math.abs(v.n)).length, String(v.d).length) * fs * 0.62;
      if (neg) SJ.text(ctx, SJ.MINUS, x - w / 2 - fs * 0.45, y, fs, color, 'center', '800');
      SJ.text(ctx, String(Math.abs(v.n)), x, y - fs * 0.55, fs, color, 'center', '800');
      ctx.fillStyle = color; ctx.fillRect(x - w / 2 - 6, y - 2, w + 12, 4);
      SJ.text(ctx, String(v.d), x, y + fs * 0.62, fs, color, 'center', '800');
    }
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // the target
      var gold = p.hand && p.hand.lv === 'gold', ok = p.flash && p.flash.ok;
      SJ.UI.glowText(ctx, '24', CX, 150, 76, ok ? '#a3ff4f' : (gold ? '#ffd84a' : '#ffc94a'), 'center', '800', 18);
      if (p.hand && !p.freeze && !p.hinted) { var sb = st.speedBonus(i); if (sb > 0) SJ.text(ctx, '⚡+' + sb, CX + 110, 150, 26, '#ffc94a', 'left', '800'); }
      if (!p.hand) { p.pop.draw(ctx); return; }
      // the cards
      var cs = cardSize(), n = p.cards.length, CY = 370;
      p.cards.forEach(function (c, k) {
        var x = cardX(k, n, cs), sel = k === p.first, cur = p.row === 0 && k === p.ci && !p.freeze;
        var hn = p.hint && !p.hint.dead ? (k === p.hint.i ? 1 : (k === p.hint.j ? 2 : 0)) : 0;   // hint: 1st / 2nd card
        var y = CY - (sel ? 26 : 0), x0 = x - cs.w / 2, y0 = y - cs.h / 2;
        var col = ok ? '#a3ff4f' : (p.flash && !p.flash.ok ? '#ff5468' : (gold ? '#ffd84a' : (c.made ? '#3be8ff' : '#e8f1ff')));
        ctx.save();
        if (sel || cur || hn) { ctx.shadowColor = sel ? '#ffc94a' : (hn ? '#a3ff4f' : '#ffffff'); ctx.shadowBlur = 26; }
        ctx.fillStyle = c.made ? 'rgba(14,40,70,0.97)' : 'rgba(16,24,50,0.97)'; SJ.UI.roundRect(ctx, x0, y0, cs.w, cs.h, 16); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = sel ? '#ffc94a' : (cur ? '#ffffff' : (hn ? '#a3ff4f' : col)); ctx.lineWidth = sel || cur || hn ? 6 : 3;
        SJ.UI.roundRect(ctx, x0, y0, cs.w, cs.h, 16); ctx.stroke();
        if (c.suit) {
          var red = c.suit === '♥' || c.suit === '♦', sc = red ? '#ff6b81' : '#cfd8e6';
          SJ.text(ctx, c.suit, x0 + 24, y0 + 28, 26, sc, 'center', '700');
          SJ.text(ctx, c.suit, x0 + cs.w - 24, y0 + cs.h - 28, 26, sc, 'center', '700');
        }
        drawValue(ctx, c.v, x, y + (c.made ? -12 : 0), Math.round(cs.w * 0.44), sel ? '#ffc94a' : col);
        if (c.made) SJ.fitText(ctx, c.e, x, y0 + cs.h - 26, cs.w - 16, 20, 'rgba(200,225,255,0.75)', 'center', '600');
        if (cur) SJ.text(ctx, '▼', x, y0 - 26, 26, '#ffffff', 'center', '800');
        if (hn) {                                                  // hint badge 1 / 2 on the card's top edge
          ctx.fillStyle = '#a3ff4f'; ctx.beginPath(); ctx.arc(x + cs.w / 2 - 6, y0 + 6, 20, 0, Math.PI * 2); ctx.fill();
          SJ.text(ctx, String(hn), x + cs.w / 2 - 6, y0 + 7, 24, '#060a17', 'center', '800');
        }
      });
      // what is being built: "8 − ?" (under the cards)
      if (p.first >= 0 && p.cards[p.first] && !p.reveal) {
        SJ.fitText(ctx, SJ.fracText(p.cards[p.first].v) + '  ' + (p.op || '?') + '  ' + (p.op ? '?' : ''), CX, 604, VWS - 100, 36, '#ffc94a', 'center', '800');
      } else if (p.hint && !p.reveal) {                            // the hint, under the cards
        var ht = p.hint.dead ? SJ.t(lang, 'm24Dead')
          : SJ.fracText(p.cards[p.hint.i].v) + '  ' + p.hint.op + '  ' + SJ.fracText(p.cards[p.hint.j].v);
        SJ.fitText(ctx, '💡  ' + ht, CX, 604, VWS - 100, 36, '#a3ff4f', 'center', '800');
      }
      // the buttons: + − × ÷   💡 ↺ ⏭
      var bs = VWS > 1000 ? 108 : 84, bg = VWS > 1000 ? 30 : 14, sep = bs * 0.6, tot = BTN.length * bs + (BTN.length - 1) * bg + sep;
      var bx = CX - tot / 2, BY = 724;
      BTN.forEach(function (b, k) {
        var x = bx + k * (bs + bg) + (k >= 4 ? sep : 0) + bs / 2, cur = p.row === 1 && k === p.bi && !p.freeze, on = p.op === b;
        var hintOp = p.hint && !p.hint.dead && p.hint.op === b, hintBtn = (p.hint && p.hint.dead && b === 'reset') || hintOp;
        var pulse = b === 'hint' && !p.hinted && p.qT > PULSE_T && Math.sin(t * 6) > 0;   // stuck for 20 s: 💡 pulses
        var col = hintBtn ? '#a3ff4f' : (k < 4 ? '#ffc94a' : '#8fb7ff');
        ctx.save();
        if (cur || on || hintBtn || pulse) { ctx.shadowColor = pulse ? '#ffd84a' : col; ctx.shadowBlur = pulse ? 34 : 24; }
        ctx.fillStyle = on ? col : (cur ? 'rgba(40,52,96,0.98)' : 'rgba(14,22,46,0.95)');
        ctx.beginPath(); ctx.arc(x, BY, bs / 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = cur ? '#ffffff' : col; ctx.lineWidth = cur ? 6 : 3;
        ctx.beginPath(); ctx.arc(x, BY, bs / 2, 0, Math.PI * 2); ctx.stroke();
        var label = b === 'reset' ? '↺' : (b === 'skip' ? '⏭' : b), lc = on ? '#060a17' : col;
        if (b === 'skip') drawSkip(ctx, x, BY, bs * 0.34, lc);
        else if (b === 'hint') SJ.emoji(ctx, '💡', x, BY + 2, bs * 0.5);
        else SJ.text(ctx, label, x, BY + 2, b === 'reset' ? bs * 0.5 : bs * 0.56, lc, 'center', '800');
        if (cur) SJ.text(ctx, '▲', x, BY + bs / 2 + 26, 24, '#ffffff', 'center', '800');
      });
      if (p.reveal) {
        var rw = Math.min(VWS - 120, 760), ry = 604;
        ctx.fillStyle = p.reveal.ans ? 'rgba(20,60,120,0.95)' : 'rgba(160,20,50,0.94)';
        SJ.UI.roundRect(ctx, CX - rw / 2, ry - 44, rw, 88, 16); ctx.fill();
        SJ.fitText(ctx, p.reveal.text, CX, ry, rw - 40, 44, '#fff', 'center', '800');
      }
      p.pop.draw(ctx);
    };
    // ⏭ drawn as two triangles and a bar (the emoji looks different on every computer)
    function drawSkip(ctx, x, y, s, c) {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(x - s, y - s * 0.8); ctx.lineTo(x, y); ctx.lineTo(x - s, y + s * 0.8); ctx.closePath();
      ctx.moveTo(x - s * 0.15, y - s * 0.8); ctx.lineTo(x + s * 0.85, y); ctx.lineTo(x - s * 0.15, y + s * 0.8); ctx.closePath(); ctx.fill();
      ctx.fillRect(x + s * 0.85, y - s * 0.8, s * 0.22, s * 1.6);
    }
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
