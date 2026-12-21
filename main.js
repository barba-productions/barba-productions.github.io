// Barba Productions — site behaviour (no libraries).
// ───────────────────────── EDIT HERE ─────────────────────────
// Main products (carousel). "img" is optional: put a photo in assets/products/ and set e.g. img: 'assets/products/porcodesktop.jpg'
const PRODUCTS = [
  { mono: 'PD', chip: 'ESP32 · touch · Wi-Fi', name: 'PorcoDesktop', url: 'https://www.porcodesktop.com.br/', img: '',
    en: { desc: 'Desk clock with a countdown to the next match; at kick-off it switches to Live mode.', cta: 'porcodesktop.com.br' },
    pt: { desc: 'Relógio de mesa com contagem regressiva para o próximo jogo; no apito inicial entra no modo Ao Vivo.', cta: 'porcodesktop.com.br' } },
  { mono: 'PW', chip: 'Connect IQ · face', name: 'PorcoWatch Face', url: 'https://apps.garmin.com/apps/89e8af4c-15e0-4471-a57f-890258f73c90', img: '',
    en: { desc: 'Free Garmin watch face with the next match at its centre, countdown, weather, battery and a LIVE indicator.', cta: 'Garmin Connect IQ' },
    pt: { desc: 'Mostrador Garmin gratuito com o próximo jogo no centro, contagem, clima, bateria e indicador AO VIVO.', cta: 'Garmin Connect IQ' } },
  { mono: 'PA', chip: 'Connect IQ · app', name: 'PorcoWatch App', url: 'https://apps.garmin.com/apps/f8e633ad-e267-436f-849a-220fd850f214', img: '',
    en: { desc: 'Garmin watch app that goes with the PorcoWatch face.', cta: 'Garmin Connect IQ' },
    pt: { desc: 'App para relógios Garmin que acompanha o mostrador PorcoWatch.', cta: 'Garmin Connect IQ' } },
  { mono: 'VW', chip: 'ESP32 · AIS', name: 'Vessel Wall', url: '#products', img: '',
    en: { desc: 'Wall display showing the ships around you in real time, from AIS data.', cta: 'see project' },
    pt: { desc: 'Display de parede com os navios ao redor em tempo real, a partir de dados AIS.', cta: 'ver projeto' } },
  { mono: 'BD', chip: 'desktop', name: 'BarbaDesktop', url: '#products', img: '',
    en: { desc: '[Short description of BarbaDesktop]', cta: 'see project' },
    pt: { desc: '[Descrição curta do BarbaDesktop]', cta: 'ver projeto' } },
  { mono: 'QT', chip: 'web app', name: 'Que time é o teu?', url: 'https://qj.barbaproductions.com/index.html', img: '',
    en: { desc: '[Short description of Que time é o teu?]', cta: 'open app' },
    pt: { desc: '[Descrição curta do Que time é o teu?]', cta: 'abrir app' } }
];
// Instagram tiles: put images in assets/instagram/ and set img + the post url.
const INSTAGRAM = Array.from({ length: 14 }, (_, i) => ({ img: '', url: 'https://www.instagram.com/barba.productions/' }));
// ──────────────────────────────────────────────────────────────

