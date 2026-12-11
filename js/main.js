// Brain Rush 腦力衝刺 (was Science Journey 科學之旅). Game flow: menu (pick a subject tab, then a stage) -> intro
// (goal, controls, 3-2-1) -> play -> results -> menu. One player.
// Look: dark science-lab theme (js/ui.js). Sound: js/sound.js. No hint button (removed 8 Dec: the user wants a clean screen; a wrong move still shows the right answer).
(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0;
  var UI = SJ.UI, C = UI.C;
  var LANGS = ['zht', 'en', 'zhs'];          // button order; 繁體中文 (first) is the default
  var LANG_LABEL = { en: 'English', zhs: '简体中文', zht: '繁體中文' };
  // The results screen STAYS until A (or a click, SELECT, Esc) — user, 10 Dec: a helper must see the 🍬 before it goes
  // (it used to go back to the menu after 15 s). The first presses are ignored: the one that ended the game, and on a
  // 🍬 screen a bit longer, so a child still pressing A does not skip the prize before a helper has seen it.
  var RES_GUARD = 1, RES_GUARD_PRIZE = 2;
  var HELP_FREE = 20;                         // ❓ 玩法: seconds of free pause per round (then the clock runs again)
  var INTRO_TIME = 7;                         // goal + controls, then 3-2-1 (A skips to the countdown)

  var S = {
    screen: 'menu', focus: 0, langIdx: 0,     // focus: -1 = language buttons, -2 = subject tabs, 0.. = cards of the subject
    subj: 0, starHold: 0,                     // which subject tab (index in SJ.subjects()); ★ hold time
    stageIdx: 0, stage: null, timer: 0, score: 0, rank: 'C', place: 0, top: [],
    fact: null, newHigh: false, doneDelay: 0, lastBeep: 99,
    barIdx: 0,                                // on the top bar: 0-2 = languages, 3 = music on/off
    resIdx: 0,                                // results: 0 = play again, 1 = choose another mission
    banner: null, lastLevel: 1, lastFever: false, rush: false, musicT: 0
  };
  var hit = { langs: [], cards: [], music: null, res: [], tabs: [], star: null, help: null, exit: null };
  var STAR_HOLD = 2;                                   // seconds to hold A on the ★ (staff only: keyboard games)   // clickable areas, filled while drawing

  function lang() { return LANGS[S.langIdx]; }
  function T(k) { return SJ.btn(SJ.t(lang(), k)); }     // {A} / {Y} -> the right button names
  // the stages of the current subject tab, as indices into SJ.STAGES
  function subjList() { var subs = SJ.subjects(); return SJ.stagesOf(subs[Math.min(S.subj, subs.length - 1)] || 'sci'); }
  function hasTabs() { return SJ.subjects().length > 1; }
  function cols() { var n = subjList().length; return n <= 6 ? n : 4; }
  function sz(base) { return Math.max(11, base * Math.min(W / 1600, H / 900)); }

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
  window.addEventListener('keydown', function (e) {
    if (e.code === 'KeyF') toggleFull();
    if (e.code === 'KeyM') SJ.Music.toggle();               // teacher: music off / on
  });
  canvas.addEventListener('dblclick', toggleFull);

  // Mouse / touch on the menu: click a language button or a stage card.
  canvas.addEventListener('click', function (e) {
    var x = e.clientX, y = e.clientY;
    function inside(r) { return r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; }
    if (S.screen === 'results') {
      hit.res.forEach(function (r, k) { if (inside(r)) { S.resIdx = k; confirmResults(); } });
      return;
    }
    if (S.screen === 'play') {                                 // ❓ 玩法: tap ❓ to open, tap anywhere to close
      if (inside(hit.exit)) { SJ.sfx('move'); toMenu(); return; }  // ⌂ 退出 (user, 10 Dec)
      if (S.help || inside(hit.help)) { S.help = !S.help; SJ.sfx(S.help ? 'select' : 'move'); }
      return;
    }
    if (S.screen !== 'menu') return;
    if (inside(hit.music)) { S.focus = -1; S.barIdx = 3; SJ.Music.toggle(); SJ.sfx('move'); return; }
    if (hit.star && inside(hit.star)) { toggleSecret(); return; }
    var picked = -1;
    hit.langs.forEach(function (r, k) { if (inside(r)) picked = k; });
    if (picked >= 0) { S.langIdx = picked; S.barIdx = picked; S.focus = -1; SJ.sfx('move'); return; }
    var tab = -1;
    hit.tabs.forEach(function (r, k) { if (inside(r)) tab = k; });
    if (tab >= 0) { S.subj = tab; S.focus = -2; SJ.sfx('move'); return; }
    var list = subjList();
    hit.cards.forEach(function (r, k) { if (inside(r) && list[k] !== undefined) { S.focus = k; startStage(list[k]); } });
  });

  // ── today's top 5 (per stage, this computer, scores only — no names) ──
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  var memTop = {};
  function getTop(k) {
    try { var v = JSON.parse(localStorage.getItem('sj_top_' + dayKey() + '_' + k) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return memTop[k] || []; }
  }
  function setTop(k, list) { memTop[k] = list; try { localStorage.setItem('sj_top_' + dayKey() + '_' + k, JSON.stringify(list)); } catch (e) {} }

  // ── flow ──
  // How wide a stage's play area may be (virtual px, height is always 900): as wide as the screen, 800–1600.
  // Only stages that support it use it (st.vw); the others stay 800 wide with info panels at the sides.
  // iPad touch: the room between the D-pad and the A button, so the buttons never cover the game.
  function playVW() {
    var touch = !!(SJ.Touch && SJ.Touch.active()), aw = touch ? W - 278 - 176 : W;
    return Math.max(SJ.VW, Math.min(1600, Math.floor(aw / H * SJ.VH / 10) * 10));
  }
  // ── the maths teacher's web games: shown full screen in an iframe over the game (the page never closes) ──
  var ext = null;
  function openExt(k) {
    var def = SJ.STAGES[k];
    if (!ext) {
      ext = document.createElement('div');
      ext.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:20;background:#000;display:none';
      ext.innerHTML = '<iframe allow="fullscreen; autoplay; gamepad" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0"></iframe>' +
        '<button style="position:absolute;top:26px;left:50%;transform:translateX(-50%);z-index:2;padding:8px 18px;border-radius:12px;' +
        'border:2px solid rgba(255,255,255,0.7);background:rgba(6,10,23,0.72);color:#fff;font:700 18px system-ui,sans-serif;cursor:pointer"></button>';
      document.body.appendChild(ext);
      ext.querySelector('button').addEventListener('click', closeExt);
    }
    var fr = ext.querySelector('iframe');
    var bt = ext.querySelector('button');
    bt.textContent = T('extBack') + (def.pad ? '  ·  SELECT' : '');
    bt.style.top = def.pad ? '10px' : '26px'; bt.style.left = def.pad ? '10px' : '50%';
    bt.style.transform = def.pad ? 'none' : 'translateX(-50%)'; bt.style.fontSize = def.pad ? '14px' : '18px';
    bt.style.padding = def.pad ? '5px 12px' : '8px 18px'; bt.style.opacity = def.pad ? '0.8' : '1';
    fr.src = def.url;
    fr.onload = function () { try { fr.focus(); } catch (e) {} };            // keys go straight to the game
    ext.style.display = 'block';
    S.stageIdx = k; S.screen = 'ext';
    SJ.Music.play(null); SJ.sfx('select');
  }
  function closeExt() {
    if (!ext || S.screen !== 'ext') return;
    var fr = ext.querySelector('iframe');
    fr.src = 'about:blank';                                       // stops the game and its sound
    ext.style.display = 'none';
    toMenu();
    try { window.focus(); canvas.focus(); } catch (e) {}
  }
  function startStage(k) {
    var def = SJ.STAGES[k];
    if (def.url) { openExt(k); return; }
    S.stageIdx = k;
    SJ.stageVW = playVW();                            // stages that can be wide read this (see playVW)
    S.stage = def.make((Date.now() & 0x7fffffff) || 1, 1, lang(), def.time);
    S.screen = 'intro'; S.timer = INTRO_TIME; S.doneDelay = 0; S.lastBeep = 99;
    S.banner = null; S.lastLevel = 1; S.lastFever = false; S.rush = false; S.resIdx = 0; S.help = false; S.helpUsed = 0;
    SJ.FX.clear();
    SJ.sfx('select');
  }
  function endStage() {
    var def = SJ.STAGES[S.stageIdx], k = def.key;
    S.score = S.stage.score(0);
    S.rank = SJ.rank(S.score, def.rank);
    var res = SJ.addTop(getTop(k), S.score);
    S.place = S.score > 0 ? res.place : 0;
    if (S.place) setTop(k, res.list);
    S.top = getTop(k);
    S.newHigh = S.place === 1;
    var facts = SJ.FACTS.filter(function (f) { return f.stage === k; });
    S.fact = facts[Math.floor(Math.random() * facts.length)] || null;
    S.screen = 'results'; S.timer = 0; S.resIdx = 0; S.musicT = 2.2;                    // S.timer counts up here
    SJ.Music.play(null); SJ.Music.duck(false);
    SJ.sfx(S.newHigh ? 'record' : 'end');
  }
  // ★: show / hide the maths teacher's keyboard games (secret stages) without changing any stage numbers
  function hasSecret() { return SJ.STAGES.some(function (d) { return d.secret; }); }
  function toggleSecret() {
    SJ.showSecret = !SJ.showSecret;
    S.subj = Math.max(0, Math.min(S.subj, SJ.subjects().length - 1));
    if (S.focus >= 0) S.focus = Math.min(S.focus, subjList().length - 1);
    SJ.sfx(SJ.showSecret ? 'select' : 'move');
  }
  function toMenu() {                                           // back to the same subject tab and card
    S.screen = 'menu';
    var def = SJ.STAGES[S.stageIdx] || SJ.STAGES[0];
    S.subj = Math.max(0, SJ.subjects().indexOf(def.subject || 'sci'));
    S.focus = Math.max(0, subjList().indexOf(S.stageIdx));
    SJ.Music.duck(false);
  }
  function confirmResults() {
    if (S.timer < (SJ.prize(S.rank) ? RES_GUARD_PRIZE : RES_GUARD)) return;   // ignore the press that ended the game
    if (S.resIdx === 0) startStage(S.stageIdx); else { SJ.sfx('select'); toMenu(); }
  }
  function showBanner(text, color, size) { S.banner = { text: text, color: color, size: size || 64, t: 0 }; }

  // Both controllers (and all keyboard keys) control the single player.
  function combined() {
    var a = SJ.Input.player(0), b = SJ.Input.player(1);
    return {
      x: Math.abs(a.x) >= Math.abs(b.x) ? a.x : b.x, y: Math.abs(a.y) >= Math.abs(b.y) ? a.y : b.y,
      aHeld: a.aHeld || b.aHeld, aPressed: a.aPressed || b.aPressed, hintPressed: a.hintPressed || b.hintPressed,
      startPressed: a.startPressed || b.startPressed, selPressed: a.selPressed || b.selPressed, selHeld: a.selHeld || b.selHeld,
      left: a.left || b.left, right: a.right || b.right, up: a.up || b.up, down: a.down || b.down
    };
  }

  function update(dt) {
    SJ.Input.poll();
    var p = combined();
    if (p.aPressed || p.hintPressed || p.startPressed || p.left || p.right || p.up || p.down) SJ.Sound.unlock();   // try to start sound
    // Booth controller (NS21, 9 Dec): START = pause (opens ❓) in a game and OK everywhere else — before, START quit the
    // game and a student lost the round. SELECT = back to the menu: at once outside a game, after a 1 s HOLD in a game.
    // Esc (keyboard) and ⌂ (iPad) still go back at once.
    var esc = SJ.Input.escPressed();
    // a web game: SELECT / Esc / ✕ close it; START too, except in a controller game (腦力賽車: START = pause in the kart)
    if (S.screen === 'ext') { if (esc || p.selPressed || (p.startPressed && !SJ.STAGES[S.stageIdx].pad)) closeExt(); return; }
    if (p.startPressed) { if (S.screen === 'play') p.hintPressed = true; else p.aPressed = true; }
    // SELECT = back to the menu with ONE press, also during a game (user, 10 Dec: holding it 1 s did not work for them;
    // 「按一下select就退出」).
    var back = esc || p.selPressed;
    if (back && S.screen !== 'menu') { toMenu(); return; }
    if (S.screen === 'menu') {
      var before = S.focus + ':' + S.langIdx + ':' + S.subj, tabs = hasTabs();
      SJ.Music.play('menu');
      S.subj = Math.max(0, Math.min(S.subj, SJ.subjects().length - 1));
      if (S.focus === -1) {                                   // on the top bar: 3 languages, then music on/off
        if (p.left) S.barIdx = Math.max(0, S.barIdx - 1);
        if (p.right) S.barIdx = Math.min(LANGS.length, S.barIdx + 1);
        if (S.barIdx < LANGS.length) S.langIdx = S.barIdx;
        if (p.aPressed && S.barIdx === LANGS.length) SJ.Music.toggle();
        else if (p.down || p.aPressed || back) S.focus = tabs ? -2 : 0;
      } else if (S.focus === -3) {                            // on the ★ (bottom-right): HOLD A for 2 s shows / hides the teacher's games
        if (p.aHeld && S.starHold >= 0) { S.starHold += dt; if (S.starHold >= STAR_HOLD) { toggleSecret(); S.starHold = -1; } }
        else if (!p.aHeld) S.starHold = 0;                      // (a student who just presses A does nothing)
        if (p.up || p.left || back) { S.focus = Math.max(0, subjList().length - 1); S.starHold = 0; }
      } else if (S.focus === -2) {                            // on the subject tabs: ←→ switches the subject at once
        var ns = SJ.subjects().length;
        if (p.left && S.subj > 0) S.subj--;
        if (p.right && S.subj < ns - 1) S.subj++;
        if (p.up) { S.focus = -1; S.barIdx = S.langIdx; }
        else if (p.down || p.aPressed) S.focus = 0;
      } else {
        var list = subjList(), n = list.length, c = cols();
        S.focus = Math.min(S.focus, n - 1);
        var row = Math.floor(S.focus / c), lastRow = Math.floor((n - 1) / c);
        if (p.left && S.focus % c > 0) S.focus--;
        if (p.right && S.focus % c < c - 1 && S.focus + 1 < n) S.focus++;
        if (p.up) {                                           // top row: up goes to the tabs (or the top bar)
          if (row > 0) S.focus -= c; else if (tabs) S.focus = -2; else { S.focus = -1; S.barIdx = S.langIdx; }
        }
        if (p.down && row < lastRow) S.focus = Math.min(n - 1, S.focus + c);
        else if (p.down && hasSecret()) S.focus = -3;           // below the cards: the ★ (only while there is a secret stage)
        if (p.aPressed) { startStage(list[S.focus]); return; }
      }
      if (before !== S.focus + ':' + S.langIdx + ':' + S.subj || p.left || p.right) SJ.sfx('move');
    } else if (S.screen === 'intro') {
      if (p.aPressed && S.timer > 3) S.timer = 3;
      S.timer -= dt;
      var beat = Math.ceil(S.timer);
      if (S.timer <= 3 && beat !== S.lastBeep && beat > 0) { S.lastBeep = beat; SJ.sfx('count'); SJ.Music.play(null); }
      if (S.timer <= 0) { S.screen = 'play'; S.timer = SJ.STAGES[S.stageIdx].time; S.lastBeep = 99; SJ.sfx('go'); SJ.Music.play('play'); }
    } else if (S.screen === 'play') {
      // ❓ 玩法 (user, 9 Dec): Y on a controller, H on a keyboard (or tap ❓) opens 3 short steps; the game and
      // the clock wait. Y again or A closes it (that A is not passed to the game).
      if (p.hintPressed) { S.help = !S.help; SJ.sfx(S.help ? 'select' : 'move'); }
      else if (S.help && p.aPressed) { S.help = false; SJ.sfx('move'); return; }
      // Free pause: 20 s per round (enough to read 3 steps). After that the clock runs while the panel is open, so ❓
      // can't be used to think about a number card / equation for free, and a paused game left alone still ends.
      if (S.help) { S.helpUsed += dt; if (S.helpUsed > HELP_FREE) { S.timer -= dt; if (S.timer <= 0) endStage(); } return; }
      p.hintPressed = false;                                  // (合24's hint is its 💡 button on screen)
      S.timer -= dt;
      var secs = Math.ceil(S.timer);
      if (secs <= 5 && secs > 0 && secs !== S.lastBeep) { S.lastBeep = secs; SJ.sfx('tick'); }
      S.stage.update(dt, [p]);
      SJ.FX.update(dt);
      if (S.banner) { S.banner.t += dt; if (S.banner.t > 1.6) S.banner = null; }
      // banners: harder level, FEVER, last 10 seconds
      var def = SJ.STAGES[S.stageIdx], pl = stagePlayer();
      var lv = S.stage.level ? S.stage.level(0) : 1;
      if (lv > S.lastLevel) { S.lastLevel = lv; showBanner('LEVEL ' + lv, def.color || C.cyan); SJ.sfx('levelup'); }
      var fev = SJ.fever(pl);
      if (fev && !S.lastFever) { showBanner(T('fever'), C.mag, 70); SJ.FX.flash(C.mag); }
      S.lastFever = fev; SJ.Music.setFever(fev);
      if (S.timer <= 10 && !S.rush) { S.rush = true; showBanner(T('last10'), C.red, 56); SJ.sfx('rush'); }
      SJ.Music.setRush(S.rush);
      if (S.stage.done()) S.doneDelay += dt; else S.doneDelay = 0;
      if (S.timer <= 0 || S.doneDelay > 2) endStage();
    } else if (S.screen === 'results') {
      S.timer += dt;
      if (S.musicT > 0) { S.musicT -= dt; if (S.musicT <= 0) SJ.Music.play('menu'); }
      if (p.left && S.resIdx > 0) { S.resIdx = 0; SJ.sfx('move'); }
      if (p.right && S.resIdx < 1) { S.resIdx = 1; SJ.sfx('move'); }
      if (p.aPressed) confirmResults();
    }
  }

  // ── drawing helpers ──
  function rr(x, y, w, h, r) { UI.roundRect(ctx, x, y, w, h, r); }
  function wrapLines(str, size, maxW, weight) { ctx.font = (weight || '500') + ' ' + size + 'px ' + SJ.FONT; return SJ.wrap(ctx, str, maxW); }
  function now() { return performance.now() / 1000; }
  function stagePlayer() { return S.stage && S.stage.players ? S.stage.players[0] : {}; }

  function drawMenu() {
    var t = now();
    UI.grid(ctx, 0, 0, W, H, t, sz(64));
    if (lang() !== 'en') SJ.text(ctx, 'B R A I N   R U S H', W / 2, H * 0.055, sz(20), C.dim, 'center', '600');
    UI.glowText(ctx, T('title'), W / 2, H * 0.13, sz(84), C.cyan, 'center', '800');

    var tabs = hasTabs();
    if (tabs) drawTabs(); else hit.tabs = [];
    var list = subjList(), n = list.length, c = cols(), rows = Math.ceil(n / c), gap = sz(24);
    var cw = Math.min(sz(290), (W * 0.94 - (c - 1) * gap) / c), ch = rows > 1 ? sz(250) : (tabs ? sz(370) : sz(400));
    var x0 = W / 2 - (c * cw + (c - 1) * gap) / 2, y0 = tabs ? H * 0.325 : H * 0.25;
    hit.cards = [];
    list.forEach(function (gi, k) {
      var def = SJ.STAGES[gi];
      var on = S.focus === k, lift = on ? sz(10) : 0, col = def.color || C.cyan;
      var x = x0 + (k % c) * (cw + gap), y = y0 + Math.floor(k / c) * (ch + gap) - lift;
      ctx.save();
      if (on) { ctx.shadowColor = col; ctx.shadowBlur = 30; }
      ctx.fillStyle = on ? 'rgba(24,36,72,0.97)' : C.panel; rr(x, y, cw, ch, sz(20)); ctx.fill();
      ctx.strokeStyle = col; ctx.globalAlpha = on ? 1 : 0.45; ctx.lineWidth = on ? 4 : 2; ctx.stroke();
      ctx.restore();
      // clean cards (user, 8 Dec): icon, name, time, today's best. No description line (the tag texts stay in i18n.js, unused)
      UI.icon(ctx, def.key, x + cw / 2, y + ch * 0.28, Math.min(cw * 0.44, ch * 0.32), col);
      SJ.fitText(ctx, T(def.key), x + cw / 2, y + ch * 0.585, cw * 0.9, sz(30), C.text);
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x + cw * 0.1, y + ch * 0.71, cw * 0.8, 1);
      if (def.url) {                                             // the teacher's web game: what you need to play it
        SJ.fitText(ctx, T(def.input), x + cw / 2, y + ch * 0.84, cw * 0.9, sz(21), C.amber, 'center', '700');
      } else {
        SJ.text(ctx, def.time + 's', x + cw / 2, y + ch * 0.79, sz(22), C.dim, 'center', '600');
        var top = getTop(def.key);
        var best = top.length ? T('best') + ' ' + top[0] + '  ·  ' + SJ.rank(top[0], def.rank) : T('best') + ' —';
        SJ.fitText(ctx, best, x + cw / 2, y + ch * 0.89, cw * 0.9, sz(21), C.amber, 'center', '700');
      }
      hit.cards.push([x, y, cw, ch]);
    });

    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4);
    if (S.focus >= 0 && list[S.focus] !== undefined) SJ.fitText(ctx, '▶ ' + T(SJ.STAGES[list[S.focus]].key) + '    ' + T('pressPlay'), W / 2, H * 0.86, W * 0.9, sz(34), C.text);
    else if (S.focus !== -3) SJ.fitText(ctx, T(S.focus === -2 ? 'subjHelp' : 'langHelp'), W / 2, H * 0.86, W * 0.9, sz(34), C.text);
    ctx.globalAlpha = 1;
    SJ.text(ctx, T(tabs ? 'menuHelp' : 'menuHelp1') + '     🎮 ' + SJ.Input.padCount(), W / 2, H * 0.925, sz(20), C.dim, 'center', '500');
    if (!SJ.Sound.ready()) SJ.text(ctx, T('clickSound'), W / 2, H * 0.97, sz(18), 'rgba(255,201,74,0.8)', 'center', '500');
    // ★ bottom-right: shows / hides the maths teacher's keyboard games (dim when off, gold when on); gone when there are none
    hit.star = null;
    if (hasSecret()) {
    var sx = W - sz(56), sy = H - sz(52), sr = sz(26), sf = S.focus === -3;
    if (sf) { ctx.save(); ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.shadowColor = C.amber; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(sx, sy, sr + sz(10), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      if (S.starHold > 0) {                                     // holding A: a ring fills up over 2 s
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = sz(5);
        ctx.beginPath(); ctx.arc(sx, sy, sr + sz(16), -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, S.starHold / STAR_HOLD)); ctx.stroke();
      } }
    SJ.text(ctx, '★', sx, sy + sz(2), sr * 1.6, SJ.showSecret ? C.amber : (sf ? C.text : 'rgba(255,255,255,0.22)'), 'center', '800');
    hit.star = [sx - sr - sz(12), sy - sr - sz(12), (sr + sz(12)) * 2, (sr + sz(12)) * 2];
    }
    drawLangBar();
  }

  // Subject tabs under the title: 科學 · 數學 · 英文 (only subjects that have a stage ready).
  // Controller: ↑ from the cards, ←→ switches the subject at once, ↓ or A goes to the cards. Touch: tap a tab.
  var SUBJ_COLOR = { sci: '#3be8ff', math: '#ffc94a', eng: '#ff4fd8' };
  var SUBJ_KEY = { sci: 'subjSci', math: 'subjMath', eng: 'subjEng' };
  function drawTabs() {
    var subs = SJ.subjects(), tw = sz(230), th = sz(58), gap = sz(18), on = S.focus === -2;
    var x0 = W / 2 - (subs.length * tw + (subs.length - 1) * gap) / 2, y = H * 0.215;
    hit.tabs = [];
    subs.forEach(function (sj, k) {
      var x = x0 + k * (tw + gap), cur = k === S.subj, col = SUBJ_COLOR[sj];
      ctx.save();
      if (cur && on) { ctx.shadowColor = col; ctx.shadowBlur = 22; }
      ctx.fillStyle = cur ? 'rgba(24,36,72,0.97)' : 'rgba(255,255,255,0.04)'; rr(x, y, tw, th, sz(14)); ctx.fill();
      ctx.strokeStyle = col; ctx.globalAlpha = cur ? 1 : 0.4; ctx.lineWidth = cur ? (on ? 4 : 3) : 1.5; ctx.stroke();
      ctx.restore();
      UI.icon(ctx, 'subj_' + sj, x + sz(40), y + th / 2, sz(40), cur ? col : C.dim);
      SJ.fitText(ctx, T(SUBJ_KEY[sj]), x + tw / 2 + sz(18), y + th / 2, tw - sz(84), sz(28), cur ? col : C.dim);
      if (cur) { ctx.fillStyle = col; ctx.fillRect(x + tw * 0.2, y + th - sz(5), tw * 0.6, sz(3)); }
      hit.tabs.push([x, y, tw, th]);
    });
  }

  // Language buttons (top-right): 繁體中文 · English · 简体中文, all visible.
  // Controller: ↑ to reach them, ←→ switches the language at once, ↓ or A goes back to the stages.
  function drawLangBar() {
    var bw = sz(150), mw = sz(110), bh = sz(48), gap = sz(8), lf = S.focus === -1;
    var total = LANGS.length * bw + LANGS.length * gap + mw, x0 = W - total - sz(24), y = sz(20);
    if (lf) { ctx.save(); ctx.shadowColor = C.cyan; ctx.shadowBlur = 16; ctx.strokeStyle = C.cyan; ctx.lineWidth = 3; rr(x0 - 6, y - 6, total + 12, bh + 12, sz(16)); ctx.stroke(); ctx.restore(); }
    hit.langs = [];
    LANGS.forEach(function (l, k) {
      var x = x0 + k * (bw + gap), on = k === S.langIdx;
      ctx.fillStyle = on ? C.cyan : 'rgba(255,255,255,0.06)'; rr(x, y, bw, bh, sz(12)); ctx.fill();
      ctx.strokeStyle = on ? C.cyan : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
      SJ.text(ctx, LANG_LABEL[l], x + bw / 2, y + bh / 2, sz(22), on ? C.bg : C.text);
      hit.langs.push([x, y, bw, bh]);
    });
    // music on / off (controller: ↑ to the bar, → to the end, A)
    var mx = x0 + LANGS.length * (bw + gap), mon = SJ.Music.enabled(), cur = lf && S.barIdx === LANGS.length;
    ctx.fillStyle = mon ? 'rgba(163,255,79,0.18)' : 'rgba(255,255,255,0.06)'; rr(mx, y, mw, bh, sz(12)); ctx.fill();
    ctx.strokeStyle = cur ? C.lime : (mon ? 'rgba(163,255,79,0.7)' : 'rgba(255,255,255,0.25)'); ctx.lineWidth = cur ? 3 : 1.5; ctx.stroke();
    SJ.fitText(ctx, T(mon ? 'musicOn' : 'musicOff'), mx + mw / 2, y + bh / 2, mw - sz(10), sz(22), mon ? C.lime : C.dim);
    hit.music = [mx, y, mw, bh];
  }

  function drawIntro() {
    var def = SJ.STAGES[S.stageIdx], col = def.color || C.cyan, t = now();
    UI.grid(ctx, 0, 0, W, H, t, sz(64));
    UI.icon(ctx, def.key, W / 2, H * 0.14, sz(130), col);
    UI.glowText(ctx, T(def.key), W / 2, H * 0.29, sz(72), col, 'center', '800');
    var maxW = Math.min(W * 0.86, sz(1300)), y = H * 0.44;
    SJ.text(ctx, T('mission'), W / 2, y, sz(22), C.dim, 'center', '700'); y += sz(42);
    wrapLines(T(def.how), sz(36), maxW).forEach(function (ln) { SJ.text(ctx, ln, W / 2, y, sz(36), C.text, 'center', '500'); y += sz(48); });
    y += sz(14);
    if (def.keys) {
      SJ.text(ctx, T('controls'), W / 2, y, sz(22), C.dim, 'center', '700'); y += sz(40);
      SJ.fitText(ctx, T(def.keys), W / 2, y, maxW, sz(34), C.amber); y += sz(56);
    }
    if (S.timer > 3) {
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
      SJ.text(ctx, T('skip'), W / 2, H * 0.9, sz(28), C.text, 'center', '600');
      ctx.globalAlpha = 1;
    } else {
      var c = Math.ceil(S.timer), f = S.timer - Math.floor(S.timer);
      UI.glowText(ctx, c > 0 ? String(c) : T('go'), W / 2, H * 0.89, sz(80 + 40 * f), C.lime, 'center', '800');
    }
  }

  // ❓ 玩法: 3 numbered steps for this game over the whole play area (the game underneath is hidden while paused,
  // so pausing does not give time to study the cards / the question)
  function drawHelp(def, VW, t) {
    var col = def.color || C.cyan, hw = Math.min(VW - 60, 1100), hx = VW / 2 - hw / 2, top = 110, bot = SJ.VH - 30;
    ctx.fillStyle = '#060a17'; ctx.fillRect(0, 80, VW, SJ.VH - 80);
    ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.strokeStyle = col; ctx.lineWidth = 3;
    rr(hx, top, hw, bot - top, 24); ctx.stroke(); ctx.restore();
    UI.glowText(ctx, '❓ ' + T('help'), VW / 2, top + 62, 50, col, 'center', '800');
    SJ.fitText(ctx, T(def.key), VW / 2, top + 122, hw - 80, 30, C.dim);
    var steps = def.steps ? T(def.steps).split('\n') : [T(def.how), def.keys ? T(def.keys) : ''].filter(Boolean);
    var fs = 36, lh = 48, gap = 34, tx = hx + 130, tw = hw - 180;
    var wrapped = steps.map(function (st) { return wrapLines(st, fs, tw, '600'); });
    var total = wrapped.reduce(function (a, l) { return a + l.length * lh + gap; }, -gap) - lh;
    var y = Math.max(top + 210, (top + 160 + bot - 100) / 2 - total / 2);      // centred between the name and the footer
    wrapped.forEach(function (lines, k) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx + 70, y, 28, 0, Math.PI * 2); ctx.fill();
      SJ.text(ctx, String(k + 1), hx + 70, y + 1, 32, '#060a17', 'center', '800');
      lines.forEach(function (ln, j) { SJ.text(ctx, ln, tx, y + j * lh, fs, C.text, 'left', '600'); });
      y += lines.length * lh + 34;
    });
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
    SJ.fitText(ctx, T('helpGo'), VW / 2, bot - 50, hw - 60, 30, C.amber);
    ctx.globalAlpha = 1;
  }

  // The stage is drawn in its own VW x 900 area in the middle (VW = 800, or wider for stages with st.vw);
  // the bars at the sides become info panels when there is room for them.
  function drawPlay() {
    var def = SJ.STAGES[S.stageIdx], t = now(), VW = S.stage.vw || SJ.VW;
    SJ.curVW = VW;
    UI.grid(ctx, 0, 0, W, H, t, sz(64));
    var touch = !!(SJ.Touch && SJ.Touch.active());
    var s = Math.min(W / VW, H / SJ.VH), fw = VW * s, fx = (W - fw) / 2, fy = (H - SJ.VH * s) / 2;
    // iPad: fit the play area BETWEEN the D-pad (bottom-left, 270 px wide) and the A button (right, 168 px),
    // so the buttons never cover the game (before, the D-pad covered the left boxes and labels).
    var TL = 278, TR = 176;
    if (touch && W - TL - TR >= 420) {
      s = Math.min((W - TL - TR) / VW, H / SJ.VH); fw = VW * s;
      fx = TL + (W - TL - TR - fw) / 2; fy = (H - SJ.VH * s) / 2;
    }
    var p0 = stagePlayer(), score = S.stage.score(0), secs = Math.max(0, Math.ceil(S.timer));
    var fev = SJ.fever(p0), sh = SJ.FX.offset();
    ctx.save();
    ctx.translate(fx, fy); ctx.scale(s, s);
    ctx.beginPath(); ctx.rect(0, 0, VW, SJ.VH); ctx.clip();
    ctx.save(); ctx.translate(sh[0], sh[1]);
    S.stage.draw(ctx, 0);
    SJ.FX.draw(ctx);
    ctx.restore();
    if (fev) {                                                 // FEVER: pulsing magenta frame
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 10); ctx.strokeStyle = C.mag; ctx.lineWidth = 10;
      ctx.shadowColor = C.mag; ctx.shadowBlur = 30; ctx.strokeRect(5, 85, VW - 10, SJ.VH - 90); ctx.restore();
    }
    if (S.banner) {                                            // LEVEL / FEVER / last 10 s
      var bt = S.banner.t, sc = bt < 0.18 ? 0.5 + bt / 0.18 * 0.6 : (bt < 0.3 ? 1.1 - (bt - 0.18) / 0.12 * 0.1 : 1);
      ctx.globalAlpha = bt > 1.2 ? Math.max(0, 1 - (bt - 1.2) / 0.4) : 1;
      ctx.fillStyle = 'rgba(6,10,23,0.75)'; ctx.fillRect(0, 380, VW, 110);
      UI.glowText(ctx, S.banner.text, VW / 2, 435, S.banner.size * sc, S.banner.color, 'center', '800');
      ctx.globalAlpha = 1;
    }
    if (S.help) drawHelp(def, VW, t);
    // top bar inside the play area
    ctx.fillStyle = 'rgba(6,10,23,0.97)'; ctx.fillRect(0, 0, VW, 80);
    ctx.fillStyle = def.color || C.cyan; ctx.fillRect(0, 78, VW, 2);
    SJ.text(ctx, T('score') + ' ' + score, 20, 40, 32, C.cyan, 'left', '800');
    SJ.text(ctx, secs + 's', VW - 20, 40, 34, secs <= 10 ? C.red : C.text, 'right', '800');
    // ❓ 玩法 button, left of the time: shows its key (Y controller · H keyboard · tap on a touch screen)
    var padOn = SJ.Input.padCount && SJ.Input.padCount() > 0, hk = padOn ? 'Y' : (touch ? '' : 'H');
    var hbw = hk ? 92 : 60, hbx = VW - 120 - hbw, hby = 14, hbh = 52, hc = def.color || C.cyan;
    ctx.fillStyle = S.help ? hc : 'rgba(255,255,255,0.08)'; rr(hbx, hby, hbw, hbh, 14); ctx.fill();
    ctx.strokeStyle = hc; ctx.lineWidth = 3; rr(hbx, hby, hbw, hbh, 14); ctx.stroke();
    SJ.text(ctx, '❓' + (hk ? ' ' + hk : ''), hbx + hbw / 2, hby + hbh / 2 + 1, 28, S.help ? '#060a17' : C.text, 'center', '800');
    hit.help = [fx + (hbx - 10) * s, fy + (hby - 10) * s, (hbw + 20) * s, (hbh + 20) * s];
    // ⌂ 退出 (user, 10 Dec: 「進行遊戲的時候沒有退出的按鈕」): left of ❓. Controller: press SELECT (not HOME: the computer reacts to it too); keyboard: Esc;
    // mouse: click. On a touch screen the ⌂ of the touch buttons (top-left) does it, so it is not drawn twice.
    var ebx = hbx, cMax = VW;
    hit.exit = null;
    if (!touch) {
      var ek = VW >= 1100 ? (padOn ? 'SELECT' : 'Esc') : '', ebw = ek ? (padOn ? 150 : 110) : 60;
      ebx = hbx - 14 - ebw;
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; rr(ebx, hby, ebw, hbh, 14); ctx.fill();
      ctx.strokeStyle = C.dim; ctx.lineWidth = 3; rr(ebx, hby, ebw, hbh, 14); ctx.stroke();
      SJ.text(ctx, '⌂' + (ek ? ' ' + ek : ''), ebx + ebw / 2, hby + hbh / 2 + 1, ek ? 24 : 30, C.text, 'center', '800');
      hit.exit = [fx + (ebx - 6) * s, fy + (hby - 10) * s, (ebw + 12) * s, (hbh + 20) * s];
      cMax = 2 * (ebx - 16 - VW / 2);                            // the COMBO text in the middle must not reach the ⌂
    }
    var combo = p0.streak || 0;
    function midText(str, size, col) {
      ctx.font = '800 ' + size + 'px ' + SJ.FONT;
      var w = ctx.measureText(str).width;
      UI.glowText(ctx, str, VW / 2, 40, w > cMax ? Math.max(14, size * cMax / w) : size, col, 'center', '800', 12);
    }
    if (fev) midText('FEVER ×2  ·  COMBO ' + combo, 28, C.mag);
    else if (combo >= 2) midText('COMBO ×' + combo, 30, C.amber);
    else if (fx < 150) {                                       // no side panels (wide play area): today's best to beat
      var tb = getTop(def.key)[0];
      if (tb !== undefined) SJ.text(ctx, T('best') + ' ' + tb, VW / 2, 40, 24, C.amber, 'center', '700');
    }
    ctx.restore();
    ctx.save(); ctx.shadowColor = def.color || C.cyan; ctx.shadowBlur = 20; ctx.strokeStyle = def.color || C.cyan; ctx.globalAlpha = 0.6; ctx.lineWidth = 2;
    ctx.strokeRect(fx, fy, fw, SJ.VH * s); ctx.restore();

    var side = fx, sideR = W - fx - fw;                         // left / right panel widths (differ in touch mode)
    if (side < 150) return;                                     // narrow screen: no side panels
    var u = Math.min(side / 300, H / 900), pad = 16 * u, pw = side - 2 * pad, pwR = sideR - 2 * pad;
    // On a touch screen the ⌂ button (top-left), D-pad (bottom-left), 💡 and A (bottom-right) sit over the panels:
    // move the left panel into the space between them and leave out the controls text on the right.
    var Y = touch ? [0.13, 0.2, 0.27, 0.355, 0.415, 0.49, 0.56, 0.635] : [0.07, 0.17, 0.25, 0.36, 0.43, 0.53, 0.62, 0.71];
    // left panel: stage, score, combo, live rank
    var cx = side / 2;
    SJ.fitText(ctx, T(def.key), cx, H * Y[0], pw, 26 * u, def.color || C.cyan);
    SJ.text(ctx, T('score'), cx, H * Y[1], 22 * u, C.dim, 'center', '700');
    UI.glowText(ctx, String(score), cx, H * Y[2], 76 * u, C.cyan, 'center', '800');
    SJ.text(ctx, 'COMBO', cx, H * Y[3], 22 * u, C.dim, 'center', '700');
    if (fev) UI.glowText(ctx, '×' + combo + ' FEVER', cx, H * Y[4], 44 * u, C.mag, 'center', '800');
    else if (combo >= 2) UI.glowText(ctx, '×' + combo, cx, H * Y[4], 56 * u, C.amber, 'center', '800');
    else SJ.text(ctx, '×' + combo, cx, H * Y[4], 56 * u, 'rgba(255,255,255,0.25)', 'center', '800');
    var rank = SJ.rank(score, def.rank), rc = UI.RANK_COLOR[rank];
    SJ.text(ctx, T('rankL'), cx, H * Y[5], 22 * u, C.dim, 'center', '700');
    UI.glowText(ctx, rank, cx, H * Y[6], (touch ? 80 : 96) * u, rc, 'center', '800');
    var nextIdx = { C: 0, B: 1, A: 2 }[rank];
    // (touch: leave it out when the D-pad, 270 px from the bottom, would cover it — wide, short screens)
    if (nextIdx !== undefined && !(touch && H * Y[7] + 14 * u > H - 276)) {
      var need = def.rank[nextIdx] - score, nr = ['B', 'A', 'S'][nextIdx];
      SJ.fitText(ctx, T('nextRank').replace('{N}', need).replace('{R}', nr + (SJ.prize(nr) ? ' 🍬' : '')), cx, H * Y[7], pw, 20 * u, C.dim, 'center', '600');
    }
    // right panel: time, today's top 5 (with where you are now), controls
    var rx = W - sideR / 2;
    SJ.text(ctx, 'TIME', rx, H * 0.07, 22 * u, C.dim, 'center', '700');
    UI.glowText(ctx, secs + 's', rx, H * 0.14, 64 * u, secs <= 10 ? C.red : C.text, 'center', '800');
    SJ.text(ctx, T('todayTop'), rx, H * 0.27, 22 * u, C.dim, 'center', '700');
    var live = score > 0 ? SJ.addTop(getTop(def.key), score) : { list: getTop(def.key), place: 0 }, rowH = H * 0.052;
    for (var k = 0; k < 5; k++) {
      var y = H * 0.32 + k * rowH, you = live.place === k + 1 && score > 0;
      var val = live.list[k];
      if (you) { ctx.fillStyle = 'rgba(59,232,255,0.18)'; rr(rx - pwR / 2, y - rowH * 0.45, pwR, rowH * 0.9, 8 * u); ctx.fill(); }
      SJ.text(ctx, '#' + (k + 1), rx - pwR * 0.38, y, 22 * u, you ? C.cyan : C.dim, 'left', '700');
      SJ.text(ctx, val === undefined ? '—' : String(val) + (you ? '  ◀' : ''), rx + pwR * 0.38, y, 24 * u, you ? C.cyan : C.text, 'right', '700');
    }
    if (def.keys && !touch) {
      SJ.text(ctx, T('controls'), rx, H * 0.66, 22 * u, C.dim, 'center', '700');
      wrapLines(T(def.keys), 21 * u, pwR, '600').forEach(function (ln, k) { SJ.text(ctx, ln, rx, H * 0.71 + k * 28 * u, 21 * u, C.amber, 'center', '600'); });
    }
  }

  function drawResults() {
    var def = SJ.STAGES[S.stageIdx], L = lang(), t = now(), col = def.color || C.cyan;
    UI.grid(ctx, 0, 0, W, H, t, sz(64));
    UI.icon(ctx, def.key, W / 2, H * 0.065, sz(76), col);
    SJ.fitText(ctx, T(def.key), W / 2, H * 0.145, W * 0.9, sz(46), col);
    SJ.text(ctx, T('rankL'), W / 2, H * 0.21, sz(22), C.dim, 'center', '700');
    var pulse = 1 + 0.04 * Math.sin(t * 4);
    UI.glowText(ctx, S.rank, W / 2, H * 0.305, sz(160 * pulse), UI.RANK_COLOR[S.rank], 'center', '800');
    // 🍬 (user, 10 Dec): rank A or S wins a small prize at the booth — a candy on each side of the letter
    if (SJ.prize(S.rank)) [-1, 1].forEach(function (d) { SJ.emoji(ctx, '🍬', W / 2 + d * sz(150), H * 0.305, sz(84 * pulse)); });
    SJ.text(ctx, T('score') + '  ' + S.score, W / 2, H * 0.415, sz(52), C.text, 'center', '800');
    if (S.place) UI.glowText(ctx, T('place').replace('{N}', S.place) + (S.newHigh ? '  🏆 ' + T('newHigh') : ''), W / 2, H * 0.485, sz(32), C.lime, 'center', '800', 10);
    else SJ.text(ctx, T('notTop'), W / 2, H * 0.485, sz(28), C.dim, 'center', '600');
    // today's top 5 in a row
    var bw = sz(150), gap = sz(14), x0 = W / 2 - (5 * bw + 4 * gap) / 2, y = H * 0.535;
    for (var k = 0; k < 5; k++) {
      var me = S.place === k + 1, x = x0 + k * (bw + gap);
      ctx.fillStyle = me ? 'rgba(59,232,255,0.22)' : 'rgba(255,255,255,0.05)'; rr(x, y, bw, sz(54), sz(10)); ctx.fill();
      if (me) { ctx.strokeStyle = C.cyan; ctx.lineWidth = 2; ctx.stroke(); }
      SJ.text(ctx, '#' + (k + 1) + '  ' + (S.top[k] === undefined ? '—' : S.top[k]), x + bw / 2, y + sz(27), sz(24), me ? C.cyan : C.text, 'center', '700');
    }
    if (S.fact) {
      var lines = wrapLines('💡 ' + T('funFact') + '  ' + S.fact[L], sz(26), W * 0.74);
      var lh = sz(34), boxH = lines.length * lh + sz(20);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; rr(W * 0.12, H * 0.635, W * 0.76, boxH, sz(14)); ctx.fill();
      lines.forEach(function (ln, k) { SJ.text(ctx, ln, W / 2, H * 0.635 + sz(10) + lh * (k + 0.5), sz(26), C.text, 'center', '500'); });
    }
    // play again (default) / choose another mission — ←→ and A, or tap
    hit.res = [];
    var ow = sz(300), oh = sz(64), og = sz(30), ox = W / 2 - ow - og / 2, oy = H * 0.885;
    [T('replay'), T('otherStage')].forEach(function (label, k) {
      var x = ox + k * (ow + og), on = S.resIdx === k;
      ctx.save();
      if (on) { ctx.shadowColor = k ? C.cyan : C.lime; ctx.shadowBlur = 22; }
      ctx.fillStyle = on ? (k ? C.cyan : C.lime) : 'rgba(255,255,255,0.06)'; rr(x, oy - oh / 2, ow, oh, sz(16)); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = k ? C.cyan : C.lime; ctx.lineWidth = 2; rr(x, oy - oh / 2, ow, oh, sz(16)); ctx.stroke();
      SJ.fitText(ctx, (k ? '' : '↻ ') + label, x + ow / 2, oy, ow - sz(20), sz(30), on ? C.bg : C.text);
      hit.res.push([x, oy - oh / 2, ow, oh]);
    });
    SJ.text(ctx, T('resultsHelp'), W / 2, H * 0.955, sz(20), C.dim, 'center', '500');
  }

  // Slow computer? Glow effects (shadowBlur) are the most expensive part of drawing. If the game runs below
  // about 35 frames per second for 3 seconds, switch them off for the rest of the session.
  var slowT = 0, lowFx = /[?&]lowfx=1/.test(location.search);
  function lowEffects() {
    lowFx = true; ctx.shadowBlur = 0; SJ.FX.setLow(true);
    try { Object.defineProperty(ctx, 'shadowBlur', { get: function () { return 0; }, set: function () {} }); } catch (e) {}
  }
  if (lowFx) lowEffects();
  var last = performance.now();
  function frame(nowMs) {
    var raw = (nowMs - last) / 1000;
    var dt = Math.min(0.05, raw); last = nowMs;
    // count slow frames (gaps of 2 s or more are ignored, e.g. the tab was hidden)
    if (!lowFx && raw < 2) { slowT = raw > 1 / 35 ? slowT + raw : Math.max(0, slowT - raw); if (slowT > 3) lowEffects(); }
    try {
      update(dt);
      if (S.screen === 'ext') { /* the teacher's game is on top: nothing to draw */ }
      else if (S.screen === 'menu') drawMenu();
      else if (S.screen === 'intro') drawIntro();
      else if (S.screen === 'play') drawPlay();
      else drawResults();
    } catch (e) {
      console.error(e); toMenu(); // never freeze at the booth
    }
    requestAnimationFrame(frame);
  }
  window.SJ_STATE = S; // for testing
  S.lowFx = function () { return lowFx; };
  requestAnimationFrame(frame);
})();
