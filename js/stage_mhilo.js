// 大過定細過 mHiLo — Higher or Lower with numbers (9 Dec; the user asked how it plays, built while the user slept so
// the maths tab has a controller game next to 合24). Topics: negative numbers, fractions, decimals, percentages,
// indices, square roots, π — comparing numbers written in different ways.
// BOTH cards are face up (user, 10 Dec: a face-down card made it pure luck). Read it as "left ? right" and press the
// sign, the arrow pointing the same way (user, 10 Dec morning — the evening before it was the other way round):
// ◀ = "<" (the left card is smaller), ▶ = ">" (the left card is bigger), A = "=" (the same value, e.g. 1/2 and 50%). Each pair has a time limit (5 s → 4 s); the
// right card then slides to the left and a new card comes in. Right: 10 + quick bonus (up to +5, within 3 s) +
// combo / FEVER — a long streak is the point of the game. Wrong: −5 (never below 0; user, 10 Dec: pressing at random
// scored too much). Too slow: no points lost. Either way the right comparison is shown in green for 2.5 s (e.g. 2³ = 8 > √50 ≈ 7.07).
// Levels (by time): 1 = whole numbers, simple fractions and decimals · 2 = + percentages, indices, square roots ·
// 3 = + close calls (π, 22/7, 1/3 vs 0.33, 2⁻¹, (−2)² vs −2²). About 1 card in 5 has the same value.
// WIDE: the cards are centred in a play area as wide as the screen allows (SJ.stageVW).
(function (SJ) {
  var M = '−';
  // [label, value]; a label "a/b" is drawn as a fraction
  var L1 = [['1/2', 0.5], ['1/4', 0.25], ['3/4', 0.75], ['1/3', 1 / 3], ['2/3', 2 / 3], ['2/5', 0.4], ['3/5', 0.6], ['3/2', 1.5],
            ['5/4', 1.25], ['0.2', 0.2], ['0.25', 0.25], ['0.4', 0.4], ['0.5', 0.5], ['0.6', 0.6], ['0.75', 0.75], ['1.5', 1.5],
            ['2.5', 2.5], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7], ['8', 8], ['9', 9], ['10', 10],
            ['12', 12], [M + '1', -1], [M + '2', -2], [M + '3', -3], [M + '4', -4], [M + '5', -5], [M + '8', -8], ['0', 0]];
  var L2 = [['10%', 0.1], ['20%', 0.2], ['25%', 0.25], ['40%', 0.4], ['50%', 0.5], ['60%', 0.6], ['75%', 0.75], ['100%', 1],
            ['125%', 1.25], ['150%', 1.5], ['2²', 4], ['2³', 8], ['2⁴', 16], ['3²', 9], ['3³', 27], ['5²', 25], ['10²', 100],
            ['4⁰', 1], ['5⁰', 1], ['√4', 2], ['√9', 3], ['√16', 4], ['√25', 5], ['√36', 6], ['√49', 7], ['√81', 9], ['√100', 10],
            ['√2', Math.SQRT2], ['√3', Math.sqrt(3)], ['√5', Math.sqrt(5)], ['√10', Math.sqrt(10)], ['√20', Math.sqrt(20)],
            ['√50', Math.sqrt(50)], ['16', 16], ['25', 25], ['27', 27], ['100', 100]];
  var L3 = [['π', Math.PI], ['3.14', 3.14], ['22/7', 22 / 7], ['0.33', 0.33], ['0.3', 0.3], ['2⁻¹', 0.5], ['10⁻¹', 0.1],
            ['0.1', 0.1], ['0.5²', 0.25], ['0.1²', 0.01], ['0.01', 0.01], ['(' + M + '2)²', 4], [M + '2²', -4], ['(' + M + '1)³', -1],
            ['0.45', 0.45], ['0.05', 0.05], ['√0.25', 0.5], ['1.4', 1.4], ['1.41', 1.41], ['3.2', 3.2], ['0.67', 0.67]];
  var POOLS = [L1, L1.concat(L2), L1.concat(L2, L3)];
  // LIMIT: time per pair — sized for a student who has to THINK (10 Dec); quick answers still get the quick bonus
  // SAME_SHARE 0.3 and SHOW_BAD 2.5 (10 Dec, prize test): pressing ◀ ▶ blindly was right almost half the time and
  // reached A in about 1 round in 12; now about 1 in 400, while a thinking player still gets A (see tests/prize.test.js)
  var EQ = 1e-9, SAME_SHARE = 0.3, QUICK_T = 3, FLIP = 0.25, SHOW_BAD = 2.5, SHOW_OK = 0.4, LIMIT = [7, 6.5, 6];
  SJ.HILO_CARDS = { L1: L1, L2: L2, L3: L3 };
  function same(a, b) { return Math.abs(a - b) < EQ; }
  // what the true answer is: 1 = bigger, -1 = smaller, 0 = same
  SJ.hiloAnswer = function (cur, next) { return same(cur[1], next[1]) ? 0 : (next[1] > cur[1] ? 1 : -1); };
  function num(v) {                                              // a value for the "why" line: 7.07, 0.33, 3.14
    if (Math.abs(v - Math.round(v)) < EQ) return (v < 0 ? M : '') + Math.abs(Math.round(v));
    return (v < 0 ? M : '') + Math.abs(v).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  }
  // "2³ = 8", "√50 ≈ 7.07", or just "2.5" when the card already shows the number
  function show(c) {
    var n = num(c[1]), exact = Math.abs(parseFloat(n.replace(M, '-')) - c[1]) < EQ;
    return c[0] === n ? c[0] : c[0] + (exact ? ' = ' : ' ≈ ') + n;
  }
  SJ.hiloNum = num; SJ.hiloShow = show;

  SJ.makeHiLo = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x41b0), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2, K = Math.min(1.3, VWS / SJ.VW);
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
    st.limit = function () { return LIMIT[st.level() - 1]; };
    st.done = function () { return false; };
    // level by right answers (not by the clock): a student who needs time stays on easier cards
    st.level = function (i) { var k = P[i || 0] ? P[i || 0].right : 0; return k < 5 ? 1 : (k < 11 ? 2 : 3); };
    function pick(pool, cur) {
      if (cur && r() < SAME_SHARE) {                             // the same value, written another way
        var eq = pool.filter(function (c) { return same(c[1], cur[1]) && c[0] !== cur[0]; });
        if (eq.length) return eq[Math.floor(r() * eq.length)];
      }
      var lv = st.level(), list = pool.filter(function (c) { return !cur || (!same(c[1], cur[1]) && c[0] !== cur[0]); });
      // bigger or smaller: 50 / 50 (10 Dec: a big card was usually followed by a smaller one, so pressing ◀ ▶ in turn
      // scored an A without thinking)
      if (cur) {
        var up = r() < 0.5, side = list.filter(function (c) { return up ? c[1] > cur[1] : c[1] < cur[1]; });
        if (side.length) list = side;
      }
      if (cur && lv >= 2 && r() < (lv === 3 ? 0.6 : 0.35)) {      // a close call: within 30 %
        var near = list.filter(function (c) { return Math.abs(c[1] - cur[1]) <= Math.max(0.35, Math.abs(cur[1]) * 0.3); });
        if (near.length) list = near;
      }
      return list[Math.floor(r() * list.length)];
    }
    for (var i = 0; i < n; i++) P.push({ score: 0, streak: 0, wrongRow: 0, right: 0, pop: new SJ.Popups(), cur: null, next: null, qT: 0,
                                         flip: 0, result: null, wait: 0.4, why: null, count: 0 });
    st.cardsOf = function (i) { var p = P[i || 0]; return [p.cur, p.next]; };
    function deal(p) {
      var pool = POOLS[st.level() - 1];
      if (!p.cur) p.cur = pick(pool, null);
      p.next = pick(pool, p.cur); p.qT = 0; p.flip = 0; p.result = null; p.count++;
    }
    function guess(p, g, i) {
      var ans = SJ.hiloAnswer(p.cur, p.next);
      p.flip = FLIP; p.lastGuess = g;
      if (g === ans && g !== 'late') {
        var quick = Math.max(0, Math.round(5 * (1 - p.qT / QUICK_T)));
        SJ.award(p, 10 + quick, { x: CX + 150 * K, y: 300, color: '#a3ff4f', perfect: quick >= 4, label: quick ? '⚡' : '', size: 40 });
        p.result = 'ok'; p.wait = FLIP + SHOW_OK; p.right++;
      } else {
        SJ.oops(p);
        if (g !== 'late') SJ.penalty(p, CX + 150 * K, 300);         // a wrong sign costs 5; too slow costs nothing
        var rel = ans === 0 ? '=' : (ans > 0 ? '<' : '>');
        p.why = { text: show(p.cur) + '   ' + rel + '   ' + show(p.next), t: FLIP + SHOW_BAD };
        p.result = 'bad'; p.wait = FLIP + SHOW_BAD;
      }
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.why) { p.why.t -= dt; if (p.why.t <= 0) p.why = null; }
        if (p.flip > 0) p.flip = Math.max(0, p.flip - dt);
        if (!p.next) { p.wait -= dt; if (p.wait <= 0) deal(p); return; }
        if (p.result) {                                           // showing the flipped card
          p.wait -= dt;
          if (p.wait <= 0) { p.cur = p.next; p.next = null; p.result = null; p.wait = 0.05; }
          return;
        }
        p.qT += dt;
        // "left ? right": ◀ "<" (the left card is smaller = the right one is bigger), ▶ ">" (the left card is bigger), A "="
        if (inp.left) guess(p, 1, i); else if (inp.right) guess(p, -1, i); else if (inp.aPressed) guess(p, 0, i);
        else if (p.qT > st.limit()) guess(p, 'late', i);           // too slow: counts as a miss (no points lost)
      });
    };

    // ── drawing ──
    function label(ctx, text, x, y, size, color) {
      var f = /^(\d+)\/(\d+)$/.exec(text);
      if (!f) { SJ.fitText(ctx, text, x, y, 200 * K, size, color, 'center', '800'); return; }
      var fs = size * 0.72, w = Math.max(f[1].length, f[2].length) * fs * 0.62;
      SJ.text(ctx, f[1], x, y - fs * 0.62, fs, color, 'center', '800');
      ctx.fillStyle = color; ctx.fillRect(x - w / 2 - 8, y - 3, w + 16, 6);
      SJ.text(ctx, f[2], x, y + fs * 0.68, fs, color, 'center', '800');
    }
    function card(ctx, x, y, c, faceUp, color, glow, sx) {
      var w = 230 * K, h = 300 * K;
      ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
      if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 30; }
      ctx.fillStyle = faceUp ? 'rgba(16,26,54,0.98)' : 'rgba(60,40,110,0.98)';
      SJ.UI.roundRect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
      ctx.strokeStyle = color; ctx.lineWidth = 5; SJ.UI.roundRect(ctx, -w / 2, -h / 2, w, h, 22); ctx.stroke();
      if (!faceUp) {                                             // the back of a card: a big "?"
        ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 3; SJ.UI.roundRect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 14); ctx.stroke();
        SJ.UI.glowText(ctx, '?', 0, 4, 120 * K, '#c9a8ff', 'center', '800', 12);
      }
      ctx.restore();
      if (faceUp && sx > 0.15) {
        ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1); label(ctx, c[0], 0, 4, Math.round(84 * K), color); ctx.restore();
      }
    }
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      var lx = CX - 200 * K, rx = CX + 200 * K, cy = 400;
      if (p.cur) card(ctx, lx, cy, p.cur, true, '#ffd84a', null, 1);
      if (p.next) {
        var grow = p.result ? 1 : Math.min(1, p.qT / FLIP);          // a new card pops in
        var col = !p.result ? '#c9a8ff' : (p.result === 'ok' ? '#a3ff4f' : '#ff5468');
        card(ctx, rx, cy, p.next, true, col, p.result ? col : null, Math.max(0.05, grow));
      }
      // the sign between the cards: "?" while you think, then the right sign
      var ans = p.cur && p.next ? SJ.hiloAnswer(p.cur, p.next) : 0, sign = ans === 0 ? '=' : (ans > 0 ? '<' : '>');
      var bc = p.result === 'ok' ? '#a3ff4f' : (p.result === 'bad' ? '#ff5468' : '#ffffff');
      ctx.fillStyle = 'rgba(14,22,46,0.97)'; SJ.UI.roundRect(ctx, CX - 55 * K, cy - 55 * K, 110 * K, 110 * K, 18); ctx.fill();
      ctx.strokeStyle = bc; ctx.lineWidth = 4; SJ.UI.roundRect(ctx, CX - 55 * K, cy - 55 * K, 110 * K, 110 * K, 18); ctx.stroke();
      SJ.UI.glowText(ctx, p.result ? sign : '?', CX, cy + 4, 76 * K, bc, 'center', '800', 10);
      // time left for this pair: a bar that runs down (the gold part = still a quick bonus)
      if (p.next && !p.result) {
        var lim = st.limit(), left = Math.max(0, 1 - p.qT / lim), qw = 420 * Math.min(K, 1.2);
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; SJ.UI.roundRect(ctx, CX - qw / 2, 628, qw, 14, 7); ctx.fill();
        ctx.fillStyle = p.qT < QUICK_T ? '#ffc94a' : '#ff7a59'; SJ.UI.roundRect(ctx, CX - qw / 2, 628, qw * left, 14, 7); ctx.fill();
      }
      // the 3 choices, placed like the buttons: ◀ "<"   A "="   ▶ ">"
      var bw = 170 * Math.min(K, 1.2), gap = 34, by = 718, keys = [['◀', '<', 1], [SJ.btn('{A}'), '=', 0], ['▶', '>', -1]];
      keys.forEach(function (k, j) {
        var x = CX + (j - 1) * (bw + gap), on = p.result && p.lastGuess === k[2];
        ctx.fillStyle = on ? (p.result === 'ok' ? 'rgba(60,120,40,0.95)' : 'rgba(120,30,45,0.95)') : 'rgba(14,22,46,0.95)';
        SJ.UI.roundRect(ctx, x - bw / 2, by - 42, bw, 84, 16); ctx.fill();
        ctx.strokeStyle = on ? '#ffffff' : 'rgba(200,220,255,0.4)'; ctx.lineWidth = on ? 4 : 2; SJ.UI.roundRect(ctx, x - bw / 2, by - 42, bw, 84, 16); ctx.stroke();
        SJ.fitText(ctx, k[0], x - bw / 2 + 36, by + 1, 56, 28, '#ffc94a', 'center', '800');
        SJ.text(ctx, k[1], x + 16, by + 2, 52, '#ffffff', 'center', '800');
      });
      // wrong or too slow: the right comparison, in green
      if (p.why) {
        var ww = Math.min(VWS - 120, 820);
        ctx.fillStyle = 'rgba(30,110,50,0.95)'; SJ.UI.roundRect(ctx, CX - ww / 2, 798, ww, 74, 16); ctx.fill();
        SJ.fitText(ctx, p.why.text, CX, 835, ww - 40, 36, '#fff', 'center', '800');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
