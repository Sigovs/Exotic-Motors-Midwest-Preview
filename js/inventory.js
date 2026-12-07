(() => {
  const sec = document.querySelector('.inv');
  if (!sec) return;
  const list = sec.querySelector('.inv-cars');
  const all = [...list.querySelectorAll('.car')];
  const bar = sec.querySelector('.inv-bar');
  const empty = sec.querySelector('.inv-empty');
  const countN = sec.querySelector('.inv-count-n');
  const countEl = sec.querySelector('.inv-count');
  const q = new URLSearchParams(location.search).get('inv');
  const pool = q === null ? all : all.slice(0, Math.max(0, Math.min(all.length, parseInt(q, 10) || 0)));
  all.forEach((c) => { if (!pool.includes(c)) c.remove(); });
  if (q !== null) {
    sec.querySelectorAll('.inv-chip').forEach((b) => {
      const n = b.dataset.filter ? pool.filter((c) => c.dataset.make === b.dataset.filter).length : pool.length;
      b.querySelector('.inv-chip-n').textContent = n;
      b.hidden = !!b.dataset.filter && n === 0;
    });
    sec.querySelectorAll('.inv-make option[value]:not([value=""])').forEach((o) => {
      const n = pool.filter((c) => c.dataset.make === o.value).length;
      o.textContent = `${o.value} (${n})`; o.hidden = n === 0; o.disabled = n === 0;
    });
  }
  let make = '', sort = 'listed', text = '';
  const f = { year: '', price: '', miles: '' };
  const key = {
    listed: (a, b) => +a.dataset.listed - +b.dataset.listed,
    'price-d': (a, b) => +b.dataset.price - +a.dataset.price,
    'price-a': (a, b) => +a.dataset.price - +b.dataset.price,
    'miles-a': (a, b) => +a.dataset.miles - +b.dataset.miles,
    'year-d': (a, b) => +b.dataset.year - +a.dataset.year,
  };
  const nomatch = sec.querySelector('.inv-nomatch');
  const clear = sec.querySelector('.inv-clear');
  const qIn = sec.querySelector('.inv-q');
  const match = (c) => {
    if (make && c.dataset.make !== make) return false;
    if (text && !text.split(/\s+/).every((w) => c.dataset.search.includes(w))) return false;
    if (f.year && +c.dataset.year < +f.year) return false;
    if (f.miles && +c.dataset.miles >= +f.miles) return false;
    if (f.price) { const [lo, hi] = f.price.split('-'); if (+c.dataset.price < +(lo || 0) || (hi && +c.dataset.price >= +hi)) return false; }
    return true;
  };
  const render = () => {
    const shown = pool.filter(match).sort(key[sort]);
    pool.forEach((c) => { c.hidden = !shown.includes(c); });
    shown.forEach((c) => list.append(c));
    const n = shown.length;
    sec.dataset.n = String(n);
    countN.textContent = n;
    countEl.lastChild.textContent = n === 1 ? ' car' : ' cars';
    const searching = !!(make || text || f.year || f.price || f.miles);
    clear.hidden = !searching;
    empty.hidden = !(pool.length === 0);
    nomatch.hidden = !(pool.length > 0 && n === 0);
    list.hidden = n === 0;
  };
  const reset = () => {
    make = ''; text = ''; qIn.value = ''; Object.keys(f).forEach((k) => { f[k] = ''; });
    sec.querySelectorAll('.inv-f').forEach((s) => { s.value = ''; });
    sec.querySelectorAll('.inv-chip').forEach((x) => x.setAttribute('aria-pressed', String(!x.dataset.filter)));
    render(); qIn.focus();
  };
  bar.hidden = pool.length < 2;
  const makeSel = sec.querySelector('.inv-make');
  const setMake = (m) => {
    make = m;
    sec.querySelectorAll('.inv-chip').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.filter === m)));
    if (makeSel) makeSel.value = m;
    render();
  };
  sec.querySelectorAll('.inv-chip').forEach((b) => b.addEventListener('click', () => setMake(b.dataset.filter)));
  if (makeSel) makeSel.addEventListener('change', () => setMake(makeSel.value));
  qIn.addEventListener('input', () => { text = qIn.value.trim().toLowerCase(); render(); });
  sec.querySelectorAll('.inv-f:not(.inv-make)').forEach((s) => s.addEventListener('change', () => { f[s.dataset.f] = s.value; render(); }));
  clear.addEventListener('click', reset);
  sec.querySelector('.inv-clear2').addEventListener('click', reset);
  sec.querySelector('.inv-sort-s').addEventListener('change', (e) => { sort = e.target.value; render(); });
  render();
})();
(() => {
  const gal = document.querySelector('.vdp-gal');
  if (!gal) return;
  const img = gal.querySelector('.vdp-main-img');
  const slides = [...gal.querySelectorAll('.vdp-slide')];
  const thumbs = [...gal.querySelectorAll('.vdp-th')];
  const idx = gal.querySelector('.vdp-i');
  const n = slides.length;
  let i = 0;
  const show = (k) => {
    i = (k + n) % n;
    const s = slides[i];
    img.srcset = `${s.dataset.srcS} 800w, ${s.dataset.src} 1600w`;
    img.src = s.dataset.src;
    img.alt = s.dataset.alt;
    idx.textContent = i + 1;
    thumbs.forEach((t, j) => { if (j === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    reveal(i);
  };
  const win = gal.querySelector('.vdp-strip-win'), strip = gal.querySelector('.vdp-thumbs');
  const sPrev = gal.querySelector('.vdp-sa-prev'), sNext = gal.querySelector('.vdp-sa-next');
  let off = 0;
  const max = () => (win && strip ? Math.max(0, strip.scrollWidth - win.clientWidth) : 0);
  const place = () => {
    if (!strip) return;
    off = Math.min(Math.max(0, off), max());
    strip.style.transform = off ? `translateX(${-off}px)` : '';
    const m = max();
    gal.querySelector('.vdp-strip').classList.toggle('fits', m < 1);
    sPrev.disabled = off <= 0; sNext.disabled = off >= m - 1;
  };
  const reveal = (k) => {
    const t = thumbs[k]; if (!t || !win) return;
    const li = t.parentElement, a = li.offsetLeft, b = a + li.offsetWidth, w = win.clientWidth;
    if (a < off) off = a; else if (b > off + w) off = b - w;
    place();
  };
  if (sPrev && sNext) {
    sPrev.addEventListener('click', () => { off -= win.clientWidth * 0.8; place(); });
    sNext.addEventListener('click', () => { off += win.clientWidth * 0.8; place(); });
    addEventListener('resize', place);
    place();
  }
  if (n > 1) {
    gal.querySelector('.vdp-prev').addEventListener('click', () => show(i - 1));
    gal.querySelector('.vdp-next').addEventListener('click', () => show(i + 1));
    thumbs.forEach((t) => t.addEventListener('click', () => show(+t.dataset.i)));
    gal.tabIndex = -1;
    gal.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    });
    let x0 = null;
    const main = gal.querySelector('.vdp-main');
    main.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
    main.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); });
    slides.slice(1, 3).forEach((s) => { const p = new Image(); p.src = s.dataset.src; });
  }
  const ask = document.querySelector('.vdp-ask');
  const dlg = document.getElementById('vdp-drawer');
  if (ask && dlg && typeof dlg.showModal === 'function') {
    const form = dlg.querySelector('.vdp-form');
    const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const close = () => {
      if (!dlg.open || dlg.classList.contains('out')) return;
      if (rm()) { dlg.close(); return; }
      dlg.classList.add('out');
      setTimeout(() => { dlg.classList.remove('out'); dlg.close(); }, 320);
    };
    ask.addEventListener('click', () => {
      dlg.showModal();
      const first = form.querySelector('input'); if (first && !form.classList.contains('sent')) first.focus();
    });
    dlg.querySelector('[data-close]').addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('close', () => ask.focus());
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [...form.querySelectorAll('input[required]')].filter((f) => !f.value.trim() || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 10));
      form.querySelectorAll('input').forEach((f) => f.toggleAttribute('aria-invalid', bad.includes(f)));
      if (bad.length) { bad[0].focus(); return; }
      form.classList.add('sent');
      form.querySelectorAll('.f, .vdp-send').forEach((el) => { el.hidden = true; });
      const ok = form.querySelector('.vdp-ok'); ok.hidden = false; ok.focus();
    });
  }
  const eq = document.querySelector('.vdp-eq');
  const eqBtn = eq && eq.querySelector('.vdp-eq-toggle');
  if (eqBtn) {
    const label = (eqBtn.querySelector('.roll-a') || eqBtn).textContent.trim();
    const set = (t) => { const parts = eqBtn.querySelectorAll('.roll-a, .roll-b'); if (parts.length) parts.forEach((x) => { x.textContent = t; }); else eqBtn.textContent = t; };
    eqBtn.addEventListener('click', () => {
      const open = eq.dataset.open !== 'true';
      eq.dataset.open = String(open);
      eqBtn.setAttribute('aria-expanded', String(open));
      set(open ? 'Show less' : label);
    });
  }
  const tools = document.querySelector('.vdp-tools');
  if (tools) {
    const name = document.querySelector('.vdp-h').textContent.replace(/\s+/g, ' ').trim();
    const note = tools.querySelector('.car-note');
    const saveB = tools.querySelector('[data-act="save"]');
    let saved; try { saved = new Set(JSON.parse(localStorage.getItem('emm-saved') || '[]')); } catch { saved = new Set(); }
    const key = name.replace(/^\d{4}\s+/, '');
    const sync = () => { const on = saved.has(key); saveB.setAttribute('aria-pressed', String(on)); saveB.querySelector('span').textContent = on ? 'Saved' : 'Save'; };
    sync();
    let t; const say = (m) => { note.textContent = m; clearTimeout(t); t = setTimeout(() => { note.textContent = ''; }, 2200); };
    tools.addEventListener('click', async (e) => {
      const b = e.target.closest('.car-tool'); if (!b) return;
      if (b.dataset.act === 'save') { saved.has(key) ? saved.delete(key) : saved.add(key); try { localStorage.setItem('emm-saved', JSON.stringify([...saved])); } catch {} sync(); say(saved.has(key) ? 'Saved' : 'Removed'); }
      if (b.dataset.act === 'share') { const url = location.href.split('#')[0]; try { if (navigator.share) await navigator.share({ title: name, url }); else { await navigator.clipboard.writeText(url); say('Link copied'); } } catch { say('Link copied'); } }
      if (b.dataset.act === 'text') say('Prototype: texting comes with the live site');
    });
  }
})();
