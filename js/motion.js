(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const tok = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const tms = (n) => parseFloat(tok(n)) || 0;
  const wait = (t) => new Promise((r) => setTimeout(r, t));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  try {
    const live = new Set();
    const once = (fn) => { let done = false; return () => { if (!done) { done = true; fn(); } }; };
    const show = (el) => el && el.classList.add('m-in');
    const mark = (el) => { if (el && el.querySelector('b.hl')) requestAnimationFrame(() => el.classList.add('hl-on')); };
    const SPACE = /([ \t\n\r\f]+)/;
    function words(node, wrap, out, frag, state) {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === Node.TEXT_NODE) {
          for (const part of n.data.split(SPACE)) {
            if (!part) continue;
            if (SPACE.test(part)) { state.spaced = true; continue; }
            let w = document.createElement('span');
            w.textContent = part;
            if (wrap) { const c = wrap.cloneNode(false); c.append(w); w = c; }
            w.mSpaced = state.spaced; state.spaced = false;
            frag.append(w); out.push(w);
          }
        } else if (n.nodeType === Node.ELEMENT_NODE) {
          words(n, n, out, frag, state);
        }
      }
    }
    function split(el) {
      const orig = [...el.childNodes];
      const own = $$(':scope > .ln', el);
      if (own.length && getComputedStyle(own[0]).display !== 'inline') {
        const inners = own.map((ln) => {
          const li = document.createElement('span'); li.className = 'm-li';
          li.append(...ln.childNodes);
          ln.append(li); ln.classList.add('m-ln');
          return li;
        });
        return { inners, restore: () => own.forEach((ln, k) => { ln.replaceChildren(...inners[k].childNodes); ln.classList.remove('m-ln'); }) };
      }
      const list = [];
      const frag = document.createDocumentFragment();
      words(el, null, list, frag, { spaced: false });
      const tmp = document.createDocumentFragment();
      list.forEach((w, k) => { if (k) tmp.append(' '); tmp.append(w); });
      el.replaceChildren(tmp);
      const rows = [];
      let y0 = -Infinity;
      for (const w of list) {
        const y = w.getBoundingClientRect().top;
        if (y - y0 > 4) { rows.push([]); y0 = y; }
        rows[rows.length - 1].push(w);
      }
      const lines = rows.map((row) => {
        const ln = document.createElement('span'); ln.className = 'm-ln';
        const li = document.createElement('span'); li.className = 'm-li';
        row.forEach((w, k) => { if (k) li.append(' '); li.append(w); });
        ln.append(li);
        return ln;
      });
      el.replaceChildren(...lines);
      return { inners: lines.map((l) => l.firstChild), restore: () => el.replaceChildren(...orig) };
    }
    function play(anims, restore) {
      const end = once(() => { live.delete(end); anims.forEach((a) => a.cancel()); if (restore) restore(); });
      live.add(end);
      Promise.all(anims.map((a) => a.finished)).then(end, () => {});
    }
    function side(el, delay) {
      const s = split(el);
      show(el);
      const step = tms('--m-side-step'), dur = tms('--m-side'), easing = tok('--m-ease-out'), blur = tok('--m-blur');
      const anims = s.inners.map((li, k) => {
        const mask = li.parentNode.getBoundingClientRect(), r = li.getBoundingClientRect();
        const dx = -Math.round(r.right - mask.left + 12);
        return li.animate(
          [{ transform: `translateX(${dx}px)`, filter: `blur(${blur})` }, { transform: 'none', filter: 'blur(0px)' }],
          { duration: dur, delay: delay + k * step, easing, fill: 'both' }
        );
      });
      play(anims, () => { s.restore(); mark(el); });
    }
    function rise(el, delay) {
      const s = split(el);
      show(el);
      const step = tms('--m-rise-step'), dur = tms('--m-rise'), easing = tok('--m-ease-out');
      play(s.inners.map((li, k) => li.animate(
        [{ transform: 'translateY(115%)' }, { transform: 'none' }],
        { duration: dur, delay: delay + k * step, easing, fill: 'both' }
      )), s.restore);
    }
    function up(el, delay) {
      show(el);
      play([el.animate(
        [{ transform: `translateY(${tok('--m-up-from')})`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: tms('--m-up'), delay, easing: tok('--m-ease-out'), fill: 'both' }
      )]);
    }
    function draw(el, delay) {
      show(el);
      play([el.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: tms('--m-draw') * 1.4, delay, easing: tok('--m-ease-out'), fill: 'both' })]);
    }
    function focus(img, delay) {
      const go = () => {
        if (!root.classList.contains('js-motion')) return;
        show(img);
        play([img.animate(
          [{ opacity: 0, filter: `blur(${tok('--m-focus-blur')})`, transform: `scale(${tok('--m-focus-scale')})` },
           { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
          { duration: tms('--m-focus'), delay, easing: tok('--m-ease-out'), fill: 'both' }
        )]);
      };
      if (img.complete && img.naturalWidth) go();
      else Promise.race([img.decode().catch(() => {}), wait(900)]).then(go);
    }
    const kinds = { side, rise, up, draw, focus };
    const cursors = new Map();
    const slot = (key, gap) => {
      const now = performance.now();
      const t = Math.max(now, cursors.get(key) || 0);
      cursors.set(key, t + gap);
      return t - now;
    };
    const gaps = { side: 240, rise: 110, up: 70, draw: 0, focus: 160 };
    const units = $$('[data-m]').filter((el) => !el.closest('.hero'));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const el = e.target;
        if (e.isIntersecting) {
          io.unobserve(el);
          const k = el.dataset.m;
          const sec = el.closest('section, figure, li') || root;
          const key = (k === 'focus' ? 'img:' : 'tx:') + (sec.className || sec.tagName);
          kinds[k](el, slot(key, gaps[k]));
        } else if (e.boundingClientRect.bottom < 0) {
          io.unobserve(el); show(el); mark(el);
        }
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    units.forEach((el) => io.observe(el));
    const grid = $('.tiles');
    const gridIO = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      gridIO.disconnect();
      const step = tms('--m-draw-step');
      $$('.tile', grid).forEach((t, i) => { t.style.setProperty('--d', `${i * step}ms`); t.classList.add('m-lines'); });
      grid.style.setProperty('--d', `${6 * step}ms`); grid.classList.add('m-lines');
    }, { rootMargin: '0px 0px -12% 0px' });
    if (grid) gridIO.observe(grid);
    const heroGo = once(() => {
      if ($('.hero h1')) side($('.hero h1'), 120);
      if ($('.hero .lead')) rise($('.hero .lead'), 560);
    });
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(400)]).then(heroGo);
    const hero = $('.hero'), heroPhoto = $('.hero-photo');
    const win = $('.brk-day'), winPic = $('.brk-day picture');
    const studio = $('.studio'), stage = $('.studio-stage'), stagePic = $('.studio-img picture'), veil = $('.studio-veil');
    const phone = matchMedia('(max-width: 699px)');
    const stacked = matchMedia('(max-width: 1100px)');
    const homeLayer = !!(hero && heroPhoto && win && winPic && studio && stage && stagePic && veil);
    let queued = false;
    const frame = () => {
      queued = false;
      if (!homeLayer) return;
      const vh = innerHeight;
      const barH = parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) || 88;
      const sy = clamp(scrollY, 0, hero.offsetHeight);
      heroPhoto.style.transform = sy > 0 ? `translate3d(0, ${(sy * 0.22).toFixed(1)}px, 0)` : '';
      const wr = win.getBoundingClientRect();
      if (wr.bottom > 0 && wr.top < vh) {
        const open = easeOut(clamp((vh - wr.top) / (vh * 0.6)));
        if (!phone.matches) {
          const iy = (1 - open) * 7, ix = (1 - open) * 9;
          win.style.clipPath = open >= 1 ? '' : `inset(${iy.toFixed(2)}% ${ix.toFixed(2)}% round ${(2 + (1 - open) * 2).toFixed(1)}px)`;
        }
        const p = clamp((vh - wr.top) / (vh + wr.height));
        winPic.style.transform = `translate3d(0, ${((p - 0.5) * -12).toFixed(2)}%, 0)`;
      }
      const sr = studio.getBoundingClientRect();
      const sh = stage.offsetHeight;
      if (sr.top < vh && sr.top + sh > -sh) {
        const arrive = clamp((vh - sr.top) / Math.max(1, vh - barH));
        const covered = stacked.matches ? 0 : clamp((barH - sr.top) / sh);
        stagePic.style.transform = `translate3d(0, ${((1 - arrive) * -5).toFixed(2)}%, 0) scale(${(1 + covered * 0.07).toFixed(4)})`;
        if (!stacked.matches) veil.style.opacity = Math.max((1 - easeOut(arrive)) * 0.55, covered * 0.8).toFixed(3);
      }
    };
    const req = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
    frame();
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    phone.addEventListener('change', () => { if (win) win.style.clipPath = ''; req(); });
    stacked.addEventListener('change', () => { if (veil) veil.style.opacity = ''; req(); });
    const offScroll = () => {
      removeEventListener('scroll', req);
      removeEventListener('resize', req);
      if (!homeLayer) return;
      heroPhoto.style.transform = ''; win.style.clipPath = ''; winPic.style.transform = '';
      stagePic.style.transform = ''; veil.style.opacity = '';
    };
    rm.addEventListener('change', () => {
      $$('.disp').forEach(mark);
      if (!rm.matches) return;
      io.disconnect(); gridIO.disconnect();
      [...live].forEach((end) => end());
      $$('[data-m]').forEach(show);
      offScroll();
      root.classList.remove('js-motion');
    });
    root.classList.add('m-ready');
  } catch (err) {
    root.classList.remove('js-motion');
    console.error('motion layer disabled:', err);
  }
})();
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return;
  try {
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    const phone = matchMedia('(max-width: 699px)');
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const fac = document.querySelector('.fac');
    const facPic = document.querySelector('.fac-photo picture');
    const facCopy = document.querySelector('[data-depth="copy"]');
    const facVideo = document.querySelector('[data-depth="video"]');
    const close = document.querySelector('.close');
    const closePic = document.querySelector('.close-photo picture');
    if (!fac || !close) return;
    const reset = () => [facPic, facCopy, facVideo, closePic].forEach((el) => { if (el) el.style.transform = ''; });
    let queued = false;
    const frame = () => {
      queued = false;
      if (rm.matches) return;
      const vh = innerHeight;
      const fr = fac.getBoundingClientRect();
      const fig = facPic.parentNode.getBoundingClientRect();
      if (fr.bottom > 0 && fr.top < vh && !phone.matches) {
        const c = clamp((vh - fig.top) / (vh + fig.height)) - 0.5;
        facPic.style.transform = `translate3d(0, ${(c * 9).toFixed(2)}%, 0)`;
        facCopy.style.transform = `translate3d(0, ${(c * -72).toFixed(1)}px, 0)`;
        if (facVideo) facVideo.style.transform = `translate3d(0, ${(c * -132).toFixed(1)}px, 0)`;
      }
      const cr = close.getBoundingClientRect();
      if (cr.bottom > 0 && cr.top < vh && !phone.matches) {
        const c = clamp((vh - cr.top) / (vh + cr.height)) - 0.5;
        closePic.style.transform = `translate3d(0, ${(c * 9).toFixed(2)}%, 0)`;
      }
    };
    const req = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
    frame();
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    phone.addEventListener('change', () => { reset(); req(); });
    rm.addEventListener('change', () => { if (rm.matches) { removeEventListener('scroll', req); removeEventListener('resize', req); reset(); } });
  } catch (err) {
    console.error('motion layer (5–11) disabled:', err);
  }
})();
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return;
  try {
    const icons = [...document.querySelectorAll('.p-ic')];
    if (!icons.length) return;
    const cs = getComputedStyle(root);
    const dur = (parseFloat(cs.getPropertyValue('--m-draw')) || 1100) * 1.3;
    const easing = cs.getPropertyValue('--m-ease-out').trim() || 'ease-out';
    const step = 110, lead = 160;
    const live = new Set();
    const draw = (svg, delay) => {
      const parts = [...svg.querySelectorAll('path')];
      svg.classList.add('m-in', 'm-draw');
      const anims = parts.map((el, k) => el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, delay: delay + k * 60, easing, fill: 'both' }));
      const end = () => { svg.classList.remove('m-draw'); setTimeout(() => anims.forEach((a) => a.cancel()), 800); live.delete(end); };
      live.add(end);
      Promise.all(anims.map((a) => a.finished)).then(end, () => {});
    };
    const io = new IntersectionObserver((entries) => {
      let k = 0;
      for (const e of entries) {
        if (!e.isIntersecting) { if (e.boundingClientRect.bottom < 0) { io.unobserve(e.target); e.target.classList.add('m-in'); } continue; }
        io.unobserve(e.target);
        draw(e.target, (e.target.closest('.yc') ? 760 : lead) + k++ * step);
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    icons.forEach((i) => io.observe(i));
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      if (!e.matches) return;
      io.disconnect(); [...live].forEach((end) => end()); icons.forEach((i) => i.classList.add('m-in'));
    });
  } catch (err) {
    document.querySelectorAll('.p-ic').forEach((i) => i.classList.add('m-in'));
    console.error('icon drawing disabled:', err);
  }
})();
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return;
  try {
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    const cs = getComputedStyle(root);
    const easing = cs.getPropertyValue('--m-ease-out').trim() || 'ease-out';
    const redraw = (svg) => {
      if (rm.matches || !svg || svg.classList.contains('m-draw') || !svg.classList.contains('m-in')) return;
      const parts = [...svg.querySelectorAll('path')];
      svg.classList.add('m-draw');
      const anims = parts.map((el) => el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, easing, fill: 'both' }));
      Promise.all(anims.map((a) => a.finished)).then(() => { svg.classList.remove('m-draw'); setTimeout(() => anims.forEach((a) => a.cancel()), 800); }, () => {});
    };
    document.querySelectorAll('.yc, .p-our').forEach((el) => {
      const svg = el.querySelector('.p-ic');
      el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') redraw(svg); });
      el.addEventListener('focus', () => redraw(svg));
    });
    const ex = document.querySelector('.fee-ex');
    if (ex) {
      const bars = [...ex.querySelectorAll('.fee-bar')];
      const nums = [...ex.querySelectorAll('.fee-n[data-to]')];
      const fmt = (v) => '$' + Math.round(v).toLocaleString('en-US');
      bars.forEach((b) => { b.style.transform = 'scaleX(0)'; });
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const dur = 1400, t0 = performance.now() + 300;
        bars.forEach((b, i) => {
          b.style.transform = '';
          b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: dur, delay: 300 + i * 160, easing, fill: 'backwards' });
        });
        const tick = (now) => {
          const p = Math.min(1, Math.max(0, (now - t0) / dur));
          const e = 1 - Math.pow(1 - p, 4);
          nums.forEach((n) => { n.textContent = fmt(+n.dataset.to * e); });
          if (p < 1) requestAnimationFrame(tick); else nums.forEach((n) => { n.textContent = fmt(+n.dataset.to); });
        };
        nums.forEach((n) => { n.textContent = fmt(0); });
        requestAnimationFrame(tick);
      }, { rootMargin: '0px 0px -15% 0px' });
      io.observe(ex);
      rm.addEventListener('change', () => { if (!rm.matches) return; io.disconnect(); bars.forEach((b) => { b.style.transform = ''; b.getAnimations().forEach((a) => a.cancel()); }); nums.forEach((n) => { n.textContent = fmt(+n.dataset.to); }); });
    }
  } catch (err) {
    document.querySelectorAll('.fee-bar').forEach((b) => { b.style.transform = ''; });
    console.error('5–6 interaction layer disabled:', err);
  }
})();
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return;
  const sec = document.querySelector('.fee'), pic = document.querySelector('.fee-photo picture');
  if (!sec || !pic) return;
  const rm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 699px)');
  let q = false;
  const f = () => {
    q = false;
    if (rm.matches || phone.matches) { pic.style.transform = ''; return; }
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    const c = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))) - 0.5;
    pic.style.transform = `translate3d(0, ${(c * 10).toFixed(2)}%, 0)`;
  };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(f); } }, { passive: true });
  f();
})();
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return;
  const sec = document.querySelector('.fee');
  const strokes = sec ? [...sec.querySelectorAll('.brush')] : [];
  if (!strokes.length) return;
  strokes.forEach((b) => { b.style.clipPath = 'inset(0 100% 0 0)'; });
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    strokes.forEach((b, i) => {
      b.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 900, delay: i ? 1900 : 1400, easing: 'cubic-bezier(.19, 1, .22, 1)', fill: 'backwards' })
        .finished.then(() => { b.style.clipPath = ''; }, () => {});
      setTimeout(() => { b.style.clipPath = ''; }, (i ? 1900 : 1400) + 20);
    });
  }, { rootMargin: '0px 0px -20% 0px' });
  io.observe(sec);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => { if (e.matches) { io.disconnect(); strokes.forEach((b) => { b.style.clipPath = ''; b.getAnimations().forEach((a) => a.cancel()); }); } });
})();
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('js-motion')) return;
  const sec = document.querySelector('.fx');
  if (!sec) return;
  try {
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    if (rm.matches) return;
    const e = 'cubic-bezier(.19, 1, .22, 1)';
    const lines = [...sec.querySelectorAll('.fx-line')];
    const dealer = sec.querySelector('.fx-dealer'), ours = sec.querySelector('.fx-ours'), minus = sec.querySelector('.fx-minus');
    const st = sec.querySelector('.fx-big .st');
    const ring = sec.querySelector('.fx-ring .fx-pen'), check = sec.querySelector('.fx-check .fx-pen');
    const last = [...sec.querySelectorAll('.fx-ill, .fx-note, .fx-foot .btn')];
    const fmt = (v) => '$' + Math.round(v).toLocaleString('en-US');
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const hide = (el) => { el.style.opacity = '0'; };
    const showAt = (el, kf, opt) => later(() => { el.style.opacity = ''; el.animate(kf, opt); }, opt.delay || 0);
    lines.forEach((l) => { l.style.transform = 'scaleX(0)'; });
    [dealer, ours, minus, ...last].forEach(hide);
    [ring, check].forEach((p) => { p.style.strokeDashoffset = '1'; });
    const count = (el, to, ms, at, ease, done) => later(() => {
      el.style.opacity = '';
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        el.textContent = fmt(to * ease(p));
        if (p < 1) requestAnimationFrame(tick); else { el.textContent = fmt(to); if (done) done(); }
      };
      requestAnimationFrame(tick);
    }, at);
    const cubic = (p) => 1 - Math.pow(1 - p, 3);
    const draw = (p, ms, delay) => later(() => {
      p.style.strokeDashoffset = '';
      p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'backwards' });
    }, delay);
    const finish = () => {
      timers.forEach(clearTimeout);
      lines.forEach((l) => { l.style.transform = ''; });
      [dealer, ours, minus, ...last].forEach((el) => { el.style.opacity = ''; });
      [ring, check].forEach((p) => { p.style.strokeDashoffset = ''; p.getAnimations().forEach((a) => a.cancel()); });
      dealer.textContent = fmt(+dealer.dataset.to); ours.textContent = fmt(+ours.dataset.to);
    };
    let feeDone = false, ringDone = false, checked = false;
    const maybeCheck = () => { if (feeDone && ringDone && !checked) { checked = true; draw(check, 420, 150); } };
    if (st) {
      st.addEventListener('st-play', () => { if (!ringDone) ring.getAnimations().forEach((a) => a.cancel()); if (!ringDone) ring.style.strokeDashoffset = '1'; });
      st.addEventListener('st-done', () => { if (ringDone) return; draw(ring, 1100, 60); later(() => { ringDone = true; maybeCheck(); }, 1160); });
    } else { ringDone = true; [ring].forEach((p) => { p.style.strokeDashoffset = ''; }); }
    const run = () => {
      lines.forEach((l, i) => later(() => { l.style.transform = ''; l.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1100, easing: e }); }, i * 140));
      count(dealer, +dealer.dataset.to, 900, 200, cubic);
      showAt(minus, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1050 });
      count(ours, +ours.dataset.to, 600, 1150, cubic, () => { feeDone = true; maybeCheck(); });
      last.forEach((el, i) => showAt(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: e, delay: 2100 + i * 120 }));
    };
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); run(); } }, { threshold: 0.35 });
    io.observe(sec);
    rm.addEventListener('change', (x) => { if (x.matches) { io.disconnect(); finish(); } });
  } catch (err) {
    console.error('fee story disabled:', err);
  }
})();
