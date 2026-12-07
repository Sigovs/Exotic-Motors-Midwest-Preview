(() => {
  const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.faq-i').forEach((d) => {
    const sum = d.querySelector('summary'), body = d.querySelector('.faq-a');
    let anim = null;
    sum.addEventListener('click', (e) => {
      if (rm()) return;
      e.preventDefault();
      if (anim) anim.cancel();
      const opening = !d.open;
      if (opening) d.open = true;
      const h = body.scrollHeight;
      anim = body.animate(opening ? [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }] : [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: opening ? 420 : 320, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      body.style.overflow = 'hidden';
      anim.onfinish = () => { anim = null; body.style.overflow = ''; if (!opening) d.open = false; };
    });
  });
  const form = document.querySelector('.ct-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = [...form.querySelectorAll('input[required]')].filter((f) =>
      !f.value.trim() || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 10) || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())));
    form.querySelectorAll('input').forEach((f) => f.toggleAttribute('aria-invalid', bad.includes(f)));
    if (bad.length) { bad[0].focus(); return; }
    form.querySelectorAll('.ct-fields, .ct-go').forEach((el) => { el.hidden = true; });
    const ok = form.querySelector('.ct-ok'); ok.hidden = false; ok.focus();
  });
})();
(() => {
  const steps = [...document.querySelectorAll('.hw-step')];
  if (!steps.length) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const S = steps.map((s) => ({
    el: s, gen: s.querySelector('.hw-gen'), tx: s.querySelector('.hw-tx'),
    figs: [...s.querySelectorAll('.hw-f')].map((f) => [f, (f.dataset.speed || '0,0').split(',').map(Number)]),
    t: 0, c: -1,
  }));
  const lerp = (a, b, t) => a + (b - a) * t;
  let raf = 0;
  const paint = (o, k) => {
    const p = o.c;
    o.gen.style.transform = `translate3d(0, ${(45 * p * k).toFixed(2)}%, 0) scale(${lerp(0.92, 1.04, p).toFixed(4)})`;
    o.tx.style.transform = `translate3d(0, ${(lerp(90, -90, p) * k).toFixed(1)}px, 0)`;
    o.figs.forEach(([f, [a, b]]) => {
      if (k < 0.5 && f.classList.contains('hw-f-s')) { a = 40; b = -45; }
      f.style.transform = `translate3d(0, ${(lerp(a, b, p) * k).toFixed(2)}%, 0)`; });
  };
  const frame = () => {
    raf = 0;
    const vh = innerHeight, line = vh * 0.5, still = rm.matches;
    const k = innerWidth < 700 ? 0.35 : innerWidth < 1024 ? 0.6 : 1;
    let cur = -1, moving = false;
    S.forEach((o, i) => {
      const r = o.el.getBoundingClientRect();
      if (r.top <= line) cur = i;
      o.el.style.setProperty('--p', Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height))).toFixed(3));
      o.t = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      if (still) { if (o.c !== -2) { o.c = -2; o.gen.style.transform = o.tx.style.transform = ''; o.figs.forEach(([f]) => { f.style.transform = ''; }); } return; }
      if (o.c < 0) o.c = o.t;
      const d = o.t - o.c;
      if (Math.abs(d) > 0.0004) { o.c += d * 0.14; moving = true; } else o.c = o.t;
      if (r.bottom > -300 && r.top < vh + 300) paint(o, k);
    });
    steps.forEach((s, i) => s.classList.toggle('cur', i === cur));
    if (moving) raf = requestAnimationFrame(frame);
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  rm.addEventListener('change', ask);
  frame();
})();
(() => {
  const scopes = [...document.querySelectorAll('[data-par-scope]')].map((el) => ({
    el, t: 0, c: -1, layers: [...el.querySelectorAll('[data-par]')].map((l) => [l, l.dataset.par.split(',').map(Number)]),
  }));
  if (!scopes.length) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  const frame = () => {
    raf = 0;
    const vh = innerHeight, k = innerWidth < 700 ? 0.8 : 1;
    let moving = false;
    scopes.forEach((o) => {
      if (rm.matches) { if (o.c !== -2) { o.c = -2; o.layers.forEach(([l]) => { l.style.transform = ''; }); } return; }
      const r = o.el.getBoundingClientRect();
      o.t = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      if (o.c < 0) o.c = o.t;
      const d = o.t - o.c;
      if (Math.abs(d) > 0.0004) { o.c += d * 0.14; moving = true; } else o.c = o.t;
      if (r.bottom < -400 || r.top > vh + 400) return;
      o.layers.forEach(([l, [a, b]]) => { l.style.transform = `translate3d(0, ${((a + (b - a) * o.c) * k).toFixed(2)}%, 0)`; });
    });
    if (moving) raf = requestAnimationFrame(frame);
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  rm.addEventListener('change', ask);
  frame();
})();
