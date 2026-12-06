// 磁性金屬（中三）— Unit 13: not all metals are magnetic.
// Objects ride a conveyor belt. ←→ moves the crane, A drops the magnet straight down.
// A magnetic object sticks and is collected (+10). A non-magnetic one does not stick:
// no points lost, the crane freezes 1 s and the game says e.g. 「鋁罐不會被磁鐵吸引」.
(function (SJ) {
  var REST_Y = 190, BOTTOM_Y = 660, ITEM_Y = 730, BELT_Y = 790;
  var DROP_SPEED = 900, CRANE_SPEED = 420, SPACING = 200, GRAB = 60, FREEZE = 1.0;

  SJ.magnetAnswer = function (d, lang) {
    return (d.e ? d.e + ' ' : '') + d[lang] + SJ.t(lang, d.m ? 'isMagnetic' : 'notMagnetic');
  };

  SJ.makeMagnet = function (seed, n, lang, duration) {
    var seq = SJ.shuffleSeq(SJ.MAGNET_ITEMS, 300, seed);
    var P = [];
    for (var i = 0; i < n; i++) {
      var items = [];
      for (var k = 0; k < 4; k++) items.push({ d: seq[k], x: 260 + k * SPACING });   // belt starts with 4 objects
      P.push({ x: 400, headY: REST_Y, state: 'idle', carried: null, items: items, idx: 4,
               score: 0, collected: 0, freeze: 0, reveal: null, pop: new SJ.Popups() });
    }
    var st = { elapsed: 0, duration: duration || 45, players: P };
    st.done = function () { return false; };

    st.update = function (dt, inputs) {
      st.elapsed += dt;
      var belt = SJ.lerp(50, 80, st.elapsed / st.duration);       // slow start, gentle ramp
      P.forEach(function (p, i) {
        var inp = inputs[i];
        p.pop.update(dt);
        if (p.reveal) { p.reveal.t -= dt; if (p.reveal.t <= 0) p.reveal = null; }
        if (p.freeze > 0) p.freeze = Math.max(0, p.freeze - dt);
        // conveyor belt
        p.items.forEach(function (it) { it.x -= belt * dt; });
        p.items = p.items.filter(function (it) { return it.x > -80; });
        var lastX = p.items.length ? p.items[p.items.length - 1].x : 0;
        if (lastX < 880 - SPACING) p.items.push({ d: seq[p.idx++ % seq.length], x: 880 });
        // crane
        if (p.state === 'idle') {
          if (p.freeze <= 0) {
            p.x = Math.max(60, Math.min(740, p.x + inp.x * CRANE_SPEED * dt));
            if (inp.aPressed) p.state = 'down';
          }
        } else if (p.state === 'down') {
          p.headY += DROP_SPEED * dt;
          if (p.headY >= BOTTOM_Y) {
            p.headY = BOTTOM_Y;
            var best = null;
            p.items.forEach(function (it) { if (Math.abs(it.x - p.x) < GRAB && (!best || Math.abs(it.x - p.x) < Math.abs(best.x - p.x))) best = it; });
            if (best && best.d.m) {
              p.carried = best;
              p.items.splice(p.items.indexOf(best), 1);
            } else if (best) {                                     // metal or not, it does not stick
              p.freeze = FREEZE;
              p.reveal = { text: SJ.magnetAnswer(best.d, lang), t: FREEZE };
              p.pop.add('✗', p.x, BOTTOM_Y - 60, '#ff6b6b', 48);
            }
            p.state = 'up';
          }
        } else if (p.state === 'up') {
          p.headY -= DROP_SPEED * dt;
          if (p.headY <= REST_Y) {
            p.headY = REST_Y; p.state = 'idle';
            if (p.carried) {
              p.score += 10; p.collected++;
              p.pop.add('+10 ✓', p.x, REST_Y + 40, '#7CFC7C', 40);
              p.carried = null;
            }
          }
        }
      });
    };

    function drawMagnet(ctx, x, y) {
      ctx.lineWidth = 18; ctx.lineCap = 'butt';
      ctx.strokeStyle = '#e03131';
      ctx.beginPath(); ctx.arc(x, y, 30, Math.PI, 0, false); ctx.stroke();         // U shape (top half)
      ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x - 30, y + 30); ctx.stroke();
      ctx.strokeStyle = '#1971c2';
      ctx.beginPath(); ctx.moveTo(x + 30, y); ctx.lineTo(x + 30, y + 30); ctx.stroke();
      ctx.fillStyle = '#dee2e6'; ctx.fillRect(x - 39, y + 30, 18, 10); ctx.fillRect(x + 21, y + 30, 18, 10);
    }

    st.draw = function (ctx, i) {
      var p = P[i];
      ctx.fillStyle = '#e9ecef'; ctx.fillRect(0, 0, SJ.VW, SJ.VH);
      ctx.fillStyle = '#dee2e6'; ctx.fillRect(0, 80, SJ.VW, 40);
      ctx.font = '500 22px ' + SJ.FONT;
      SJ.text(ctx, SJ.t(lang, 'hintMagnet'), 400, 100, 22, '#c92a2a', 'center', '700');
      // rail + trolley + cable
      ctx.fillStyle = '#495057'; ctx.fillRect(20, 128, 760, 12);
      ctx.fillStyle = '#f59f00'; ctx.fillRect(p.x - 34, 120, 68, 30);
      ctx.strokeStyle = '#343a40'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(p.x, 150); ctx.lineTo(p.x, p.headY - 30); ctx.stroke();
      // collection bin
      ctx.fillStyle = '#2f9e44'; ctx.fillRect(640, 160, 140, 60);
      SJ.text(ctx, '🧲 × ' + p.collected, 710, 190, 28, '#fff');
      // belt
      ctx.fillStyle = '#343a40'; ctx.fillRect(0, BELT_Y - 12, SJ.VW, 34);
      ctx.fillStyle = '#868e96';
      var off = (st.elapsed * 60) % 40;
      for (var bx = -off; bx < SJ.VW; bx += 40) ctx.fillRect(bx, BELT_Y - 4, 20, 6);
      p.items.forEach(function (it) {
        SJ.drawItem(ctx, it.d, it.x, ITEM_Y - 10, 76, lang);
        SJ.fitText(ctx, it.d[lang], it.x, BELT_Y + 50, 185, 22, '#212529', 'center', '700');
      });
      // aim line, magnet and anything it carries
      if (p.state === 'idle') { ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.headY + 40); ctx.lineTo(p.x, BELT_Y - 20); ctx.stroke(); ctx.setLineDash([]); }
      if (p.freeze > 0) ctx.globalAlpha = 0.5 + 0.3 * Math.sin(st.elapsed * 25);
      drawMagnet(ctx, p.x, p.headY - 20);
      ctx.globalAlpha = 1;
      if (p.carried) SJ.drawItem(ctx, p.carried.d, p.x, p.headY + 60, 70, lang);
      if (p.reveal) {
        ctx.fillStyle = 'rgba(201,42,42,0.93)'; ctx.fillRect(50, 400, SJ.VW - 100, 100);
        SJ.fitText(ctx, p.reveal.text, 400, 450, SJ.VW - 140, 38, '#fff');
      }
      p.pop.draw(ctx);
    };
    st.score = function (i) { return P[i].score; };
    return st;
  };
})(SJ);
