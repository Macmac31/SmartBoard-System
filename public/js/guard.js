/* guard.js - blocks right-click and asks before the tab is closed (Ctrl+W)
   Note: browsers reserve Ctrl+W/Ctrl+T/Ctrl+N, so a page can't truly cancel them.
   The beforeunload prompt is the only reliable way to stop an accidental close. */
(function () {
  // 1) Disable right-click (still allowed inside text fields so paste works)
  document.addEventListener('contextmenu', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('input, textarea, [contenteditable="true"]')) return;
    e.preventDefault();
  });

  // 2) Try to swallow Ctrl+W / Cmd+W (works in installed PWA / some fullscreen cases)
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'w' || e.key === 'W') || (e.key === 'd' || e.key === 'D')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'u' || e.key === 'U')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
  // 3) Ask for confirmation before closing/leaving the tab
  window.addEventListener('beforeunload', function (e) {
    e.preventDefault();
    e.returnValue = '';
    return '';
  });
})();