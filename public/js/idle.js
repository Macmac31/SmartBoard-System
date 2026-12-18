// IDLE LOGOUT: signs the user out after a period with no mouse, keyboard, touch or scroll activity.
// A warning bar appears first so nobody loses their place without notice.
(function () {
  var LIMIT = 10 * 60 * 1000;   // total idle time before sign-out (10 minutes)
  var WARN  = 60 * 1000;        // show the warning this long before sign-out (1 minute)
  var last = Date.now(), bar = null;

  function bump() { if (!bar) last = Date.now(); }   // once the warning shows, only the button resets the timer
  ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'wheel'].forEach(function (ev) {
    window.addEventListener(ev, bump, { passive: true, capture: true });
  });