(() => {
  const $ = (s) => document.querySelector(s);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lang = 'en';

  /* ---------- language ---------- */
  function pickLang() {
    try { const saved = localStorage.getItem('bp-lang'); if (saved === 'en' || saved === 'pt') return saved; } catch (e) {}
    return (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  }
  function setLang(l) {
    lang = l;
    const T = window.I18N[l];
    document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
    document.title = T['meta.title'];
    const md = document.querySelector('meta[name="description"]'); if (md) md.content = T['meta.desc'];
    document.querySelectorAll('[data-i18n]').forEach((el) => { const v = T[el.dataset.i18n]; if (v) el.textContent = v; });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { const v = T[el.dataset.i18nHtml]; if (v) el.innerHTML = v; });
    document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    try { localStorage.setItem('bp-lang', l); } catch (e) {}
    buildCards(); renderFlow();
  }
  document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- carousel (3D coverflow) ---------- */
  const flow = $('#flow'), tabs = $('#tabs');
  let active = 0, timer = 0, cards = [];
  function buildCards() {
    flow.innerHTML = ''; tabs.innerHTML = '';
    cards = PRODUCTS.map((p, i) => {
      const t = p[lang];
      const a = document.createElement('article');
      a.className = 'card';
      a.setAttribute('aria-roledescription', 'slide');
      a.setAttribute('aria-label', (i + 1) + ' / ' + PRODUCTS.length + ': ' + p.name);
      const screen = p.img ? '<img src="' + p.img + '" alt="' + p.name + '">' : '<b>' + p.mono + '</b>';
      a.innerHTML = '<div class="screen">' + screen + '<span class="chiptag">' + p.chip + '</span></div>' +
        '<h3>' + p.name + '</h3><p>' + t.desc + '</p>' +
        '<a class="btn" href="' + p.url + '"' + (p.url.startsWith('http') ? ' target="_blank" rel="noopener"' : '') + '>' + t.cta + ' ↗</a>';
      a.addEventListener('click', (e) => { if (i !== active && !e.target.closest('a')) { e.preventDefault(); go(i); } });
      flow.appendChild(a);
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab');
      b.textContent = String(i + 1).padStart(2, '0');
      b.setAttribute('aria-label', window.I18N[lang]['products.show'] + ' ' + p.name);
      b.addEventListener('click', () => go(i));
      tabs.appendChild(b);
      return a;
    });
  }
  function renderFlow() {
    const n = cards.length, narrow = window.innerWidth < 720;
    const step = narrow ? 230 : 330, depth = narrow ? 160 : 200;
    cards.forEach((c, i) => {
      let d = i - active; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      const ad = Math.abs(d);
      c.style.transform = 'translateX(' + d * step + 'px) translateZ(' + -ad * depth + 'px) rotateY(' + d * -38 + 'deg)';
      c.style.opacity = ad > 2 ? 0 : 1 - ad * 0.25;
      c.style.zIndex = 10 - ad;
      c.style.pointerEvents = ad > 2 ? 'none' : 'auto';
      c.querySelectorAll('a').forEach((l) => l.tabIndex = d === 0 ? 0 : -1);
      c.setAttribute('aria-hidden', String(d !== 0));
    });
    tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(i === active)));
  }
  function go(i) { active = (i + cards.length) % cards.length; renderFlow(); restart(); }
  function restart() { clearInterval(timer); if (!reduce.matches) timer = setInterval(() => go(active + 1), 5000); }
  $('#prev').addEventListener('click', () => go(active - 1));
  $('#next').addEventListener('click', () => go(active + 1));
  flow.addEventListener('mouseenter', () => clearInterval(timer));
  flow.addEventListener('mouseleave', restart);
  flow.addEventListener('focusin', () => clearInterval(timer));
  flow.tabIndex = 0;
  flow.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(active - 1); if (e.key === 'ArrowRight') go(active + 1); });
  let sx = null;
  flow.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  flow.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1)); });
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : restart());

  /* ---------- the original logo, split into its own pieces ---------- */
  // positions in the original 3562 x 1024 artwork (gear + each letter), so it reassembles exactly
  const W = 3462, H = 1024;
  const PIECES = [{ src: 'gear.png', x: 32, y: 31, w: 967, h: 967, gear: true }]
    .concat([[1062, 1524], [1547, 2008], [2031, 2492], [2514, 2976], [2999, 3460]].map(([a, b], i) => ({ src: 'b' + i + '.png', x: a, y: 172, w: b - a + 1, h: 438 })))
    .concat([[1065, 1204], [1303, 1452], [1543, 1674], [1773, 1910], [2009, 2147], [2246, 2383], [2482, 2619], [2719, 2754], [2853, 2984], [3083, 3230], [3327, 3464]]
      .map(([a, b], i) => ({ src: 'p' + i + '.png', x: a, y: 696, w: b - a + 1, h: 226 })));
  const build = $('#logoBuild');
  const pieceEls = PIECES.map((p, i) => {
    const img = document.createElement('img');
    img.src = 'assets/logo/' + p.src; img.alt = ''; img.decoding = 'async';
    Object.assign(img.style, { left: p.x / W * 100 + '%', top: p.y / H * 100 + '%', width: p.w / W * 100 + '%', height: p.h / H * 100 + '%' });
    // where each piece flies in from (deterministic)
    p.dx = ((i * 137) % 300) - 150; p.dy = -120 - ((i * 71) % 160); p.rot = ((i * 53) % 120) - 60;
    build.appendChild(img);
    return img;
  });

  /* ---------- 3D print layers ---------- */
  const bed = $('#bed'), N = 14;
  const layers = Array.from({ length: N }, (_, i) => {
    const d = document.createElement('div'); d.className = 'layer on'; d.style.transform = 'translateZ(' + i * 9 + 'px)';
    bed.insertBefore(d, document.getElementById('bedTop')); return d;
  });
  $('#bedTop').style.transform = 'translateZ(' + (N * 9 + 6) + 'px)';

  /* ---------- instagram rows ---------- */
  INSTAGRAM.forEach((p, i) => {
    const a = document.createElement('a');
    a.className = 'post'; a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = p.img ? '<img src="' + p.img + '" alt="Instagram post ' + (i + 1) + '" loading="lazy">' : '@barba.productions';
    (i < 7 ? $('#row1') : $('#row2')).appendChild(a);
  });

  /* ---------- reveal on view ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.2 }) : null;
  document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i * 0.08) + 's'; io ? io.observe(el) : el.classList.add('in'); });

  /* ---------- scroll engine ---------- */
  const story = $('#process'), stage = story.querySelector('.story-stage');
  const steps = [...document.querySelectorAll('#steps li')];
  const live = [...document.querySelectorAll('#panelLive path')];
  const code = [...document.querySelectorAll('#code i')];
  const board = $('#board'), chip = board.querySelector('.chip');
  const printSec = $('#print'), rows = $('#rows'), row1 = $('#row1'), row2 = $('#row2');
  const bar = $('#progress');
  let ticking = false;

  function frame() {
    ticking = false;
    const vh = window.innerHeight, sy = window.scrollY;
    const doc = document.documentElement.scrollHeight - vh;
    bar.style.width = (doc > 0 ? sy / doc * 100 : 0) + '%';
    const still = reduce.matches;

    // hero board + gear
    const s = still ? 0 : Math.min(sy, 900);
    board.style.transform = 'rotateX(' + (55 - s * 0.02) + 'deg) rotateZ(' + (-35 + s * 0.06) + 'deg) translateY(' + (-s * 0.1) + 'px)';
    chip.style.transform = 'translateZ(' + (26 + s * 0.05) + 'px) rotate(' + (still ? 0 : sy * 0.4) + 'deg)';

    // story: 0..4
    const r = story.getBoundingClientRect();
    const sticky = getComputedStyle(stage).position === 'sticky';
    const p = still || !sticky ? 1 : clamp((80 - r.top) / Math.max(1, r.height - stage.offsetHeight));
    const q = p * 4, cur = Math.min(3, Math.floor(q));
    steps.forEach((li, i) => { li.classList.toggle('on', i <= cur); li.classList.toggle('cur', i === cur); });
    live.forEach((path) => path.style.strokeDashoffset = 340 * (1 - clamp(q - 0.6)));
    code.forEach((c, j) => { c.style.transformOrigin = 'left'; c.style.transform = 'scaleX(' + clamp((q - 1.6 - j * 0.15) / 0.5) + ')'; });
    const w = clamp((q - 2.4) / 1.4);
    PIECES.forEach((pc, i) => {
      const t = clamp((w - i * 0.03) / 0.45), e = 1 - Math.pow(1 - t, 3), k = 1 - e;
      const el = pieceEls[i];
      el.style.opacity = 0.08 + 0.92 * e;
      el.style.transform = pc.gear
        ? 'rotate(' + (k * -300) + 'deg) scale(' + (0.4 + 0.6 * e) + ')'
        : 'translate(' + pc.dx * k + 'px,' + pc.dy * k + 'px) rotate(' + pc.rot * k + 'deg)';
    });

    // 3D print
    const pr = printSec.getBoundingClientRect();
    const pp = still ? 1 : clamp((vh - pr.top) / (vh * 0.85));
    const done = Math.round(pp * N);
    layers.forEach((l, i) => l.classList.toggle('on', i < done));
    $('#layerTxt').textContent = String(done).padStart(2, '0') + '/' + N;
    const top = clamp((pp - 0.85) / 0.15);
    $('#bedTop').style.opacity = top;
    $('#bedTop').style.transform = 'translateZ(' + (N * 9 + 6) + 'px) rotate(' + (1 - top) * 180 + 'deg)';

    // instagram rows drift
    const ir = rows.getBoundingClientRect();
    const ip = still ? 0.5 : clamp((vh - ir.top) / (vh + ir.height));
    row1.style.transform = 'translateX(' + -ip * 500 + 'px)';
    row2.style.transform = 'translateX(' + (ip * 500 - 500) + 'px)';
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { renderFlow(); onScroll(); });
  reduce.addEventListener('change', () => { restart(); onScroll(); });

  $('#year').textContent = new Date().getFullYear();
  setLang(pickLang());
  restart();
  frame();
})();
