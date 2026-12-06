// 導電體與絕緣體（中二）— Unit 8: Simple circuits.
// One object at a time drops towards a circuit with a gap. Push ← if it is a CONDUCTOR, → if an INSULATOR.
// The object is then placed in the gap: the bulb lights up only for a conductor (the "teaching moment").
// Wrong or no choice: no points lost; the game pauses 1 s and shows the right answer.
(function (SJ) {
  var REVEAL = 1.0;                 // seconds the right answer is shown
  var GAP = { x: 400, y: 640 };     // where the object sits to close the circuit
  var BULB = { x: 400, y: 250 };

  SJ.circuitAnswer = function (d, lang) {
    return (d.e ? d.e + ' ' : '') + d[lang] + SJ.t(lang, d.c ? 'isConductor' : 'isInsulator');
  };

  SJ.makeCircuit = function (seed, n, lang, duration) {
    var seq = SJ.shuffleSeq(SJ.CIRCUIT_ITEMS, SJ.CIRCUIT_ITEMS.length, seed);   // each item once
    var P = [];
    for (var i = 0; i < n; i++) {
      P.push({ idx: 0, cur: null, streak: 0, score: 0, pop: new SJ.Popups(), gap: 0.3,
               lit: 0, inGap: null, reveal: null, done: false, bonus: 0 });
    }
    var st = { elapsed: 0, duration: duration || 45, players: P };

    function next(p) { p.cur = { d: seq[p.idx++], x: 400, y: 360, state: 'fall', t: 0 }; }   // below the bulb
    function showAnswer(p, d) {
      p.streak = 0;
      p.reveal = { text: SJ.circuitAnswer(d, lang), c: d.c, t: REVEAL };
      p.cur = null; p.gap = REVEAL;
    }

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      var speed = SJ.lerp(45, 90, st.elapsed / st.duration);    // slow start, gentle ramp (short drop)
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        p.lit = Math.max(0, p.lit - dt);
        if (p.inGap) { p.inGap.t -= dt; if (p.inGap.t <= 0) p.inGap = null; }
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (!p.cur) {
          if (p.idx >= seq.length) {                              // every object used: finished early
            if (!p.done) { p.done = true; p.bonus = 2 * Math.max(0, Math.ceil(st.duration - st.elapsed)); p.score += p.bonus; }
            return;
          }
          p.gap -= dt; if (p.gap <= 0) next(p);
          return;
        }
        var c = p.cur;
        if (c.state === 'fall') {
          c.y += speed * dt;
          var side = inp.left ? 0 : inp.right ? 1 : -1;
          if (side >= 0) { c.state = 'fly'; c.side = side; c.sx = c.x; c.sy = c.y; c.t = 0; }
          else if (c.y > 540) showAnswer(p, c.d);                // no choice made
        } else {
          c.t += dt / 0.25;
          c.x = SJ.lerp(c.sx, GAP.x, c.t); c.y = SJ.lerp(c.sy, GAP.y, c.t);
          if (c.t >= 1) {
            p.inGap = { d: c.d, t: 0.9 };                          // test it in the circuit
            p.lit = c.d.c ? 0.9 : 0;                               // bulb shows THIS object's result
            var correct = (c.side === 0) === c.d.c;
            if (correct) {
              p.streak++;
              var pts = 10 + SJ.comboBonus(p.streak);
              p.score += pts;
              p.pop.add('+' + pts + ' ✓', 400, 520, '#7CFC7C', 40);
              p.cur = null; p.gap = 0.5;
            } else {
              p.pop.add('✗', 400, 520, '#ff6b6b', 48);
              showAnswer(p, c.d);
            }
          }
        }
      });
    };

    function drawBulb(ctx, on) {
      if (on) {
        var g = ctx.createRadialGradient(BULB.x, BULB.y, 10, BULB.x, BULB.y, 130);
        g.addColorStop(0, 'rgba(255,230,120,0.9)'); g.addColorStop(1, 'rgba(255,230,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(BULB.x, BULB.y, 130, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = on ? '#ffe066' : '#e9ecef'; ctx.strokeStyle = '#1d1d1d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(BULB.x, BULB.y, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#adb5bd'; ctx.fillRect(BULB.x - 22, BULB.y + 38, 44, 26); ctx.strokeRect(BULB.x - 22, BULB.y + 38, 44, 26);
      ctx.strokeStyle = on ? '#f08c00' : '#868e96'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(BULB.x - 14, BULB.y + 10); ctx.lineTo(BULB.x - 6, BULB.y - 12); ctx.lineTo(BULB.x + 2, BULB.y + 10); ctx.lineTo(BULB.x + 10, BULB.y - 12); ctx.stroke();
    }

    st.draw = function (ctx, i) {
      var p = P[i];
      ctx.fillStyle = '#1f2a44'; ctx.fillRect(0, 0, SJ.VW, SJ.VH);
      ctx.font = '500 22px ' + SJ.FONT;
      SJ.wrap(ctx, SJ.t(lang, 'hintCircuit'), 740).forEach(function (ln, k) { SJ.text(ctx, ln, 400, 110 + k * 28, 22, '#ffd166', 'center', '500'); });
      // Circuit: wires around a rectangle, battery on the left, bulb on top, gap at the bottom
      var on = p.lit > 0;
      ctx.strokeStyle = on ? '#ffd43b' : '#ced4da'; ctx.lineWidth = 8; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(GAP.x - 60, GAP.y); ctx.lineTo(120, GAP.y); ctx.lineTo(120, BULB.y + 50); ctx.lineTo(BULB.x - 22, BULB.y + 50);
      ctx.moveTo(BULB.x + 22, BULB.y + 50); ctx.lineTo(680, BULB.y + 50); ctx.lineTo(680, GAP.y); ctx.lineTo(GAP.x + 60, GAP.y);
      ctx.stroke();
      // battery
      ctx.fillStyle = '#343a40'; ctx.fillRect(92, 400, 56, 90); ctx.fillStyle = '#e03131'; ctx.fillRect(92, 400, 56, 28);
      ctx.fillStyle = '#adb5bd'; ctx.fillRect(110, 390, 20, 10);
      SJ.text(ctx, '+', 120, 414, 22, '#fff'); SJ.text(ctx, '−', 120, 470, 26, '#fff');
      drawBulb(ctx, on);
      // crocodile clips at the gap
      ctx.fillStyle = '#e03131'; ctx.fillRect(GAP.x - 78, GAP.y - 10, 26, 20);
      ctx.fillStyle = '#1c1c1c'; ctx.fillRect(GAP.x + 52, GAP.y - 10, 26, 20);
      // choice labels
      ctx.fillStyle = '#2b8a3e'; ctx.fillRect(30, 730, 300, 70);
      SJ.text(ctx, '◀ ' + SJ.t(lang, 'conductor') + ' 💡', 180, 765, 32, '#fff');
      ctx.fillStyle = '#5f3dc4'; ctx.fillRect(470, 730, 300, 70);
      SJ.text(ctx, SJ.t(lang, 'insulator') + ' ▶', 620, 765, 32, '#fff');
      // object being tested in the gap, or the falling object
      if (p.inGap) SJ.drawItem(ctx, p.inGap.d, GAP.x, GAP.y - 20, 80, lang);
      if (p.cur) {
        SJ.drawItem(ctx, p.cur.d, p.cur.x, p.cur.y, 90, lang);
        if (p.cur.state === 'fall') SJ.fitText(ctx, p.cur.d[lang], p.cur.x, p.cur.y + 70, 520, 30, '#fff');
      }
      if (p.streak >= 3) SJ.text(ctx, SJ.t(lang, 'combo') + ' x' + p.streak, 400, 190, 30, '#ffd166');
      if (p.reveal) {
        ctx.fillStyle = p.reveal.c ? 'rgba(43,138,62,0.95)' : 'rgba(95,61,196,0.95)';
        ctx.fillRect(60, 420, SJ.VW - 120, 100);
        SJ.fitText(ctx, p.reveal.text, 400, 470, SJ.VW - 160, 40, '#fff');
      }
      if (p.done) {
        SJ.text(ctx, '🎉 ' + SJ.t(lang, 'allDone'), 400, 430, 52, '#7CFC7C');
        SJ.text(ctx, SJ.t(lang, 'timeBonus') + ' +' + p.bonus, 400, 500, 40, '#ffd166');
      }
      p.pop.draw(ctx);
    };
    st.done = function () { return P.every(function (p) { return p.done; }); };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
