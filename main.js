// Barba Productions — site behaviour (no libraries).
// ───────────────────────── EDIT HERE ─────────────────────────
// Main products (carousel). "img" is optional: put a photo in assets/products/ and set e.g. img: 'assets/products/porcodesktop.jpg'
const PRODUCTS = [
  { mono: 'PD', chip: 'Wi-Fi · touch', name: 'PorcoDesktop', url: '#porcodesktop', img: 'assets/products/porcodesktop/duo.jpg',
    en: { desc: 'Connected desk clock with the next Palmeiras match and a countdown; at kick-off it switches to Live mode.', cta: 'see details' },
    pt: { desc: 'Relógio de mesa conectado com o próximo jogo do Palmeiras e contagem regressiva; no apito inicial entra no modo Ao Vivo.', cta: 'ver detalhes' } },
  { mono: 'PW', chip: 'Connect IQ · face', name: 'PorcoWatch Face', url: '#porcowatch', img: 'assets/products/porcowatch/face-active.jpg',
    en: { desc: 'Free Garmin watch face with the next match at its centre, countdown, weather, battery and a LIVE indicator.', cta: 'see details' },
    pt: { desc: 'Mostrador Garmin gratuito com o próximo jogo no centro, contagem, clima, bateria e indicador AO VIVO.', cta: 'ver detalhes' } },
  { mono: 'PA', chip: 'Connect IQ · app', name: 'PorcoWatch App', url: '#porcowatch', img: 'assets/products/porcowatch/app-live.jpg',
    en: { desc: 'Free Garmin app with a countdown to the next Palmeiras match, an AO VIVO screen and complications for FaceIt.', cta: 'see details' },
    pt: { desc: 'App Garmin gratuito com contagem regressiva para o próximo jogo do Palmeiras, tela AO VIVO e complicações para o FaceIt.', cta: 'ver detalhes' } },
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
    document.querySelectorAll('[data-src-' + l + ']').forEach((im) => { im.src = im.getAttribute('data-src-' + l); });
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

  /* ---------- PixelFan demo grid: a heart in the PixelFan colours ---------- */
  const pix = $('#pixgrid'), GW = 22, GH = 13, PAL = ['#0A84FF', '#7CBB00', '#FFB900', '#FF5A00'];
  const pixels = [];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const nx = (x - (GW - 1) / 2) / 7.2, ny = -(y - GH / 2 + 1) / 6.2;
    const v = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * Math.pow(ny, 3);   // heart curve
    const on = v <= 0, el = document.createElement('i');
    pix.appendChild(el);
    pixels.push({ el, on, c: PAL[Math.floor((x / GW) * 4)], t: ((x * 7 + y * 13) % 23) / 23 });
  }
  const tilts = [...document.querySelectorAll('[data-tilt]')];

  const storyProduct = $('#storyProduct'), pdTilt = $('#pdTilt'), pdGallery = $('#pdGallery'), spot = $('#porcodesktop');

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
    // step 4: the finished product (PorcoDesktop) turns in from the side
    const w = clamp((q - 2.6) / 1.2), e = 1 - Math.pow(1 - w, 3), k = 1 - e;
    storyProduct.style.opacity = 0.06 + 0.94 * e;
    storyProduct.style.transform = 'perspective(700px) translateY(' + k * 90 + 'px) rotateY(' + k * -75 + 'deg) scale(' + (0.7 + 0.3 * e) + ')';

    // product spotlight: tilt + gallery drift
    const sr = spot.getBoundingClientRect();
    const sp = still ? 0.5 : clamp((vh - sr.top) / (vh + sr.height));
    if (window.innerWidth >= 720) pdTilt.style.transform = 'rotateY(' + (-24 + sp * 30) + 'deg) rotateX(' + (8 - sp * 8) + 'deg)';
    pdGallery.style.transform = 'translateX(' + (still ? 0 : -sp * Math.max(0, pdGallery.scrollWidth - window.innerWidth + 48)) + 'px)';

    // generic tilts on spotlights
    if (window.innerWidth >= 720) tilts.forEach((el) => {
      const r2 = el.getBoundingClientRect(), tp = still ? 0.5 : clamp((vh - r2.top) / (vh + r2.height));
      el.style.transform = 'rotateY(' + (18 - tp * 30) + 'deg) rotateX(' + (8 - tp * 10) + 'deg)';
    });
    // PixelFan grid "goes live" as you scroll
    const gr = pix.getBoundingClientRect();
    const gp = still ? 1 : clamp((vh - gr.top) / (vh * 0.75));
    pixels.forEach((p) => {
      const lit = p.on && p.t < gp * 1.05;
      p.el.style.backgroundColor = lit ? p.c : '';
      p.el.style.boxShadow = lit ? '0 0 8px ' + p.c : '';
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
