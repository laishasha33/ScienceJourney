// Sound effects AND background music made with the Web Audio API (no sound files, works offline).
// Browsers only allow sound after the first click / key press / tap on the page:
// at the booth, click the screen once after opening the game.
// Effects: SJ.sfx('ok', combo) — names: move, select, count, go, ok, perfect, bad, tick, end, record, hint, switch,
//          fever, levelup, rush, drop
// Music:   SJ.Music.play('menu' | 'play' | null), .setFever(bool), .setRush(bool), .duck(bool), .toggle(), .enabled()
//          Teachers: press M (or the ♪ button on the menu) to switch the music off / on. The choice is remembered.
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  var ac = null, master = null, musicBus = null, musicGain = null, noiseBuf = null;

  function unlock() {
    if (!AC) return;
    try {
      if (!ac) {
        ac = new AC();
        master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
        // music has its own volume, below the effects, and a soft filter so the square waves are not harsh
        musicGain = ac.createGain(); musicGain.gain.value = musicOn ? MUSIC_VOL : 0;
        var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
        musicGain.connect(lp); lp.connect(master); musicBus = musicGain;
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  }
  ['keydown', 'pointerdown', 'touchend', 'click'].forEach(function (ev) { window.addEventListener(ev, unlock, true); });
  function running() { return !!ac && ac.state === 'running'; }

  // one note: frequency (Hz), length (s), wave type, volume, start delay (s), optional slide to another frequency
  function tone(f, len, type, vol, delay, slideTo) {
    if (!running()) return;
    var t0 = ac.currentTime + (delay || 0);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + len);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + len + 0.02);
  }

  SJ.sfx = function (name, n) {
    try { play(name, n); } catch (e) { SJ.Sound.lastError = e; /* sound must never stop the game */ }
  };
  function play(name, n) {
    switch (name) {
      case 'move': tone(620, 0.05, 'square', 0.05); break;
      case 'select': tone(660, 0.12, 'square', 0.08, 0, 1320); break;
      case 'count': tone(440, 0.16, 'square', 0.12); break;
      case 'go': tone(880, 0.4, 'square', 0.14); tone(1320, 0.4, 'sine', 0.08); break;
      case 'ok': {                                   // pitch climbs with the combo
        var f = 660 * Math.pow(2, Math.min(n || 0, 12) / 12);
        tone(f, 0.12, 'triangle', 0.22); tone(f * 2, 0.1, 'sine', 0.06, 0.05); break;
      }
      case 'perfect': [784, 988, 1319].forEach(function (f, i) { tone(f, 0.16, 'triangle', 0.2, i * 0.06); }); break;
      case 'bad': tone(180, 0.28, 'sawtooth', 0.09, 0, 90); break;
      case 'tick': tone(1200, 0.04, 'square', 0.05); break;
      case 'end': [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.2, i * 0.1); }); break;
      case 'record': [784, 1047, 1319, 1568, 2093].forEach(function (f, i) { tone(f, 0.18, 'square', 0.07, i * 0.07); }); break;
      case 'hint': tone(740, 0.12, 'sine', 0.16); tone(988, 0.2, 'sine', 0.16, 0.1); break;
      case 'switch': tone(300, 0.25, 'sawtooth', 0.07, 0, 900); break;
      case 'fever': [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.14, 'square', 0.08, i * 0.045); }); tone(200, 0.5, 'sawtooth', 0.05, 0, 1600); break;
      case 'levelup': [659, 880, 1175].forEach(function (f, i) { tone(f, 0.18, 'square', 0.08, i * 0.09); }); break;
      case 'rush': tone(880, 0.12, 'square', 0.08); tone(880, 0.12, 'square', 0.08, 0.18); break;
      case 'drop': tone(900, 0.16, 'square', 0.06, 0, 300); break;
    }
  }

  // ───────── Background music: a small step sequencer (16 steps per bar, 4 bars per loop) ─────────
  var MUSIC_VOL = 0.55, musicOn = true;
  try { musicOn = localStorage.getItem('sj_music') !== 'off'; } catch (e) {}
  function mf(m) { return 440 * Math.pow(2, (m - 69) / 12); }          // MIDI note number -> Hz

  function note(m, t, len, type, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(mf(m), t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + len + 0.02);
  }
  function noise(t, len, vol, freq, kind) {
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = kind || 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f); f.connect(g); g.connect(musicBus); s.start(t); s.stop(t + len + 0.02);
  }
  function kick(t, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.2);
  }

  // Chords as MIDI notes: [bass root, chord tones (low -> high)]
  var Am = [45, [57, 60, 64, 69]], F = [41, [53, 57, 60, 65]], C = [48, [55, 60, 64, 67]], G = [43, [55, 59, 62, 67]];
  var Dm = [38, [50, 53, 57, 62]], E = [40, [52, 56, 59, 64]];
  var TRACKS = {
    // calm, friendly loop for the menu (C – G – Am – F)
    menu: { bpm: 100, chords: [C, G, Am, F], step: function (k, ch, t, d) {
      if (k % 8 === 0) note(ch[0], t, d * 7, 'triangle', 0.16);
      if (k % 2 === 0) note(ch[1][[0, 1, 2, 3, 2, 1, 2, 3][k / 2]] + 12, t, d * 1.6, 'triangle', 0.07);
      if (k === 4 || k === 12) noise(t, 0.05, 0.035, 7000);
      if (k === 0 || k === 10) note(ch[1][3] + 12, t, d * 4, 'sine', 0.05);
    } },
    // driving loop for play (Am – F – C – G), faster in the last 10 s, extra lead in FEVER
    play: { bpm: 126, chords: [Am, F, C, G, Am, F, Dm, E], step: function (k, ch, t, d, bar) {
      if (k % 4 === 0) kick(t, 0.3);
      if (k === 4 || k === 12) { noise(t, 0.12, 0.08, 1800, 'bandpass'); }
      if (k % 2 === 0) noise(t, 0.035, k % 4 === 2 ? 0.045 : 0.025, 8000);
      if (k % 2 === 0) note(ch[0] + (k % 8 === 6 ? 12 : 0), t, d * 1.7, 'triangle', 0.2);
      note(ch[1][[0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 3, 2, 1, 2][k]] + 12, t, d * 0.9, 'square', 0.022);
      if (fever && k % 2 === 0) {
        var LEAD = [3, -1, 2, 3, -1, 2, 1, 0];
        var i = LEAD[(k / 2 + bar * 3) % 8];
        if (i >= 0) note(ch[1][i] + 24, t, d * 1.8, 'square', 0.035);
      }
    } }
  };

  var cur = null, stepN = 0, nextT = 0, fever = false, rush = false, ducked = false;
  function scheduler() {
    if (!cur || !musicOn || !running() || !musicBus) return;
    try {
      var tr = TRACKS[cur], bpm = tr.bpm * (rush ? 1.16 : 1), d = 60 / bpm / 4;
      if (nextT < ac.currentTime - 0.05) nextT = ac.currentTime + 0.03;   // fell behind (hidden tab): no burst of notes
      while (nextT < ac.currentTime + 0.12) {
        var bars = tr.chords.length, bar = Math.floor(stepN / 16) % bars;
        tr.step(stepN % 16, tr.chords[bar], nextT, d, bar);
        stepN++; nextT += d;
      }
    } catch (e) { SJ.Sound.lastError = e; }
  }
  setInterval(scheduler, 25);

  function setVol() {
    if (!musicGain) return;
    var v = musicOn ? MUSIC_VOL * (ducked ? 0.35 : 1) : 0;
    try { musicGain.gain.setTargetAtTime(v, ac.currentTime, 0.08); } catch (e) { musicGain.gain.value = v; }
  }

  SJ.Music = {
    play: function (name) {
      name = name && TRACKS[name] ? name : null;
      if (name === cur) return;
      cur = name; stepN = 0; nextT = ac ? ac.currentTime + 0.05 : 0;
      fever = false; rush = false;                    // e.g. Esc in the last 10 s: the menu music is normal speed
    },
    setFever: function (v) { fever = !!v; },
    setRush: function (v) { rush = !!v; },
    duck: function (v) { if (ducked !== !!v) { ducked = !!v; setVol(); } },
    toggle: function () {
      musicOn = !musicOn;
      try { localStorage.setItem('sj_music', musicOn ? 'on' : 'off'); } catch (e) {}
      setVol(); nextT = ac ? ac.currentTime + 0.05 : 0;
      return musicOn;
    },
    enabled: function () { return musicOn; },
    current: function () { return cur; }
  };
  SJ.Sound = { unlock: unlock, lastError: null, ready: running };
})();
