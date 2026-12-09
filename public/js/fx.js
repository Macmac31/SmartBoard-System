// Main menu motion: entrance after the intro, reveal on scroll, header shadow and scroll progress.
// Everything is skipped when the visitor asks their device for reduced motion.
(function () {
  window.__fx = 1;   // tells the safety timer in index.html that this file loaded
  var H = document.documentElement;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { H.classList.remove('fx'); return; }

  // 1) Start the entrance once the intro splash begins to fade (or straight away if it was skipped or already seen).
  function start() { H.classList.add('fxgo'); }
  var s = document.getElementById('sb-splash');
  if (!s || !document.body.contains(s) || s.classList.contains('hidden') || s.classList.contains('fade-out')) requestAnimationFrame(start);
  else {
    var mo = new MutationObserver(function () {
      if (!document.body.contains(s) || s.classList.contains('fade-out') || s.classList.contains('hidden')) { mo.disconnect(); start(); }
    });
    mo.observe(s, { attributes: true, attributeFilter: ['class'] });
    setTimeout(start, 6000);   // never leave the page hidden
  }

  // 2) Header gets a soft shadow after scrolling, and a thin progress line shows how far down the page you are.
  var hd = document.querySelector('header'), sp = document.createElement('div'), tick = false;
  sp.id = 'sp'; sp.setAttribute('aria-hidden', 'true'); document.body.appendChild(sp);
  function onScroll() {
    tick = false;
    var y = window.scrollY || 0, max = H.scrollHeight - innerHeight;
    if (hd) hd.classList.toggle('sc', y > 20);
    sp.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // 3) Sections, cards and footer columns fade up as they come into view (staggered along each row).
  var SEL = '.sh,.rc,.pc,.pt>div,.ml>div,footer .c>div,.cp', els = [].slice.call(document.querySelectorAll(SEL));
  els.forEach(function (e) {
    e.classList.add('rv');
    var sib = [].filter.call(e.parentNode.children, function (x) { return x.matches(SEL); });
    e.style.setProperty('--d', (sib.indexOf(e) % 4) * 0.1 + 's');
  });
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (e) { io.observe(e); });
})();
