// On-screen touch buttons for iPads / tablets.
// They appear automatically on a touch screen WITHOUT a game controller, and hide as soon as a controller
// is connected, so the controller version is unchanged. Add ?touch=1 to the address to force them on.
// Each button presses the same key a keyboard would: ◀▶▲▼ = arrow keys, A = Enter, 💡 = H (hint), ⌂ = Esc (menu).
var SJ = (typeof SJ !== 'undefined') ? SJ : {};
SJ.Touch = (function () {
  var forced = /[?&]touch=1/.test(location.search);
  var touchScreen = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  var root = document.createElement('div');
  root.id = 'touch';
  root.innerHTML =
    '<div class="tpad">' +
      '<button data-key="ArrowUp" class="t-up">▲</button>' +
      '<button data-key="ArrowLeft" class="t-left">◀</button>' +
      '<button data-key="ArrowRight" class="t-right">▶</button>' +
      '<button data-key="ArrowDown" class="t-down">▼</button>' +
    '</div>' +
    '<button data-key="Enter" class="t-a">A</button>' +
    '<button data-key="KeyH" class="t-hint">💡</button>' +
    '<button data-key="Escape" class="t-home">⌂</button>';
  document.body.appendChild(root);

  // Hold-to-press: pointerdown = key down, pointerup/cancel/leave = key up. Multi-touch works
  // (e.g. hold A for the rocket engine while pressing ◀).
  Array.prototype.forEach.call(root.querySelectorAll('button'), function (b) {
    var code = b.getAttribute('data-key');
    function down(e) { e.preventDefault(); b.classList.add('on'); SJ.Input.press(code, true); if (b.setPointerCapture && e.pointerId !== undefined) { try { b.setPointerCapture(e.pointerId); } catch (x) {} } }
    function up(e) { e.preventDefault(); b.classList.remove('on'); SJ.Input.press(code, false); }
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  function active() { return forced || (touchScreen && SJ.Input.padCount() === 0); }

  // Show or hide every half second; the D-pad and A only appear during the intro and the game
  // (in the menu students tap a card, on the results screen they tap 再玩一次 / 其他任務 directly).
  function refresh() {
    var on = active(), screen = window.SJ_STATE ? window.SJ_STATE.screen : 'menu';
    root.style.display = on ? 'block' : 'none';
    root.className = screen === 'menu' || screen === 'results' ? 'in-menu' : '';
  }
  setInterval(refresh, 500);
  refresh();
  return { active: active };
})();
