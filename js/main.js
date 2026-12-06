// Game flow: menu (pick a stage) -> intro -> play -> results -> menu. One player.
(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0;
  var LANGS = ['zht', 'en', 'zhs'];          // button order; 繁體中文 (first) is the default
  var LANG_LABEL = { en: 'English', zhs: '简体中文', zht: '繁體中文' };
  var RESULTS_TIME = 15;                      // seconds before results return to the menu
  var COLS = 4;                               // stage cards per row in the menu

  var S = {
    screen: 'menu', focus: 0, langIdx: 0,     // focus: -1 = language button, 0..2 = stage cards
    stageIdx: 0, stage: null, timer: 0, score: 0,
    fact: null, newHigh: false, doneDelay: 0
  };
  var hit = { langs: [], cards: [] };         // clickable areas, filled while drawing the menu

  function lang() { return LANGS[S.langIdx]; }
  // {A} = the confirm button: "A" with a controller, "Enter" on keyboard only.
  function T(k) {
    var v = SJ.t(lang(), k);
    var showA = SJ.Input.padCount() > 0 || (SJ.Touch && SJ.Touch.active());
    return v.indexOf('{A}') < 0 ? v : v.split('{A}').join(showA ? 'A' : 'Enter');
  }

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function toggleFull() {
    if (!document.fullscreenElement) { if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); }
    else if (document.exitFullscreen) document.exitFullscreen();
  }
  window.addEventListener('keydown', function (e) { if (e.code === 'KeyF') toggleFull(); });
  canvas.addEventListener('dblclick', toggleFull);

  // Mouse / touch on the menu: click the language button or a stage card.
  canvas.addEventListener('click', function (e) {
    if (S.screen !== 'menu') return;
    var x = e.clientX, y = e.clientY;
    function inside(r) { return r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; }
    var picked = -1;
    hit.langs.forEach(function (r, k) { if (inside(r)) picked = k; });
    if (picked >= 0) { S.langIdx = picked; S.focus = -1; return; }
    hit.cards.forEach(function (r, k) { if (inside(r)) { S.focus = k; startStage(k); } });
  });

  // ── high score (per stage, per day, this computer) ──
  // k = stage key (e.g. 'stage1'), so scores stay with the right stage if the menu order changes
  function highKey(k) { var d = new Date(); return 'sj_high_' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '_' + k; }
  var memHigh = {};
  function getHigh(k) { try { return Number(localStorage.getItem(highKey(k))) || 0; } catch (e) { return memHigh[k] || 0; } }
  function setHigh(k, v) { memHigh[k] = v; try { localStorage.setItem(highKey(k), String(v)); } catch (e) {} }

  // ── flow ──
  function startStage(k) {
    var def = SJ.STAGES[k];
    S.stageIdx = k;
    S.stage = def.make((Date.now() & 0x7fffffff) || 1, 1, lang(), def.time);
    S.screen = 'intro'; S.timer = 3.5; S.doneDelay = 0;
  }
  function endStage() {
    var k = SJ.STAGES[S.stageIdx].key;
    S.score = S.stage.score(0);
    var facts = SJ.FACTS.filter(function (f) { return f.stage === k; });
    S.fact = facts[Math.floor(Math.random() * facts.length)] || null;
    S.newHigh = S.score > getHigh(k);
    if (S.newHigh) setHigh(k, S.score);
    S.screen = 'results'; S.timer = RESULTS_TIME;
  }
  function toMenu() { S.screen = 'menu'; S.focus = Math.max(0, S.stageIdx); }

  // Both controllers (and all keyboard keys) control the single player.
  function combined() {
    var a = SJ.Input.player(0), b = SJ.Input.player(1);
    return {
      x: Math.abs(a.x) >= Math.abs(b.x) ? a.x : b.x, y: Math.abs(a.y) >= Math.abs(b.y) ? a.y : b.y,
      aHeld: a.aHeld || b.aHeld, aPressed: a.aPressed || b.aPressed, startPressed: a.startPressed || b.startPressed,
      left: a.left || b.left, right: a.right || b.right, up: a.up || b.up, down: a.down || b.down
    };
  }

  function update(dt) {
    SJ.Input.poll();
    var p = combined();
    var back = SJ.Input.escPressed() || p.startPressed;
    if (back && S.screen !== 'menu') { toMenu(); return; }
    if (S.screen === 'menu') {
      if (S.focus === -1) {                                   // on the language buttons
        if (p.left) S.langIdx = Math.max(0, S.langIdx - 1);
        if (p.right) S.langIdx = Math.min(LANGS.length - 1, S.langIdx + 1);
        if (p.down || p.aPressed || back) S.focus = 0;
      } else {
        var n = SJ.STAGES.length, row = Math.floor(S.focus / COLS), lastRow = Math.floor((n - 1) / COLS);
        if (p.left && S.focus % COLS > 0) S.focus--;
        if (p.right && S.focus % COLS < COLS - 1 && S.focus + 1 < n) S.focus++;
        if (p.up) S.focus = row > 0 ? S.focus - COLS : -1;        // top row: up goes to the language buttons
        if (p.down && row < lastRow) S.focus = Math.min(n - 1, S.focus + COLS);
        if (p.aPressed) startStage(S.focus);
      }
    } else if (S.screen === 'intro') {
      S.timer -= dt;
      if (S.timer <= 0) { S.screen = 'play'; S.timer = SJ.STAGES[S.stageIdx].time; }
    } else if (S.screen === 'play') {
      S.timer -= dt;
      S.stage.update(dt, [p]);
      if (S.stage.done()) S.doneDelay += dt; else S.doneDelay = 0;
      if (S.timer <= 0 || S.doneDelay > 2) endStage();      // short pause to show "All done!"
    } else if (S.screen === 'results') {
      S.timer -= dt;
      if (S.timer <= 0) { toMenu(); S.langIdx = 0; }         // visitor walked away: back to 繁體中文
      else if (p.aPressed && S.timer < RESULTS_TIME - 1.5) toMenu();
    }
  }

  // ── drawing ──
  function bg(c1, c2) {
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function sz(base) { return Math.max(12, base * Math.min(W / 1600, H / 900)); }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawMenu() {
    bg('#1b1f5e', '#5b2a86');
    var t = performance.now() / 1000;
    ['🔬', '🧪', '💡', '🌱', '⚡', '🧲', '🦠', '🔭'].forEach(function (e, i) {
      var x = W * ((i * 0.137 + 0.06) % 1), y = H * (0.1 + 0.85 * ((i * 0.29) % 1)) + Math.sin(t + i) * 15;
      ctx.globalAlpha = 0.2; SJ.emoji(ctx, e, x, y, sz(70)); ctx.globalAlpha = 1;
    });
    SJ.text(ctx, T('title'), W / 2, H * 0.1, sz(84), '#ffd166');
    SJ.text(ctx, T('subtitle'), W / 2, H * 0.18, sz(34), '#fff', 'center', '500');

    // Stage cards
    // Stage cards: a grid of COLS columns (4 x 2 for 8 stages)
    var n = SJ.STAGES.length, cols = Math.min(COLS, n), cw = sz(350), ch = sz(250), gap = sz(28);
    var x0 = W / 2 - (cols * cw + (cols - 1) * gap) / 2, y0 = H * 0.25;
    hit.cards = [];
    SJ.STAGES.forEach(function (def, k) {
      var on = S.focus === k, lift = on ? sz(8) : 0;
      var x = x0 + (k % COLS) * (cw + gap), y = y0 + Math.floor(k / COLS) * (ch + gap) - lift;
      ctx.fillStyle = on ? '#ffd166' : '#3d2f7a';               // solid, so background icons don't show through
      roundRect(x, y, cw, ch, sz(28)); ctx.fill();
      if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); }
      var fg = on ? '#1b1f5e' : '#fff';
      SJ.emoji(ctx, def.icon, x + cw / 2, y + ch * 0.26, sz(80));
      var fs = sz(34);                                         // shrink long names (English) to fit the card
      ctx.font = '700 ' + fs + 'px ' + SJ.FONT;
      while (fs > 14 && ctx.measureText(T(def.key)).width > cw * 0.88) { fs--; ctx.font = '700 ' + fs + 'px ' + SJ.FONT; }
      SJ.text(ctx, T(def.key), x + cw / 2, y + ch * 0.56, fs, fg);
      SJ.text(ctx, '⏱ ' + def.time + 's', x + cw / 2, y + ch * 0.74, sz(24), fg, 'center', '500');
      SJ.text(ctx, '🏆 ' + T('best') + ': ' + getHigh(def.key), x + cw / 2, y + ch * 0.89, sz(22), on ? '#1b1f5e' : '#ffd166', 'center', '500');
      hit.cards.push([x, y, cw, ch]);
    });

    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
    if (S.focus >= 0) SJ.text(ctx, '▶ ' + T(SJ.STAGES[S.focus].key) + '   ' + T('pressPlay'), W / 2, H * 0.89, sz(36), '#fff');
    else SJ.text(ctx, '🌐 ' + T('langHelp'), W / 2, H * 0.89, sz(36), '#fff');
    ctx.globalAlpha = 1;

    drawLangBar();
    SJ.text(ctx, T('menuHelp') + '    🎮 ' + SJ.Input.padCount(), W / 2, H * 0.96, sz(22), 'rgba(255,255,255,0.55)', 'center', '500');
  }

  // Language buttons (top-right): 繁體中文 · English · 简体中文, all visible.
  // Controller: ↑ to reach them, ←→ switches the language at once, ↓ or A goes back to the stages.
  function drawLangBar() {
    var bw = sz(170), bh = sz(56), gap = sz(8), lf = S.focus === -1;
    var total = LANGS.length * bw + (LANGS.length - 1) * gap, x0 = W - total - sz(24), y = sz(24);
    if (lf) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; roundRect(x0 - 6, y - 6, total + 12, bh + 12, sz(18)); ctx.stroke(); }
    hit.langs = [];
    LANGS.forEach(function (l, k) {
      var x = x0 + k * (bw + gap), on = k === S.langIdx;
      ctx.fillStyle = on ? '#ffd166' : 'rgba(255,255,255,0.15)';
      roundRect(x, y, bw, bh, sz(14)); ctx.fill();
      SJ.text(ctx, LANG_LABEL[l], x + bw / 2, y + bh / 2, sz(26), on ? '#1b1f5e' : '#fff');
      hit.langs.push([x, y, bw, bh]);
    });
  }

  function drawIntro() {
    bg('#1b1f5e', '#5b2a86');
    var def = SJ.STAGES[S.stageIdx];
    SJ.emoji(ctx, def.icon, W / 2, H * 0.2, sz(120));
    SJ.fitText(ctx, T(def.key), W / 2, H * 0.38, W * 0.9, sz(80), '#ffd166');
    ctx.font = '500 ' + sz(40) + 'px ' + SJ.FONT;                // long text (English) wraps onto 2 lines
    var how = SJ.wrap(ctx, T(def.how), W * 0.9);
    how.forEach(function (ln, k) { SJ.text(ctx, ln, W / 2, H * 0.53 + k * sz(50), sz(40), '#fff', 'center', '500'); });
    if (def.hint) {
      ctx.font = '500 ' + sz(32) + 'px ' + SJ.FONT;
      SJ.wrap(ctx, T(def.hint), W * 0.9).forEach(function (ln, k) {
        SJ.text(ctx, ln, W / 2, H * 0.55 + how.length * sz(50) + k * sz(40), sz(32), '#ffd166', 'center', '500');
      });
    }
    var c = Math.ceil(S.timer - 0.5);
    SJ.text(ctx, c > 0 ? String(c) : T('go'), W / 2, H * 0.85, sz(90), '#7CFC7C');
  }

  function drawPlay() {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
    var s = Math.min(W / SJ.VW, H / SJ.VH);
    ctx.save();
    ctx.translate((W - SJ.VW * s) / 2, (H - SJ.VH * s) / 2);
    ctx.scale(s, s);
    ctx.beginPath(); ctx.rect(0, 0, SJ.VW, SJ.VH); ctx.clip();
    S.stage.draw(ctx, 0);
    ctx.fillStyle = '#14182e'; ctx.fillRect(0, 0, SJ.VW, 80);
    SJ.text(ctx, T('score') + ' ' + S.stage.score(0), 20, 40, 32, '#ffd166', 'left');
    var secs = Math.max(0, Math.ceil(S.timer));
    SJ.text(ctx, '⏱ ' + secs, SJ.VW - 20, 40, 34, secs <= 10 ? '#ff6b6b' : '#fff', 'right');
    ctx.restore();
  }

  function drawResults() {
    bg('#1b1f5e', '#5b2a86');
    var def = SJ.STAGES[S.stageIdx], L = lang();
    SJ.emoji(ctx, def.icon, W / 2, H * 0.12, sz(90));
    SJ.text(ctx, T(def.key), W / 2, H * 0.25, sz(60), '#ffd166');
    SJ.text(ctx, T('score') + '  ' + S.score, W / 2, H * 0.4, sz(96), '#fff');
    var st = SJ.stars(S.score, def.stars);
    SJ.text(ctx, '⭐'.repeat(st) + '☆'.repeat(3 - st), W / 2, H * 0.53, sz(70), '#ffd166');
    SJ.text(ctx, (S.newHigh ? '🎉 ' + T('newHigh') + '  ' : T('high') + ': ') + getHigh(def.key), W / 2, H * 0.64, sz(34), S.newHigh ? '#7CFC7C' : '#fff');
    if (S.fact) {
      ctx.font = '500 ' + sz(28) + 'px ' + SJ.FONT;
      var lines = SJ.wrap(ctx, '💡 ' + T('funFact') + '  ' + S.fact[L], W * 0.76);
      var lh = sz(36), boxH = lines.length * lh + sz(20);
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; roundRect(W * 0.1, H * 0.71, W * 0.8, boxH, sz(16)); ctx.fill();
      lines.forEach(function (ln, k) { SJ.text(ctx, ln, W / 2, H * 0.71 + sz(10) + lh * (k + 0.5), sz(28), '#fff', 'center', '500'); });
    }
    SJ.text(ctx, T('backMenu') + '   (' + T('backIn') + ' ' + Math.ceil(S.timer) + ')', W / 2, H * 0.9, sz(30), '#fff', 'center', '500');
    SJ.text(ctx, T('learnMore'), W / 2, H * 0.96, sz(24), 'rgba(255,255,255,0.7)', 'center', '500');
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      update(dt);
      if (S.screen === 'menu') drawMenu();
      else if (S.screen === 'intro') drawIntro();
      else if (S.screen === 'play') drawPlay();
      else drawResults();
    } catch (e) {
      console.error(e); toMenu(); // never freeze at the booth
    }
    requestAnimationFrame(frame);
  }
  window.SJ_STATE = S; // for testing
  requestAnimationFrame(frame);
})();
