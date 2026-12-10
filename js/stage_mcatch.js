// 數字接接樂 mCatch — Number Catch (10 Dec night; the user asked for 2 more maths games that everyone, especially
// primary students, finds simple and fun). A RULE sits at the top (雙數 / 3 的倍數 / 答案是 10 …). Numbers fall;
// move the basket ←→ and catch only the ones that fit the rule: +10 (then combo / FEVER). Catching a wrong one:
// no points lost, but the combo stops and the basket is stunned for 1 s. The rule changes twice, so each round
// has 3 rules, one per level: 1 = 單數 / 雙數 / 大於 10 / 小於 10 (1–20) · 2 = multiples of 3, 4, 5 or 10 (up to 50)
// · 3 = sums: catch the ones whose answer is the target (e.g. 4 + 6, 2 × 5, 20 ÷ 2 for 10). All checked by code.
// WIDE: the basket and the columns use the whole play area (SJ.stageVW, 800–1600).
(function (SJ) {
  // RIGHT_SHARE 0.4, STUN 1 s, basket narrower than a column: moving at random (or not at all) must not pay
  var M = '−', COLS = 6, R = 50, FALL = [165, 185, 200], SPAWN = [0.85, 0.78, 0.75], RIGHT_SHARE = 0.4, STUN = 1.0;
  var BASKET_Y = 800, BW = 160, SPEED = 1100;
  function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }

  // the rules: { key, n, test(v), make(r, right) → { text, v } }
  function numRule(key, n, test, lo, hi) {
    return { key: key, n: n, test: test, make: function (r, right) {
      for (var k = 0; k < 60; k++) { var v = ri(r, lo, hi); if (test(v) === right) return { text: String(v), v: v }; }
      return null;
    } };
  }
  SJ.catchRules = function (lv) {
    if (lv === 1) return [
      numRule('rEven', 0, function (v) { return v % 2 === 0; }, 1, 20),
      numRule('rOdd', 0, function (v) { return v % 2 === 1; }, 1, 20),
      numRule('rGt', 10, function (v) { return v > 10; }, 1, 20),
      numRule('rLt', 10, function (v) { return v < 10; }, 1, 20)];
    if (lv === 2) return [3, 4, 5, 10].map(function (m) { return numRule('rMul', m, function (v) { return v % m === 0; }, 2, 50); });
    return [10, 12, 20, 24].map(function (t) {
      return { key: 'rEq', n: t, test: function (v) { return v === t; }, make: function (r, right) {
        var want = right ? t : t + [-2, -1, 1, 2][ri(r, 0, 3)], kind = ri(r, 0, 3), a, b;
        for (var k = 0; k < 40; k++) {
          if (kind === 0) { a = ri(r, 1, want - 1); return { text: a + ' + ' + (want - a), v: want }; }
          if (kind === 1) { b = ri(r, 1, 12); return { text: (want + b) + ' ' + M + ' ' + b, v: want }; }
          var ds = []; for (var d = 2; d <= 9; d++) if (want % d === 0 && want / d <= 12 && want / d >= 2) ds.push(d);
          if (kind === 2 && ds.length) { a = ds[ri(r, 0, ds.length - 1)]; return { text: a + ' × ' + (want / a), v: want }; }
          if (kind === 3) { b = want > 12 ? 2 : ri(r, 2, 5); return { text: (want * b) + ' ÷ ' + b, v: want }; }   // big ones: only halving
          kind = ri(r, 0, 1);
        }
        return { text: want + ' + 0', v: want };
      } };
    });
  };

  SJ.makeCatch = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0xca7c), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2;
    var CW = Math.min(230, (VWS - 80) / COLS), X0 = CX - CW * COLS / 2;
    function colX(c) { return X0 + CW * (c + 0.5); }
    var st = { elapsed: 0, duration: duration || 50, players: P, vw: VWS, colX: colX, BASKET_Y: BASKET_Y, BW: BW };
    var THIRD = st.duration / 3;
    st.done = function () { return false; };
    st.level = function () { return Math.min(3, 1 + Math.floor(st.elapsed / THIRD)); };
    // one rule per level, chosen at the start (so 再玩一次 gives other rules)
    var rules = [1, 2, 3].map(function (lv) { var list = SJ.catchRules(lv); return list[Math.floor(r() * list.length)]; });
    st.ruleOf = function () { return rules[st.level() - 1]; };
    st.ruleText = function (rule, L) { return SJ.t(L || lang, rule.key).replace('{N}', rule.n); };
    for (var i = 0; i < n; i++) P.push({ score: 0, streak: 0, wrongRow: 0, pop: new SJ.Popups(), x: CX, items: [], spawnT: 1.2, lastCol: -1,
                                         stun: 0, ruleLv: 1, bannerT: 2, caught: 0 });

    function spawn(p) {
      var rule = st.ruleOf(), right = r() < RIGHT_SHARE, it = rule.make(r, right);
      if (!it) { right = !right; it = rule.make(r, right); }
      var c; do { c = Math.floor(r() * COLS); } while (c === p.lastCol);
      p.lastCol = c;
      p.items.push({ x: colX(c), y: 150, text: it.text, v: it.v, right: rule.test(it.v), hit: null, t: 0 });
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i], lv = st.level();
        p.pop.update(dt);
        if (p.bannerT > 0) p.bannerT -= dt;
        if (lv !== p.ruleLv) {                                      // a new rule: clear the sky, show it big
          p.ruleLv = lv; p.items = []; p.spawnT = 1.4; p.bannerT = 2; SJ.sfx('switch');
        }
        // the basket
        if (p.stun > 0) p.stun -= dt;
        else {
          var dir = inp.x || (inp.left ? -1 : (inp.right ? 1 : 0));
          p.x = Math.max(X0 + BW / 2 - 20, Math.min(X0 + CW * COLS - BW / 2 + 20, p.x + dir * SPEED * dt));
        }
        // falling numbers
        p.spawnT -= dt;
        if (p.spawnT <= 0) { spawn(p); p.spawnT = SPAWN[lv - 1] * (0.85 + r() * 0.3); }
        p.items.forEach(function (it) {
          if (it.hit) { it.t += dt; return; }
          it.y += FALL[lv - 1] * dt;
          var over = it.y + R * 0.6 >= BASKET_Y && it.y - R < BASKET_Y + 30 && Math.abs(it.x - p.x) < BW / 2 + R * 0.25;
          if (over && p.stun > 0 && !it.right) it.through = true;     // the stunned basket can't dodge: it falls through, no −5
          if (over && !it.through) {
            it.hit = it.right ? 'ok' : 'bad';
            if (it.right) { SJ.award(p, 10, { x: it.x, y: BASKET_Y - 90, color: '#a3ff4f', size: 40 }); p.caught++; }
            else { SJ.oops(p, 6); p.stun = STUN; p.pop.add('✗', it.x, BASKET_Y - 90, '#ff5468', 56); SJ.penalty(p, it.x, BASKET_Y - 150); }
          }
        });
        p.items = p.items.filter(function (it) { return it.hit ? it.t < 0.35 : it.y < 960; });
      });
    };

    // ── drawing ──
    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, rule = st.ruleOf();
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // the rule, big when it is new
      var big = p.bannerT > 0, bw = Math.min(VWS - 80, big ? 760 : 560), bh = big ? 110 : 84, by = 92;
      ctx.fillStyle = 'rgba(14,22,46,0.97)'; SJ.UI.roundRect(ctx, CX - bw / 2, by, bw, bh, 20); ctx.fill();
      ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = big ? 5 : 3; SJ.UI.roundRect(ctx, CX - bw / 2, by, bw, bh, 20); ctx.stroke();
      SJ.UI.glowText(ctx, st.ruleText(rule), CX, by + bh / 2 + 2, big ? 64 : 50, '#ffd84a', 'center', '800', big ? 14 : 6);
      // numbers
      p.items.forEach(function (it) {
        var a = it.hit ? Math.max(0, 1 - it.t / 0.35) : 1, s = it.hit ? 1 + it.t : 1;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(it.x, it.y); ctx.scale(s, s);
        ctx.fillStyle = it.hit === 'bad' ? '#ff5468' : (it.hit === 'ok' ? '#a3ff4f' : '#fff3d6');
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = '#5c9e31'; ctx.beginPath(); ctx.ellipse(10, -R + 2, 14, 7, -0.5, 0, Math.PI * 2); ctx.fill();   // a leaf: it is a fruit
        SJ.fitText(ctx, it.text, 0, 3, R * 1.9, it.text.length > 3 ? 30 : 42, '#2b1a05', 'center', '800');
        ctx.restore();
      });
      // the basket
      var x = p.x, y = BASKET_Y, shake = p.stun > 0 ? Math.sin(t * 60) * 6 : 0;
      ctx.save(); ctx.translate(x + shake, y);
      ctx.fillStyle = p.stun > 0 ? '#7a3a44' : '#a8692e'; ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-BW / 2, 0); ctx.lineTo(BW / 2, 0); ctx.lineTo(BW / 2 - 22, 70); ctx.lineTo(-BW / 2 + 22, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
      for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-BW / 2 + k * 6, k * 17); ctx.lineTo(BW / 2 - k * 6, k * 17); ctx.stroke(); }
      ctx.fillStyle = '#ffd84a'; ctx.fillRect(-BW / 2 - 6, -8, BW + 12, 12);
      SJ.text(ctx, '◀', -BW / 2 - 34, 34, 30, 'rgba(255,201,74,0.6)', 'center', '800');
      SJ.text(ctx, '▶', BW / 2 + 34, 34, 30, 'rgba(255,201,74,0.6)', 'center', '800');
      ctx.restore();
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
