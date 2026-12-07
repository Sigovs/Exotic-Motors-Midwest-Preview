(() => {
  const root = document.documentElement;
  const st = document.querySelector('.fx-big .st');
  if (!st || !root.classList.contains('js-motion')) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  if (rm.matches) return;
  const chars = [...st.querySelectorAll('.st-c')];
  const io = 'ease-in-out';
  let played = false;
  const all = () => chars.flatMap((c) => [...c.children]);
  const reset = () => {
    all().forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    chars.forEach((c) => { c.querySelector('.st-m').style.opacity = '0'; });
    played = false;
  };
  const play = () => {
    if (played) return;
    played = true;
    st.dispatchEvent(new CustomEvent('st-play', { bubbles: true }));
    setTimeout(() => { if (played) st.dispatchEvent(new CustomEvent('st-done', { bubbles: true })); }, (chars.length - 1) * 40 + 300 + 800);
    chars.forEach((c, i) => {
      const [m, top, mid, bot] = c.children;
      m.style.opacity = '';
      m.animate([{ opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)' }],
        { duration: 800, delay: i * 40 + 300, easing: 'ease', fill: 'backwards' });
      const sweep = (el, from, to, delay) => el.animate(
        [{ transform: `translateX(${from})`, opacity: 0 }, { transform: 'translateX(0%)', opacity: 1 }, { transform: `translateX(${to})`, opacity: 0 }],
        { duration: 700, delay, easing: io, fill: 'both' });
      sweep(top, '-100%', '100%', i * 40);
      sweep(mid, '100%', '-100%', i * 40 + 100);
      sweep(bot, '-100%', '100%', i * 40 + 200);
    });
  };
  reset();
  new IntersectionObserver((es) => {
    for (const e of es) {
      if (e.intersectionRatio >= 0.5) play();
      else if (!e.isIntersecting) reset();
    }
  }, { threshold: [0, 0.5] }).observe(st);
  rm.addEventListener('change', (x) => { if (x.matches) { all().forEach((el) => el.getAnimations().forEach((a) => a.cancel())); chars.forEach((c) => { c.querySelector('.st-m').style.opacity = ''; }); } });
})();
