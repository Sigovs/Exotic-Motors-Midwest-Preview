{ const hl = new URLSearchParams(location.search).get('hl'); if (hl) document.documentElement.dataset.hl = hl; }
(() => {
  const form = document.getElementById('valuation');
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (form) {
  const err = form.querySelector('.val-err');
  const ok = form.querySelector('.val-ok');
  const thisYear = new Date().getFullYear();
  form.noValidate = true;
  const rules = {
    year: (v) => /^\d{4}$/.test(v) && +v >= 1950 && +v <= thisYear + 1 ? '' : `Enter a year between 1950 and ${thisYear + 1}.`,
    make: (v) => v.trim() ? '' : 'Enter the make, for example Porsche.',
    model: (v) => v.trim() ? '' : 'Enter the model, for example 911 Carrera S.',
    mileage: (v) => /^\d[\d,\s]*$/.test(v.trim()) ? '' : 'Enter the mileage in numbers.',
    name: (v) => v.trim() ? '' : 'Enter your name.',
    phone: (v) => v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with area code.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.',
    vin: (v) => !v.trim() || /^[A-HJ-NPR-Z0-9]{17}$/i.test(v.trim()) ? '' : 'A VIN has 17 letters and numbers.',
  };
  function mark(input, message) {
    const box = input.closest('.f');
    let m = box.querySelector('.msg');
    if (message) {
      if (!m) { m = document.createElement('span'); m.className = 'msg'; m.id = input.id + '-msg'; box.append(m); }
      m.textContent = message;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', m.id);
    } else {
      if (m) m.remove();
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }
  function check(step) {
    const inputs = [...form.querySelectorAll(`[data-step="${step}"] input`)].filter((i) => rules[i.name]);
    const bad = inputs.filter((i) => { const msg = rules[i.name](i.value); mark(i, msg); return !!msg; });
    if (bad.length) {
      err.hidden = false;
      err.textContent = bad.length === 1 ? 'One field needs a look.' : `${bad.length} fields need a look.`;
      bad[0].focus();
      return false;
    }
    err.hidden = true;
    return true;
  }
  form.addEventListener('blur', (e) => {
    const i = e.target;
    if (!i.matches('input[aria-invalid="true"]') || !rules[i.name]) return;
    const msg = rules[i.name](i.value);
    const m = i.closest('.f').querySelector('.msg');
    if (msg) { mark(i, msg); if (m) m.style.visibility = ''; return; }
    i.removeAttribute('aria-invalid');
    i.removeAttribute('aria-describedby');
    if (m) m.style.visibility = 'hidden';
  }, true);
  form.querySelector('[data-next]').addEventListener('click', () => {
    if (!check(1)) return;
    form.classList.add('on2');
    form.querySelector('#f-name').focus();
  });
  form.querySelector('[data-back]').addEventListener('click', () => {
    form.classList.remove('on2');
    err.hidden = true;
    form.querySelector('#f-year').focus();
  });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !form.classList.contains('on2') && e.target.matches('input')) {
      e.preventDefault();
      form.querySelector('[data-next]').click();
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!check(1)) { form.classList.remove('on2'); return; }
    if (!check(2)) return;
    form.classList.add('done');
    ok.hidden = false;
    ok.focus();
  });
  }
  const barEl = document.querySelector('.bar');
  let stuck = false;
  const onScroll = () => { const s = scrollY > 2; if (s !== stuck) { stuck = s; barEl.classList.toggle('stuck', s); } };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (form && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => barEl.classList.toggle('cta-off', e.isIntersecting), { rootMargin: '-88px 0px 0px 0px', threshold: 0.25 }).observe(form);
  }
  const bar = document.querySelector('.bar');
  const btn = bar.querySelector('.menu-btn');
  const nav = bar.querySelector('.nav');
  btn.hidden = false;
  const setMenu = (open, focusBack) => {
    bar.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.menu-tx').textContent = open ? 'Close' : 'Menu';
    if (open) nav.querySelector('a').focus();
    else if (focusBack) btn.focus();
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) setMenu(false, true); });
  document.addEventListener('click', (e) => { if (bar.classList.contains('open') && !bar.contains(e.target)) setMenu(false); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  matchMedia('(min-width: 1241px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  if (form) document.querySelectorAll('[data-focus-form]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    setMenu(false);
    const r = reduce();
    form.scrollIntoView({ behavior: r ? 'auto' : 'smooth', block: 'center' });
    const first = [...form.querySelectorAll('input')].find((i) => i.offsetParent && !i.value) || form.querySelector('#f-year');
    setTimeout(() => first.focus({ preventScroll: true }), r ? 0 : 450);
  }));
  const avail = document.getElementById('available');
  if (avail) {
  const cards = [...avail.querySelectorAll('.car')];
  const n = new URLSearchParams(location.search).get('inv');
  const MAX = 4;
  const count = Math.min(MAX, n === null ? cards.length : Math.max(0, Math.min(cards.length, parseInt(n, 10) || 0)));
  cards.forEach((c, i) => { c.hidden = i >= count; });
  avail.dataset.n = String(count);
  if (count === 1) { const img = cards[0].querySelector('img'); if (img.dataset.sizesOne) img.sizes = img.dataset.sizesOne; }
  if (count === 0) {
    document.querySelectorAll('a[href="#available"], a[href="inventory.html"]:not(.nav a):not(.foot-nav a)').forEach((a) => {
      const s = document.createElement('span');
      s.className = 'off'; s.title = 'No cars listed right now'; s.textContent = a.textContent;
      a.replaceWith(s);
    });
  }
  }
})();
(() => {
  const form = document.getElementById('valuation');
  if (!form) return;
  const bar = document.querySelector('.bar');
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = form.querySelector('#f-make');
  let flash;
  document.querySelectorAll('.mk-b').forEach((b) => b.addEventListener('click', () => {
    if (form.classList.contains('done')) { form.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'center' }); return; }
    if (form.classList.contains('on2')) { form.classList.remove('on2'); const e = form.querySelector('.val-err'); if (e) e.hidden = true; }
    const value = b.dataset.make || '';
    if (value) {
      make.value = value;
      make.removeAttribute('aria-invalid'); make.removeAttribute('aria-describedby');
      const m = make.closest('.f').querySelector('.msg'); if (m) m.remove();
      const box = make.closest('.f');
      box.classList.add('f-set'); clearTimeout(flash); flash = setTimeout(() => box.classList.remove('f-set'), 1800);
    }
    const r = reduce();
    form.scrollIntoView({ behavior: r ? 'auto' : 'smooth', block: 'center' });
    const step1 = [...form.querySelectorAll('[data-step="1"] input')];
    const first = (!value && !make.value) ? make : (step1.find((i) => !i.value) || form.querySelector('#f-year'));
    setTimeout(() => first.focus({ preventScroll: true }), r ? 0 : 450);
  }));
  const closeGo = document.querySelector('.close-go');
  if (closeGo && bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => bar.classList.toggle('cta-off2', e.isIntersecting), { rootMargin: '-88px 0px 0px 0px' }).observe(closeGo);
  }
  const mod = document.querySelector('.rev-mod');
  if (mod) {
    const set = (s) => { mod.dataset.state = s; mod.setAttribute('aria-busy', String(s === 'loading')); };
    const q = new URLSearchParams(location.search).get('rev');
    if (['loading', 'empty', 'error'].includes(q)) set(q);
    const retry = mod.querySelector('.rev-retry');
    if (retry) retry.addEventListener('click', () => {
      set('loading');
      setTimeout(() => { set('error'); retry.focus(); }, 1600);
    });
  }
})();
(() => {
  const parts = document.querySelector('.parts');
  if (!parts) return;
  const rows = [...parts.querySelectorAll('.p-our')];
  const clear = () => { parts.classList.remove('linking'); rows.forEach((r) => r.classList.remove('on')); };
  const light = (card) => {
    const [a, b = a] = (card.dataset.links || '').split('-').map(Number);
    rows.forEach((r, i) => r.classList.toggle('on', i + 1 >= a && i + 1 <= b));
    parts.classList.add('linking');
  };
  parts.querySelectorAll('.yc').forEach((c) => {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') light(c); });
    c.addEventListener('pointerleave', clear);
    c.addEventListener('focus', () => light(c));
    c.addEventListener('blur', clear);
  });
})();
(() => {
  const avail = document.getElementById('available');
  const list = avail && avail.querySelector('.cars');
  if (!list) return;
  const real = [...list.querySelectorAll('.car')].filter((c) => !c.hidden);
  const n = real.length;
  if (n < 2) return;
  real.forEach((c) => { if (c.hidden) c.remove(); });
  [...list.querySelectorAll('.car[hidden]')].forEach((c) => c.remove());
  avail.classList.add('is-carousel');
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (k) => String(k).padStart(2, '0');
  const clone = (c) => { const x = c.cloneNode(true); x.setAttribute('aria-hidden', 'true'); x.setAttribute('inert', ''); x.classList.add('clone'); x.querySelectorAll('[data-m]').forEach((e) => e.removeAttribute('data-m')); return x; };
  list.prepend(...real.map(clone));
  list.append(...real.map(clone));
  const cards = [...list.querySelectorAll('.car')];
  real.forEach((c, i) => c.setAttribute('aria-label', `${i + 1} of ${n}`));
  const ctl = avail.querySelector('.inv-ctl');
  const [prev, next] = ctl.querySelectorAll('.inv-btn');
  ctl.querySelector('.inv-n').textContent = pad(n);
  const G = () => Math.max(1, Math.min(n, parseInt(getComputedStyle(avail.querySelector('.inv-rail')).getPropertyValue('--G'), 10) || 1));
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const startPad = () => parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
  const leftOf = (i) => cards[i].offsetLeft - startPad();
  const index = () => Math.round((list.scrollLeft + startPad() - cards[0].offsetLeft) / step());
  const goTo = (i, smooth = true) => list.scrollTo({ left: leftOf(Math.max(0, Math.min(cards.length - 1, i))), behavior: smooth && !rm.matches ? 'smooth' : 'auto' });
  let cur = -1;
  const loop = () => {
    const i = index();
    if (i < n) list.scrollLeft += n * step();
    else if (i >= 2 * n) list.scrollLeft -= n * step();
  };
  let queued = false;
  const frame = () => {
    queued = false;
    const i = index();
    if (i !== cur) {
      cur = i;
      const r = ((i - n) % n + n) % n;
      cards.forEach((c, k) => (k === i + n * 0 && !c.classList.contains('clone') ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current')));
      ctl.querySelector('.inv-i').textContent = pad(r + 1);
    }
  };
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  let settle;
  list.addEventListener('scroll', () => { req(); clearTimeout(settle); settle = setTimeout(() => { if (!down) { loop(); req(); } }, 160); }, { passive: true });
  addEventListener('resize', () => { goTo(cur, false); req(); });
  rm.addEventListener('change', req);
  prev.addEventListener('click', () => goTo(index() - 1));
  next.addEventListener('click', () => goTo(index() + 1));
  list.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); goTo(index() + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  let down = null, dragged = false;
  list.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = { x: e.clientX, left: list.scrollLeft, v: 0, lx: e.clientX, lt: performance.now() };
    dragged = false;
  });
  list.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!dragged && Math.abs(dx) > 6) { dragged = true; list.classList.add('dragging'); list.setPointerCapture(e.pointerId); }
    if (!dragged) return;
    list.scrollLeft = down.left - dx;
    const now = performance.now();
    if (now > down.lt) { down.v = (e.clientX - down.lx) / (now - down.lt); down.lx = e.clientX; down.lt = now; }
  });
  const release = () => {
    if (!down) return;
    const v = down.v; down = null;
    if (!dragged) return;
    list.classList.remove('dragging');
    const target = list.scrollLeft - v * 260;
    goTo(Math.round((target + startPad() - cards[0].offsetLeft) / step()));
  };
  list.addEventListener('pointerup', release);
  list.addEventListener('pointercancel', release);
  list.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  goTo(n, false);
  frame();
})();
(() => {
  const sel = '.btn, .tel-pill, .hero-link, .tx-link, .foot-tel, .nav a, .foot-nav a, .nav .soon, .foot-nav .soon, .foot-links a';
  document.querySelectorAll(sel).forEach((el) => {
    if (el.closest('#valuation') || el.querySelector('.roll') || el.children.length) return;
    const label = el.textContent.trim();
    if (!label) return;
    const roll = document.createElement('span'); roll.className = 'roll';
    const a = document.createElement('span'); a.className = 'roll-a'; a.textContent = label;
    const b = document.createElement('span'); b.className = 'roll-b'; b.textContent = label; b.setAttribute('aria-hidden', 'true');
    roll.append(a, b);
    el.replaceChildren(roll);
  });
})();
(() => {
  const rv = document.querySelector('.rv');
  if (!rv) return;
  const slides = [...rv.querySelectorAll('.rv-s')];
  const dots = [...rv.querySelectorAll('.rv-dot')];
  const out = rv.querySelector('.rv-i');
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  let cur = 0, busy = false;
  const mark = () => {
    slides.forEach((s, i) => { s.classList.toggle('on', i === cur); s.toggleAttribute('inert', i !== cur); });
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === cur)));
    out.textContent = String(cur + 1).padStart(2, '0');
  };
  const show = (i, dir = 1) => {
    i = (i + slides.length) % slides.length;
    if (i === cur || busy) return;
    const from = slides[cur], to = slides[i];
    cur = i;
    if (rm.matches || !from.animate) { mark(); return; }
    busy = true;
    const e = 'cubic-bezier(.19, 1, .22, 1)';
    from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-16 * dir}px)` }], { duration: 300, easing: 'ease-in' }).finished.then(() => {
      mark();
      const by = to.querySelector('.rv-by');
      to.querySelectorAll('.rv-num, .rv-q').forEach((el) => el.animate([{ opacity: 0, transform: `translateX(${16 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: e }));
      by.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 100, easing: e, fill: 'backwards' }).finished.then(() => { busy = false; });
    });
  };
  rv.querySelectorAll('.rv-btn').forEach((b) => b.addEventListener('click', () => show(cur + +b.dataset.dir, +b.dataset.dir)));
  dots.forEach((d, i) => d.addEventListener('click', () => show(i, i > cur ? 1 : -1)));
  rv.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const d = e.key === 'ArrowRight' ? 1 : -1; show(cur + d, d); }
  });
  const list = rv.querySelector('.rv-list');
  let x0 = null;
  list.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  list.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { const d = dx < 0 ? 1 : -1; show(cur + d, d); }
  });
  list.addEventListener('pointercancel', () => { x0 = null; });
  mark();
})();
(() => {
  const cards = [...document.querySelectorAll('.cars .car')];
  if (!cards.length) return;
  const ico = {
    save: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.2s-7.2-4.4-7.2-10.1A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.2 2.7c0 5.7-7.2 10.1-7.2 10.1z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5v11M8 7.5l4-4 4 4M5.5 12.5v6a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-6"/></svg>',
    text: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6.8" y="2.8" width="10.4" height="18.4" rx="2.2"/><path d="M10.8 18h2.4"/></svg>',
  };
  const saved = new Set(JSON.parse((() => { try { return localStorage.getItem('emm-saved') || '[]'; } catch { return '[]'; } })()));
  cards.forEach((card) => {
    const tx = card.querySelector('.car-tx'); if (!tx || tx.querySelector('.car-act')) return;
    const name = (card.querySelector('h3') || {}).textContent?.replace(/\s+/g, ' ').trim() || 'this car';
    const act = document.createElement('div'); act.className = 'car-act';
    act.innerHTML = `<div class="car-tools">
        <button type="button" class="car-tool" data-act="save" aria-pressed="false">${ico.save}<span>Save</span></button>
        <button type="button" class="car-tool" data-act="share">${ico.share}<span>Share</span></button>
        <button type="button" class="car-tool" data-act="text">${ico.text}<span>Text to phone</span></button>
      </div>
      ${card.dataset.car ? `<a class="btn car-details" href="vehicle-${card.dataset.car}.html" aria-label="Details: ${name}">` : '<span class="btn car-details" aria-disabled="true" title="Vehicle page in design">'}<span class="cd-roll"><span class="cd-a">Details</span><span class="cd-b" aria-hidden="true">Details</span></span><svg class="cd-arr" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6.5 18.5 12 13 17.5"/></svg>${card.dataset.car ? '</a>' : '</span>'}
      <span class="car-note" role="status" aria-live="polite"></span>`;
    act.querySelectorAll('.car-tool').forEach((b) => b.setAttribute('aria-label', `${b.textContent.trim()}: ${name}`));
    tx.append(act);
    const saveB = act.querySelector('[data-act="save"]'), note = act.querySelector('.car-note');
    const sync = () => { const on = saved.has(name); saveB.setAttribute('aria-pressed', String(on)); saveB.querySelector('span').textContent = on ? 'Saved' : 'Save'; };
    sync();
    let t; const say = (m) => { note.textContent = m; card.classList.add('noted'); clearTimeout(t); t = setTimeout(() => { note.textContent = ''; card.classList.remove('noted'); }, 2200); };
    act.addEventListener('click', async (e) => {
      const b = e.target.closest('.car-tool'); if (!b) return;
      e.stopPropagation();
      if (b.dataset.act === 'save') { saved.has(name) ? saved.delete(name) : saved.add(name); try { localStorage.setItem('emm-saved', JSON.stringify([...saved])); } catch {} document.querySelectorAll('.cars .car').forEach((c) => c.dispatchEvent(new Event('emm-sync'))); }
      if (b.dataset.act === 'share') { const url = card.dataset.car ? new URL(`vehicle-${card.dataset.car}.html`, location.href).href : location.href.split('#')[0] + '#available'; try { if (navigator.share) await navigator.share({ title: name, url }); else { await navigator.clipboard.writeText(url); say('Link copied'); } } catch { say('Link copied'); } }
      if (b.dataset.act === 'text') say('Prototype: texting comes with the live site');
    });
    card.addEventListener('emm-sync', sync);
    act.addEventListener('pointerdown', (e) => e.stopPropagation());
  });
})();
(() => {
  const v = document.querySelector('.co-film-v, .fac-vid');
  if (!v) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  let on = false;
  const sync = () => { if (on && !rm.matches) { const p = v.play(); if (p) p.catch(() => {}); } else v.pause(); };
  if (rm.matches) { v.removeAttribute('autoplay'); v.pause(); }
  new IntersectionObserver(([e]) => { on = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(v);
  rm.addEventListener('change', sync);
})();
(() => {
  const dlg = document.querySelector('.vid-dlg');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const v = dlg.querySelector('video');
  let opener = null;
  const open = (e) => {
    opener = e.currentTarget;
    if (!v.src) v.src = v.dataset.src;
    dlg.showModal();
    const p = v.play(); if (p) p.catch(() => {});
  };
  document.querySelectorAll('[data-vid-open], .fac-vid').forEach((el) => el.addEventListener('click', open));
  dlg.querySelector('[data-vid-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { v.pause(); if (opener && opener.focus) opener.focus({ preventScroll: true }); });
})();
(() => {
  const go = document.querySelector('[data-make-other]');
  const form = document.getElementById('valuation');
  if (!go || !form) return;
  go.addEventListener('click', () => {
    const make = form.querySelector('#f-make');
    if (form.classList.contains('on2')) { form.classList.remove('on2'); const e = form.querySelector('.val-err'); if (e) e.hidden = true; }
    if (!form.classList.contains('done')) make.value = '';
    const r = matchMedia('(prefers-reduced-motion: reduce)').matches;
    form.scrollIntoView({ behavior: r ? 'auto' : 'smooth', block: 'center' });
    if (!form.classList.contains('done')) setTimeout(() => make.focus({ preventScroll: true }), r ? 0 : 450);
  });
})();
(() => {
  const parts = document.querySelector('.parts-v2');
  if (!parts) return;
  const run = parts.querySelector('.p-list');
  const jobs = [...run.querySelectorAll('.p-our')];
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last = -2;
  const update = () => {
    raf = 0;
    if (rm.matches) { parts.classList.remove('scrub', 'read-all'); return; }
    parts.classList.add('scrub');
    const r = run.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.72 - r.top) / (vh * 0.82)));
    const k = p >= 1 ? jobs.length : Math.floor(p * jobs.length) - (p === 0 ? 1 : 0);
    if (k === last) return;
    last = k;
    const blk = k >= 0 && k < jobs.length ? jobs[k].dataset.b : null;
    jobs.forEach((j, i) => {
      j.classList.toggle('cur', i === k);
      j.classList.toggle('read', i < k);
      j.classList.toggle('inblk', blk !== null && j.dataset.b === blk && i !== k);
    });
    parts.classList.toggle('read-all', k >= jobs.length);
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  rm.addEventListener('change', () => { last = -2; req(); });
  update();
})();
