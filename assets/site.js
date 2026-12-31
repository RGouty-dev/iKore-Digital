'use strict';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* O símbolo oficial, separado em oito braços */
  const ARMS = {
    n: 'M26.12 10.26L34 10.38L34.17 25.38L31.07 28.46C28.67 30.84 27.69 31.66 26.72 32.1L26.12 30.82Z',
    ne: 'M70.08 5.58L39.5 36.16L38.12 36.7C37.79 35.98 37 34.83 36.34 34.13C35.68 33.44 34.64 32.61 34.01 32.28C33.38 31.96 32.85 31.63 32.84 31.55C32.83 31.48 39.95 24.34 48.67 15.71L64.52 0Z',
    e: 'M39.5 36.16H60.07L60.2 38.28C60.28 39.45 60.25 41.23 59.96 44.1L44.94 44.21L41.83 41.11C39.31 38.6 38.6 37.76 38.12 36.7Z',
    se: 'M34.17 49.54L33.17 48.44C33.54 48.31 34.29 47.91 34.83 47.55C35.36 47.18 36.17 46.46 36.63 45.93C37.08 45.4 37.66 44.46 37.93 43.83C38.19 43.2 38.46 42.69 38.52 42.69L54.2 58.25L48.53 63.91Z',
    s: 'M26.23 70L26.13 54.77L29.31 51.72C31.06 50.04 32.79 48.57 33.17 48.44L34.17 49.54L34.06 70Z',
    sw: 'M20.56 44.21L21.77 42.9C21.77 43.08 22.05 43.72 22.4 44.32C22.75 44.92 23.46 45.82 23.98 46.32C24.5 46.81 25.41 47.48 26.01 47.79C26.61 48.1 27.22 48.35 27.37 48.35L27.64 48.51L12.08 64.26L6.2 58.59Z',
    w: 'M.27 36.16H15.34L18.56 39.37C20.32 41.13 21.76 42.72 21.77 42.9L20.56 44.21L.33 44.22C0 42.6 0 39 .27 36.16Z',
    nw: 'M6.11 22.12L11.64 16.33L26.12 30.82L26.72 32.1C26.03 32.42 24.92 33.19 24.25 33.82C23.52 34.51 22.76 35.5 21.66 37.71Z'
  };
  const NS = 'http://www.w3.org/2000/svg';
  $$('[data-mark]').forEach(host => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-3 -3 76 76');
    for (const [id, d] of Object.entries(ARMS)) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', 'arm');
      p.dataset.id = id;
      svg.append(p);
    }
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', '30.15'); c.setAttribute('cy', '40.3'); c.setAttribute('r', '3.1');
    c.setAttribute('class', 'core');
    svg.append(c);
    host.append(svg);
  });
  const light = (name, ids) => $$(`[data-mark="${name}"] .arm`).forEach(p => p.classList.toggle('on', ids.includes(p.dataset.id)));

  /* Entradas ao deslizar */
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv').forEach(el => seen.observe(el));

  /* Serviços: o símbolo acompanha o grupo que está a ser lido */
  const now = $('.spec-now');
  const groups = $$('.group');
  const showGroup = g => {
    light('spec', g.dataset.arms.split(' '));
    groups.forEach(x => x.classList.toggle('live', x === g));
    if (now.textContent !== g.dataset.group) now.textContent = g.dataset.group;
  };
  const reading = new IntersectionObserver(() => {
    const past = groups.filter(g => g.getBoundingClientRect().top < innerHeight * 0.5);
    showGroup(past[past.length - 1] || groups[0]);
  }, { rootMargin: '99999px 0px -50% 0px' });
  groups.forEach(g => reading.observe(g));
  showGroup(groups[0]);
  $$('.group [data-area]').forEach(row => {
    row.addEventListener('pointerenter', () => light('spec', row.dataset.arms.split(' ')));
    row.addEventListener('pointerleave', () => showGroup(row.closest('.group')));
  });

  /* Momento interativo: escolher o problema acende as peças certas */
  const areas = Object.fromEntries($$('.group [data-area]').map(r => [r.dataset.area, { name: $('dt', r).textContent, arms: r.dataset.arms.split(' ') }]));
  const out = $('.ask-out');
  const opts = $$('.ask-opts button');
  opts.forEach(b => b.addEventListener('click', () => {
    opts.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    const picks = b.dataset.pick.split('|').map(p => { const i = p.indexOf(':'); return { area: areas[p.slice(0, i)], why: p.slice(i + 1) }; });
    light('ask', picks.flatMap(p => p.area.arms));
    const ul = document.createElement('ul');
    picks.forEach(({ area, why }) => {
      const li = document.createElement('li');
      const s = document.createElement('strong');
      s.textContent = area.name;
      li.append(s, ' ', why);
      ul.append(li);
    });
    const a = document.createElement('a');
    a.className = 'link'; a.href = '#contacto'; a.textContent = 'Falar sobre isto';
    out.replaceChildren(ul, a);
  }));

  /* Cabeçalho */
  const head = $('.top');
  let solid = null;
  const paintHead = () => {
    const s = scrollY > innerHeight * 0.6;
    if (s !== solid) { solid = s; head.classList.toggle('solid', s); }
  };
  addEventListener('scroll', paintHead, { passive: true });
  paintHead();
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('paused', document.hidden));

  /* ---------- Hero ---------- */
  const VIDEO_URL = 'assets/hero-scrub.mp4';
  const VIDEO_BYTES = 2336732;
  const hero = $('.hero'), stage = $('.stage'), video = $('#heroVideo'), poster = $('.poster'), ring = $('.ring'), cue = $('.cue');
  const bands = $$('.band').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, op: -1, k: -1 }));

  /* Divide as frases em palavras, mantendo o texto inteiro para leitores de ecrã */
  bands.forEach(({ el }) => $$('h1,.say', el).forEach(t => {
    const text = t.textContent;
    const words = text.split(' ');
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    words.forEach((w, i) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w;
      s.style.setProperty('--th', (i / words.length * 0.5).toFixed(3));
      vis.append(s, i < words.length - 1 ? ' ' : '');
      if (t.classList.contains('say') && w.endsWith('.') && i < words.length - 1) vis.append(document.createElement('br'));
    });
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text;
    t.replaceChildren(sr, vis);
  }));

  let target = 0, shown = 0, rafId = null, lastTick = 0, onScreen = true, loadK = 0;
  const progress = () => clamp(scrollY - hero.offsetTop, 0, 1e9) / Math.max(1, hero.offsetHeight - innerHeight);
  const heroProgress = () => clamp(progress(), 0, 1);
  const smooth = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  function captions(p) {
    bands.forEach((n, i) => {
      const f = Math.min(0.02, (n.b - n.a) / 3);
      const inn = i === 0 ? 1 : smooth(p, n.a, n.a + f);
      const outt = i === bands.length - 1 ? 1 : 1 - smooth(p, n.b - f, n.b);
      const op = inn * outt;
      let k = clamp((p - n.a) / Math.min(0.06, (n.b - n.a) * 0.35), 0, 1);
      if (i === 0) k = Math.max(k, loadK);
      if (Math.abs(op - n.op) > 0.004 || (op !== n.op && (op === 0 || op === 1))) {
        n.op = op; n.el.style.opacity = op.toFixed(3);
        n.el.classList.toggle('off', op < 0.05);
      }
      if (Math.abs(k - n.k) > 0.008 || (k !== n.k && (k === 0 || k === 1))) { n.k = k; n.el.style.setProperty('--k', k.toFixed(3)); }
    });
    cue.classList.toggle('gone', p > 0.03);
  }

  let busy = false, pending = null;
  function seek(t) {
    if (!video.duration) return;
    t = Math.min(t, video.duration - 0.03);
    if (busy) { pending = t; return; }
    if (Math.abs(video.currentTime - t) < 0.004) return;
    busy = true; video.currentTime = t;
  }
  video.addEventListener('seeked', () => { busy = false; if (pending !== null) { const t = pending; pending = null; seek(t); } });
  video.addEventListener('error', () => { busy = false; pending = null; });

  function tick(t) {
    const dt = Math.min(100, t - (lastTick || t)); lastTick = t;
    shown += (target - shown) * (1 - Math.pow(1 - 0.16, dt / 16.667));
    if (Math.abs(target - shown) < 0.0005) { shown = target; rafId = null; lastTick = 0; }
    else rafId = requestAnimationFrame(tick);
    seek(shown * (video.duration || 0));
    captions(shown);
  }
  const onScroll = () => { target = heroProgress(); if (rafId === null && onScreen) rafId = requestAnimationFrame(tick); };
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (scrubOn) onScroll(); }).observe(hero);

  let inited = false;
  function initHeroOnce() {
    if (inited) return; inited = true;
    const t0 = performance.now();
    (function open(t) { loadK = clamp((t - t0) / 1100, 0, 1); captions(shown); if (loadK < 1) requestAnimationFrame(open); })(t0);
    let started = false;
    const start = () => { if (!started) { started = true; loadBlob().catch(fail); } };
    const im = new Image();
    im.onload = im.onerror = start;
    im.src = 'assets/hero-poster.jpg';
    poster.classList.add('ready');
    setTimeout(start, 4000);
  }
  async function loadBlob() {
    const ctrl = new AbortController();
    let dog = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(VIDEO_URL, { priority: 'low', signal: ctrl.signal });
    if (!res.ok) { clearTimeout(dog); throw new Error('video ' + res.status); }
    const total = Number(res.headers.get('Content-Length')) || VIDEO_BYTES;
    const reader = res.body.getReader(), chunks = [];
    let got = 0, last = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      clearTimeout(dog); dog = setTimeout(() => ctrl.abort(), 20000);
      chunks.push(value); got += value.length;
      const n = performance.now();
      if (n - last > 100) { last = n; ring.style.setProperty('--ld', String(Math.round(126 * (1 - Math.min(1, got / total))))); }
    }
    clearTimeout(dog);
    ring.style.setProperty('--ld', '0');
    video.addEventListener('canplay', () => { stage.classList.add('video-ready'); seek(heroProgress() * video.duration); }, { once: true });
    video.addEventListener('error', fail, { once: true });
    video.src = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
    video.load();
  }
  function fail() { stage.classList.add('video-failed'); }

  const GATES = [
    '(max-width: 720px)',
    '(orientation: portrait) and (max-width: 1024px)',
    '(orientation: portrait) and (pointer: coarse)',
    '(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
    '(prefers-reduced-motion: reduce)'
  ].map(q => matchMedia(q));
  let scrubOn = false;
  function mode() {
    if (GATES.some(m => m.matches)) {
      if (!scrubOn) return; scrubOn = false;
      removeEventListener('scroll', onScroll);
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    } else {
      if (scrubOn) return; scrubOn = true;
      initHeroOnce();
      addEventListener('scroll', onScroll, { passive: true });
      bands.forEach(b => { b.op = -1; b.k = -1; });
      captions(heroProgress()); onScroll();
    }
  }
  GATES.forEach(m => m.addEventListener('change', mode));
  addEventListener('resize', () => { if (scrubOn) onScroll(); });
  mode();
})();
