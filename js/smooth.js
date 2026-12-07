(() => {
  if (!window.Lenis) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  let lenis = null;
  const barH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 88;
  const on = () => {
    if (lenis || rm.matches) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true, anchors: { offset: -barH() }, allowNestedScroll: true, stopInertiaOnNavigate: true });
    window.__lenis = lenis;
  };
  const off = () => { if (lenis) { lenis.destroy(); lenis = null; window.__lenis = null; } };
  rm.addEventListener('change', () => (rm.matches ? off() : on()));
  on();
  const sync = () => { if (!lenis) return; document.querySelector('dialog[open]') ? lenis.stop() : lenis.start(); };
  document.querySelectorAll('dialog').forEach((d) => new MutationObserver(sync).observe(d, { attributes: true, attributeFilter: ['open'] }));
})();
