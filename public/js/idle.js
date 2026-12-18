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
function hide() { if (bar) { bar.remove(); bar = null; } }

  function show(secs) {
    if (!bar) {
      bar = document.createElement('div');
      bar.setAttribute('role', 'alert');
      bar.className = 'nop';
      bar.style.cssText = 'position:fixed;left:50%;top:16px;translate:-50% 0;z-index:100;background:#274f45;color:#fff;' +
        'padding:12px 16px;border-radius:10px;font:600 13px "DM Sans",sans-serif;box-shadow:0 10px 30px #17251f55;' +
        'display:flex;align-items:center;gap:14px;max-width:92vw';
      bar.innerHTML = '<span></span><button type="button" style="padding:6px 12px;font-size:12px;background:#fff;color:#274f45;border:0;border-radius:7px;cursor:pointer;font-weight:700">Stay signed in</button>';
      bar.querySelector('button').onclick = function () { last = Date.now(); hide(); };
      document.body.appendChild(bar);
    }bar.firstChild.textContent = 'You will be signed out in ' + secs + 's because of inactivity.';
  }

  setInterval(function () {
    if (typeof U === 'undefined' || !U) { hide(); last = Date.now(); return; }   // nobody signed in
    var left = LIMIT - (Date.now() - last);
    if (left <= 0) {
      hide();
      logout();
      if (typeof toast === 'function') toast('Signed out due to inactivity');
    } else if (left <= WARN) {
      show(Math.ceil(left / 1000));
    } else {
      hide();
    }
  }, 1000);
})();