// 詞彙打地鼠 eWhack — Word Whack (9 Dec, replaces the snake game: students found it too fast and not fun).
// Chosen from research on popular word / classroom games (whack-a-mole is one of the fastest formats to understand).
// A TOPIC sits in the middle (picture + English word, e.g. 🍳 KITCHEN). 4 holes around it, one for each D-pad
// direction: ↑ top · → right · ↓ bottom · ← left. Moles pop up holding words; whack (press that direction) the
// words that belong to the topic, let the others go. The topic changes every 15 s (3 topics in a 45 s round).
// Right: 10 + quick bonus (up to +5) + combo / FEVER. Wrong: −5 (never below 0; user, 10 Dec: pressing at random
// scored too much), a 0.6 s daze, and the mole shows the picture of the topic its word belongs to (e.g. pillow → 🛏️).
// Whacking an empty hole: no points lost, but the hammer is stuck for 0.5 s (10 Dec: fast mashing reached A).
// Levels (by time): more moles at once, they stay up for less time, harder topics.
// WIDE: the play area is as wide as the screen allows (SJ.stageVW, 800–1600, set by main.js).
(function (SJ) {
  // EMPTY_T (10 Dec, prize test): pressing all 4 directions very fast hit every mole the moment it came up and
  // reached A in about 1 round in 30; a whack on an empty hole now leaves the hammer stuck for 0.5 s (💫, no points lost)
  var CHANGE_T = 1.2, DAZE = 0.6, EMPTY_T = 0.5;
  var UP_T = [2.5, 2.1, 1.7], SPAWN = [0.85, 0.7, 0.55], MAXUP = [2, 2, 3], RIGHT_SHARE = 0.55;
  var lastTopics = [];                                           // the round before: its topics come last

  SJ.whackTopicOf = function (word) {
    for (var k = 0; k < SJ.WHACK_TOPICS.length; k++) if (SJ.WHACK_TOPICS[k].words.indexOf(word) >= 0) return SJ.WHACK_TOPICS[k];
    return null;
  };

  SJ.makeWhack = function (seed, n, lang, duration) {
    var r = SJ.rng(seed ^ 0x3a11), P = [];
    var VWS = Math.max(SJ.VW, Math.min(1600, SJ.stageVW || SJ.VW)), CX = VWS / 2, CY = 520;
    var DX = Math.min(VWS * 0.31, 490), K = Math.min(1.3, VWS / SJ.VW);
    // holes: 0 = up, 1 = right, 2 = down, 3 = left
    var HOLES = [[CX, 330], [CX + DX, 560], [CX, 820], [CX - DX, 560]], ARROW = ['▲', '▶', '▼', '◀'];
    var st = { elapsed: 0, duration: duration || 45, players: P, vw: VWS };
    st.done = function () { return false; };
    // 3 topics per round, one level each (10 Dec: a third of the round, 15 s at 45 s, about 17 s at 50 s)
    var TOPIC_T = st.duration / 3;
    st.level = function () { return st.elapsed < TOPIC_T ? 1 : (st.elapsed < 2 * TOPIC_T ? 2 : 3); };
    st.holes = HOLES;
    var usedTopics = [], avoid = lastTopics.slice();
    lastTopics = usedTopics;
    for (var i = 0; i < n; i++) {
      P.push({ score: 0, streak: 0, wrongRow: 0, freeze: 0, pop: new SJ.Popups(), topic: null, topicT: 0, change: 0,
               moles: [null, null, null, null], spawnT: 0.6, daze: 0, hammer: null, recent: [], hits: 0 });
    }
    function pickTopic(p) {
      var lv = st.level(), pool = SJ.WHACK_TOPICS.filter(function (t) { return t.lv <= lv && usedTopics.indexOf(t.id) < 0; });
      var fresh = pool.filter(function (t) { return avoid.indexOf(t.id) < 0; });
      var top = fresh.filter(function (t) { return t.lv === lv; });
      var list = top.length ? top : (fresh.length ? fresh : (pool.length ? pool : SJ.WHACK_TOPICS));
      var t = list[Math.floor(r() * list.length)];
      if (usedTopics.length) SJ.sfx('select');                    // a new topic (not the first one)
      usedTopics.push(t.id);
      p.topic = t; p.topicT = 0; p.change = CHANGE_T; p.moles = [null, null, null, null]; p.spawnT = CHANGE_T + 0.2; p.recent = [];
    }
    st.topicOf = function (i) { return P[i || 0].topic; };
    function spawn(p) {
      var lv = st.level() - 1, empty = [];
      p.moles.forEach(function (m, k) { if (!m) empty.push(k); });
      var up = 4 - empty.length;
      if (!empty.length || up >= MAXUP[lv]) return;
      var hole = empty[Math.floor(r() * empty.length)], right = r() < RIGHT_SHARE, word;
      var pool = right ? p.topic.words : [].concat.apply([], SJ.WHACK_TOPICS.filter(function (t) { return t.id !== p.topic.id && t.lv <= Math.max(2, lv + 1); })
                                                                          .map(function (t) { return t.words; }));
      var fresh = pool.filter(function (w) { return p.recent.indexOf(w) < 0; });
      word = (fresh.length ? fresh : pool)[Math.floor(r() * (fresh.length ? fresh : pool).length)];
      p.recent.push(word); if (p.recent.length > 8) p.recent.shift();
      p.moles[hole] = { word: word, right: p.topic.words.indexOf(word) >= 0, t: 0, life: UP_T[lv], hit: null };
    }
    function whack(p, hole) {
      p.hammer = { hole: hole, t: 0.18 };
      var m = p.moles[hole];
      if (!m || m.hit || m.t > m.life) { SJ.sfx('move'); p.daze = EMPTY_T; return; }  // an empty hole: the hammer is stuck for 0.5 s
      var x = HOLES[hole][0], y = HOLES[hole][1] - 140;
      if (m.right) {
        var quick = Math.max(0, Math.round(5 * (1 - m.t / (m.life * 0.6))));
        SJ.award(p, 10 + quick, { x: x, y: y, color: '#a3ff4f', perfect: quick >= 4, label: quick ? '⚡' : '', size: 40 });
        m.hit = 'ok'; m.hitT = 0; p.hits++;
      } else {
        SJ.oops(p, 6); SJ.penalty(p, x, y);
        m.hit = 'bad'; m.hitT = 0; m.realTopic = SJ.whackTopicOf(m.word);
        p.daze = DAZE;
      }
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.hammer) { p.hammer.t -= dt; if (p.hammer.t <= 0) p.hammer = null; }
        if (!p.topic || p.topicT >= TOPIC_T) pickTopic(p);
        p.topicT += dt;
        if (p.change > 0) { p.change = Math.max(0, p.change - dt); return; }
        p.moles.forEach(function (m, k) {
          if (!m) return;
          m.t += dt; if (m.hit) m.hitT += dt;
          var gone = m.hit ? m.hitT > (m.hit === 'bad' ? 1.1 : 0.45) : m.t > m.life + 0.2;
          if (gone) p.moles[k] = null;
        });
        p.spawnT -= dt;
        if (p.spawnT <= 0) { spawn(p); p.spawnT = SPAWN[st.level() - 1] * (0.8 + r() * 0.4); }
        if (p.daze > 0) { p.daze = Math.max(0, p.daze - dt); return; }
        if (inp.up) whack(p, 0); else if (inp.right) whack(p, 1); else if (inp.down) whack(p, 2); else if (inp.left) whack(p, 3);
      });
    };

    // ── drawing ──
    function mole(ctx, x, y, m, t, lang) {
      // how far up (0 … 1): pops up in 0.15 s, goes down in the last 0.2 s
      var up = m.hit === 'ok' ? Math.max(0, 1 - m.hitT / 0.45) : Math.min(1, m.t / 0.15, Math.max(0, (m.life + 0.2 - m.t) / 0.2));
      if (m.hit === 'bad') up = 1;
      var by = y - 70 * up;
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 110, y - 260, 220, 260); ctx.clip();               // the mole comes out of the hole
      ctx.fillStyle = '#8b5a3c'; ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, by + 20, 50, 58, 0, Math.PI, 2 * Math.PI); ctx.lineTo(x + 50, y + 40); ctx.lineTo(x - 50, y + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a47c'; ctx.beginPath(); ctx.ellipse(x, by + 2, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(x, by - 6, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (m.hit === 'ok') {                                       // dizzy: X eyes
        ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 3;
        [-18, 18].forEach(function (dx) { ctx.beginPath(); ctx.moveTo(x + dx - 6, by - 32); ctx.lineTo(x + dx + 6, by - 20); ctx.moveTo(x + dx + 6, by - 32); ctx.lineTo(x + dx - 6, by - 20); ctx.stroke(); });
      } else {
        [-18, 18].forEach(function (dx) {
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + dx, by - 26, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + dx + 2, by - 25, 4, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, by + 14, 5, 8); ctx.fillRect(x + 1, by + 14, 5, 8);   // teeth
      ctx.restore();
      // the word sign above the mole
      if (up > 0.35) {
        var sw = Math.round(240 * Math.min(K, 1.15)), sh = 62, sy = y - 150;
        var col = m.hit === 'ok' ? '#a3ff4f' : (m.hit === 'bad' ? '#ff5468' : '#ffffff');
        ctx.save(); ctx.globalAlpha = Math.min(1, (up - 0.35) / 0.3);
        ctx.shadowColor = col; ctx.shadowBlur = m.hit ? 22 : 8;
        ctx.fillStyle = m.hit === 'ok' ? 'rgba(30,70,20,0.96)' : (m.hit === 'bad' ? 'rgba(90,15,30,0.96)' : 'rgba(250,246,235,0.98)');
        SJ.UI.roundRect(ctx, x - sw / 2, sy - sh / 2, sw, sh, 14); ctx.fill(); ctx.restore();
        ctx.save(); ctx.globalAlpha = Math.min(1, (up - 0.35) / 0.3);
        ctx.strokeStyle = col; ctx.lineWidth = 3; SJ.UI.roundRect(ctx, x - sw / 2, sy - sh / 2, sw, sh, 14); ctx.stroke();
        SJ.fitText(ctx, m.word, x, sy + 1, sw - 20, 38, m.hit ? '#fff' : '#1b1b2a', 'center', '800');
        ctx.restore();
        if (m.hit === 'bad' && m.realTopic) {                     // wrong: where this word really belongs
          SJ.emoji(ctx, m.realTopic.e, x + sw / 2 + 4, sy - 34, 44);
          SJ.UI.glowText(ctx, '✗', x - sw / 2 - 4, sy - 34, 40, '#ff5468', 'center', '800', 10);
        }
        if (m.hit === 'ok') SJ.UI.glowText(ctx, '✓', x + sw / 2 + 4, sy - 34, 40, '#a3ff4f', 'center', '800', 10);
      }
    }
    function hammer(ctx, x, y, t) {                                // a quick swing at the hole
      var a = -0.9 + (1 - t / 0.18) * 1.4;
      ctx.save(); ctx.translate(x + 70, y - 120); ctx.rotate(a);
      ctx.fillStyle = '#c8955a'; ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 3;
      ctx.fillRect(-6, 0, 12, 90); ctx.strokeRect(-6, 0, 12, 90);
      ctx.fillStyle = '#ff7a59'; SJ.UI.roundRect(ctx, -34, -24, 68, 34, 8); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    st.draw = function (ctx, i) {
      var p = P[i], t = st.elapsed, tp = p.topic;
      SJ.UI.grid(ctx, 0, 80, VWS, SJ.VH - 80, t, 50);
      // grass
      ctx.fillStyle = 'rgba(70,140,70,0.12)'; ctx.fillRect(0, 230, VWS, SJ.VH - 230);
      // the topic in the middle (picture + English word; Chinese meaning under it)
      if (tp) {
        var pulse = p.change > 0 ? 1 + 0.25 * Math.sin((CHANGE_T - p.change) / CHANGE_T * Math.PI) : 1, R = 100 * pulse;
        ctx.save(); ctx.shadowColor = '#ffc94a'; ctx.shadowBlur = 30;
        ctx.fillStyle = 'rgba(14,22,46,0.97)'; ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.stroke();
        // time left for this topic: a ring that runs down
        ctx.strokeStyle = 'rgba(255,201,74,0.5)'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(CX, CY, R + 10, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.max(0, 1 - p.topicT / TOPIC_T)); ctx.stroke();
        SJ.emoji(ctx, tp.e, CX, CY - 28 * pulse, 64 * pulse);
        SJ.fitText(ctx, tp.en, CX, CY + 36 * pulse, 190 * pulse, 30 * pulse, '#ffc94a', 'center', '800');
        if (lang !== 'en') SJ.text(ctx, tp[lang], CX, CY + 68 * pulse, 20 * pulse, '#8391b8', 'center', '600');
      }
      // holes, arrows, moles
      HOLES.forEach(function (h, k) {
        ctx.fillStyle = '#05080f'; ctx.strokeStyle = 'rgba(160,120,80,0.8)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(h[0], h[1] + 30, 96, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        var m = p.moles[k];
        if (m && p.change <= 0) mole(ctx, h[0], h[1], m, t, lang);
        // the soil in front of the hole (hides the bottom of the mole)
        ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.ellipse(h[0], h[1] + 44, 104, 16, 0, 0, Math.PI); ctx.fill();
        SJ.text(ctx, ARROW[k], h[0] - 128, h[1] + 30, 28, p.hammer && p.hammer.hole === k ? '#ffc94a' : 'rgba(255,255,255,0.4)', 'center', '800');
      });
      if (p.hammer) hammer(ctx, HOLES[p.hammer.hole][0], HOLES[p.hammer.hole][1], p.hammer.t);
      if (p.daze > 0) SJ.UI.glowText(ctx, '💫', CX + 120, CY - 90, 44, '#fff', 'center', '800', 6);
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
