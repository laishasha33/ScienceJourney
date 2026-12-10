// Controller + keyboard input. Presses are edge-triggered (fire once per press).
var SJ = (typeof SJ !== 'undefined') ? SJ : {};

SJ.Input = (function () {
  var keys = {};
  var latched = {}; // keys pressed since last poll (catches very quick taps)
  var prev = [blank(), blank()];
  var cur = [blank(), blank()];
  var DEAD = 0.3, DIR = 0.6;

  function blank() {
    return { x: 0, y: 0, a: false, h: false, start: false, sel: false, l: false, r: false, u: false, d: false };
  }

  window.addEventListener('keydown', function (e) {
    keys[e.code] = true; latched[e.code] = true;
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { keys = {}; });

  // h = ❓ 玩法 (keyboard H; on a controller the Y button)
  var P1KEYS = { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], a: ['Space'], h: ['KeyH'] };
  var P2KEYS = { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], a: ['Enter', 'NumpadEnter'], h: ['KeyH'] };

  function anyKey(list) { for (var i = 0; i < list.length; i++) if (keys[list[i]] || latched[list[i]]) return true; return false; }

  function keyState(map) {
    var s = blank();
    s.l = anyKey(map.l); s.r = anyKey(map.r); s.u = anyKey(map.u); s.d = anyKey(map.d);
    s.a = anyKey(map.a); s.h = anyKey(map.h);
    s.x = (s.r ? 1 : 0) - (s.l ? 1 : 0);
    s.y = (s.d ? 1 : 0) - (s.u ? 1 : 0);
    return s;
  }

  function merge(a, b) {
    return {
      x: Math.abs(a.x) >= Math.abs(b.x) ? a.x : b.x,
      y: Math.abs(a.y) >= Math.abs(b.y) ? a.y : b.y,
      a: a.a || b.a, h: a.h || b.h, start: a.start || b.start, sel: a.sel || b.sel,
      l: a.l || b.l, r: a.r || b.r, u: a.u || b.u, d: a.d || b.d
    };
  }

  function padState(gp) {
    var s = blank();
    if (!gp) return s;
    var b = function (i) { return !!(gp.buttons[i] && gp.buttons[i].pressed); };
    var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (Math.abs(ax) < DEAD) ax = 0;
    if (Math.abs(ay) < DEAD) ay = 0;
    if (b(14)) ax = -1; if (b(15)) ax = 1; // D-pad
    if (b(12)) ay = -1; if (b(13)) ay = 1;
    // A controller in another mode (not "standard", e.g. a D-input / Android mode) often reports the D-pad as ONE
    // "hat" axis (axis 9): -1 = up, then clockwise in steps of 2/7; about 1.29 = not pressed.
    if (gp.mapping !== 'standard' && gp.axes.length > 9) {
      var hv = gp.axes[9];
      if (hv >= -1.05 && hv <= 1.05) {
        var k = Math.round((hv + 1) * 3.5) % 8, HX = [0, 1, 1, 1, 0, -1, -1, -1], HY = [-1, -1, 0, 1, 1, 1, 0, -1];
        if (HX[k]) ax = HX[k]; if (HY[k]) ay = HY[k];
      }
    }
    s.x = ax; s.y = ay;
    // The booth controller (NS21, Xbox layout, 9 Dec): A bottom (0), B right (1), X left (2), Y top (3).
    s.a = b(0) || b(1);          // A or B: either big button confirms
    s.h = b(3);                  // Y: ❓ 玩法 (X does nothing: a stray X must not pause the game)
    s.start = b(9);              // START: pause (❓) in a game, OK in the menus — no longer quits a game
    s.sel = b(8);                // SELECT: back to the menu, one press. NOT HOME (16): on the Mac it also opened the
                                 // computer's own home screen (user, 10 Dec) — Windows opens the Xbox Game Bar
    s.l = ax < -DIR; s.r = ax > DIR; s.u = ay < -DIR; s.d = ay > DIR;
    return s;
  }

  function connectedPads() {
    var list = navigator.getGamepads ? navigator.getGamepads() : [];
    var out = [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].connected) out.push(list[i]);
    return out;
  }

  function poll() {
    prev = cur;
    var pads = [];
    try { pads = connectedPads(); } catch (e) { pads = []; }
    var k1 = keyState(P1KEYS), k2 = keyState(P2KEYS);
    var p1 = merge(padState(pads[0]), k1);
    var p2 = merge(padState(pads[1]), k2);
    p1 = merge(p1, k2); // arrows + Enter also control the player
    cur = [p1, p2];
    latched = {};
  }

  function player(i) {
    var c = cur[i], p = prev[i];
    return {
      x: c.x, y: c.y, aHeld: c.a,
      aPressed: c.a && !p.a,
      hintPressed: c.h && !p.h,
      startPressed: c.start && !p.start,
      selPressed: c.sel && !p.sel, selHeld: c.sel,
      left: c.l && !p.l, right: c.r && !p.r, up: c.u && !p.u, down: c.d && !p.d
    };
  }

  function escPressed() {
    var v = !!keys.Escape; keys.Escape = false; return v;
  }

  return {
    poll: poll,
    player: player,
    escPressed: escPressed,
    // On-screen touch buttons (js/touch.js) press the same keys as a keyboard would.
    press: function (code, down) { keys[code] = down; if (down) latched[code] = true; },
    padCount: function () { try { return connectedPads().length; } catch (e) { return 0; } }
  };
})();
