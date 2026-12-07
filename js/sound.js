// Sound effects made with the Web Audio API (no sound files, works offline).
// Browsers only allow sound after the first click / key press / tap on the page:
// at the booth, click the screen once after opening the game.
// Use: SJ.sfx('ok', combo)  — names: move, select, count, go, ok, perfect, bad, tick, end, record, hint, switch
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  var ac = null, master = null;

  function unlock() {
    if (!AC) return;
    try {
      if (!ac) { ac = new AC(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  }
  ['keydown', 'pointerdown', 'touchend', 'click'].forEach(function (ev) { window.addEventListener(ev, unlock, true); });

  // one note: frequency (Hz), length (s), wave type, volume, start delay (s), optional slide to another frequency
  function tone(f, len, type, vol, delay, slideTo) {
    if (!ac || ac.state !== 'running') return;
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
    }
  }
  SJ.Sound = { unlock: unlock, lastError: null, ready: function () { return !!ac && ac.state === 'running'; } };
})();
