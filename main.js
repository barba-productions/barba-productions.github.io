// Barba Productions — site behaviour (no libraries).
// ───────────────────────── EDIT HERE ─────────────────────────
// Main products (carousel). "img" is optional: put a photo in assets/products/ and set e.g. img: 'assets/products/porcodesktop.jpg'
const PRODUCTS = [
  { mono: 'TC', chip: 'web app · tides · new', name: 'Tide Captain', url: 'https://barbaproductions.com/tidecaptain/', img: 'assets/products/tidecaptain/card.jpg',
    en: { desc: 'High and low tides for 5,778 stations: height now, the curve of the day, 7 days, sun and moon. Free, no login, works offline and installs on your phone.', cta: 'barbaproductions.com/tidecaptain' },
    pt: { desc: 'Marés altas e baixas em 5.778 estações: altura agora, curva do dia, 7 dias, sol e lua. Grátis, sem login, funciona sem internet e instala no celular.', cta: 'barbaproductions.com/tidecaptain' } },
  { mono: 'PX', chip: 'Wi-Fi · LED · new', name: 'Pixelify', url: 'https://barbaproductions.com/pixelify/', img: 'assets/products/pixelify/song.jpg',
    en: { desc: 'A light piece for the room where you listen: the cover, the title and the lyrics of the song that is playing, and a quiet clock when the music stops.', cta: 'barbaproductions.com/pixelify' },
    pt: { desc: 'Uma peça de luz para o ambiente onde você ouve música: a capa, o título e a letra do que está tocando, e um relógio discreto quando a música para.', cta: 'barbaproductions.com/pixelify' } },
  { mono: 'PD', chip: 'Wi-Fi · touch', name: 'PorcoDesktop', url: 'https://www.porcodesktop.com.br/', img: 'assets/products/porcodesktop/duo.jpg',
    en: { desc: 'A connected desk clock for Palmeiras fans: date, time and the next match with a countdown. At kick-off it switches to Live mode.', cta: 'porcodesktop.com.br' },
    pt: { desc: 'Relógio de mesa conectado para o torcedor palmeirense: data, hora e o próximo jogo com contagem regressiva. No apito inicial, entra no modo Ao Vivo.', cta: 'porcodesktop.com.br' } },
  { mono: 'QB', chip: 'web app · camera · new', name: 'QuickBox', url: 'https://quickbox.barbaproductions.com/', img: 'assets/products/quickbox/card.jpg',
    en: { desc: 'Measure a shipping box with your phone camera: fit the 3D-printed corner jig, take a photo and drag three dots. Runs in the browser, in inches or cm.', cta: 'quickbox.barbaproductions.com' },
    pt: { desc: 'Meça uma caixa de envio com a câmera do celular: encaixe o gabarito de canto impresso em 3D, tire uma foto e arraste três pontos. Roda no navegador, em polegadas ou cm.', cta: 'quickbox.barbaproductions.com' } },
  { mono: 'PW', chip: 'Connect IQ · face', name: 'PorcoWatch Face', url: 'https://apps.garmin.com/apps/89e8af4c-15e0-4471-a57f-890258f73c90', img: 'assets/products/porcowatch/face-active.jpg',
    en: { desc: 'Free Garmin watch face with the next Palmeiras match, a countdown, weather, battery and an AO VIVO indicator.', cta: 'Connect IQ Store' },
    pt: { desc: 'Mostrador Garmin gratuito com o próximo jogo do Palmeiras, contagem regressiva, clima, bateria e indicador AO VIVO.', cta: 'Connect IQ Store' } },
  { mono: 'PA', chip: 'Connect IQ · app', name: 'PorcoWatch App', url: 'https://apps.garmin.com/apps/f8e633ad-e267-436f-849a-220fd850f214', img: 'assets/products/porcowatch/app-live.jpg',
    en: { desc: 'Free Garmin app with a countdown to the next Palmeiras match, an AO VIVO screen and complications for FaceIt.', cta: 'Connect IQ Store' },
    pt: { desc: 'App Garmin gratuito com contagem regressiva para o próximo jogo do Palmeiras, tela AO VIVO e complicações para o FaceIt.', cta: 'Connect IQ Store' } },
  { mono: 'VW', chip: 'ESP32 · AIS', name: 'Vessel Wall', url: 'https://barbaproductions.com/vessel-wall/', img: 'assets/products/vesselwall/card.jpg',
    en: { desc: 'Wall display showing the ships around you in real time, from AIS data.', cta: 'barbaproductions.com/vessel-wall' },
    pt: { desc: 'Display de parede com os navios ao redor em tempo real, a partir de dados AIS.', cta: 'barbaproductions.com/vessel-wall' } },
  { mono: 'BD', chip: 'Wi-Fi · any team', name: 'BarbaDesktop', url: 'https://barbaproductions.com/barbadesktop/', img: 'assets/products/barbadesktop/card.jpg?v=2',
    en: { desc: 'The desk clock that shows the next match, the countdown and a heads-up when the ball is rolling. Handmade, by a fan for fans.', cta: 'barbaproductions.com/barbadesktop' },
    pt: { desc: 'O relógio de mesa que mostra o próximo jogo, a contagem regressiva e o aviso de bola rolando. Feito à mão, de torcedor para torcedor.', cta: 'barbaproductions.com/barbadesktop' } },
  { mono: 'QT', chip: 'web app · quiz', name: 'Que time é o teu?', url: 'https://quetimeteu.barbaproductions.com/', img: 'assets/products/quetimeteu/screen.jpg',
    en: { desc: 'Quiz about Brazilian Série A players: guess each player\'s club from photo, name, shirt number and position. Three lives and one skip.', cta: 'play now' },
    pt: { desc: 'Quiz dos jogadores do Brasileirão Série A: descubra o time de cada um pela foto, nome, camisa e posição. Três vidas e um pulo.', cta: 'jogar agora' } }
];
// Instagram tiles (Straight from the workbench): image in assets/instagram/, link to the post, label in EN/PT
const INSTAGRAM = [
  { img: 'barbadesktop.jpg', url: 'https://www.instagram.com/p/DZGkA16tCHY/', en: 'BarbaDesktop', pt: 'BarbaDesktop' },
  { img: 'hud.jpg', url: 'https://www.instagram.com/p/Daox8SjDdCW/', en: 'Heads-up display', pt: 'Heads-up display' },
  { img: 'porcodesktop.jpg', url: 'https://www.instagram.com/p/DUmTiveDWhd/', en: 'PorcoDesktop', pt: 'PorcoDesktop' },
  { img: 'pingpong.jpg', url: 'https://www.instagram.com/p/DP9nkiejrUa/', en: 'Ping pong scoreboard', pt: 'Placar de ping pong' },
  { img: 'clock3d.jpg', url: 'https://www.instagram.com/p/DJfiRRZty0X/', en: '3D-printed clock', pt: 'Relógio impresso em 3D' },
  { img: 'weather.jpg', url: 'https://www.instagram.com/p/DIo9tXqP9Iq/', en: 'Wi-Fi weather station', pt: 'Estação meteorológica Wi-Fi' },
  { img: 'coffee.jpg', url: 'https://www.instagram.com/p/C4S9Ei9M2YS/', en: 'Custom coffee stencils', pt: 'Moldes para café personalizado' },
  { img: 'porcodesktop-app.jpg', url: 'https://www.instagram.com/p/DVXADJ1DQ1t/', en: 'PorcoDesktop app', pt: 'App do PorcoDesktop' },
  { img: 'ledclock.jpg', url: 'https://www.instagram.com/p/DarSAy1Da19/', en: 'Barba LED Clock', pt: 'Barba LED Clock' },
  { img: 'vesselwall.jpg', url: 'https://www.instagram.com/p/Db17CqAjbKU/', en: 'Vessel Wall', pt: 'Vessel Wall' },
  { img: 'pillow.jpg', url: 'https://www.instagram.com/p/DfldobYDpdF/', en: 'Pillowcase clip', pt: 'Prendedor de fronha' }
];
// ──────────────────────────────────────────────────────────────

(() => {
  const $ = (s) => document.querySelector(s);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  // "calm" mode: phones, tablets and anyone with Reduce Motion on get a still, swipeable page;
  // desktop browsers get the full animated version
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 820px), (pointer: coarse)');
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
    buildCards(); renderFlow(); buildInsta(); makingLabel(); making.setAttribute('aria-label', T['print.alt']);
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
      const screen = p.img ? '<img src="' + p.img + '" alt="' + p.name + '" draggable="false">' : '<b>' + p.mono + '</b>';
      a.innerHTML = '<div class="screen">' + screen + '<span class="chiptag">' + p.chip + '</span></div>' +
        '<h3>' + p.name + '</h3><p>' + t.desc + '</p>' +
        (p.url ? '<a class="btn" href="' + p.url + '" target="_blank" rel="noopener">' + t.cta + ' ↗</a>' : '');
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
    if (reduce.matches) {
      cards.forEach((c) => { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; c.style.pointerEvents = '';
        c.removeAttribute('aria-hidden'); c.querySelectorAll('a').forEach((l) => l.removeAttribute('tabindex')); });
      tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(i === active)));
      return;
    }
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
  function go(i) {
    active = (i + cards.length) % cards.length; renderFlow(); restart();
    if (reduce.matches && cards[active]) flow.scrollTo({ left: cards[active].offsetLeft - flow.offsetLeft - (flow.clientWidth - cards[active].offsetWidth) / 2, behavior: 'auto' });
  }
  function restart() { clearInterval(timer); if (!reduce.matches) timer = setInterval(() => go(active + 1), 5000); }
  $('#prev').addEventListener('click', () => go(active - 1));
  $('#next').addEventListener('click', () => go(active + 1));
  flow.addEventListener('mouseenter', () => clearInterval(timer));
  flow.addEventListener('mouseleave', restart);
  flow.addEventListener('focusin', () => clearInterval(timer));
  flow.tabIndex = 0;
  flow.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(active - 1); if (e.key === 'ArrowRight') go(active + 1); });
  let sx = null;
  flow.addEventListener('pointerdown', (e) => { sx = reduce.matches ? null : e.clientX; }); // calm mode scrolls by itself
  flow.addEventListener('pointercancel', () => { sx = null; });
  // calm mode: the numbers follow the card in the middle of the screen
  flow.addEventListener('scroll', () => {
    if (!reduce.matches || !cards.length) return;
    const mid = flow.scrollLeft + flow.clientWidth / 2, at = (c) => Math.abs(c.offsetLeft - flow.offsetLeft + c.offsetWidth / 2 - mid);
    const near = cards.reduce((best, c, i) => at(c) < at(cards[best]) ? i : best, 0);
    if (near !== active) { active = near; tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(i === active))); }
  }, { passive: true });
  flow.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1)); });
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : restart());

  /* ---------- making-of clip (3D print section) ---------- */
  // plays on phones too, but only while it is on screen, and never by itself with Reduce Motion
  const making = $('#making'), makingBtn = $('#makingBtn');
  let makingWanted = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function makingLabel() { makingBtn.textContent = window.I18N[lang][making.paused ? 'print.play' : 'print.pause']; }
  making.addEventListener('play', makingLabel); making.addEventListener('pause', makingLabel);
  makingBtn.addEventListener('click', () => { makingWanted = making.paused; if (makingWanted) making.play().catch(() => {}); else making.pause(); });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { if (es[0].isIntersecting && makingWanted) making.play().catch(() => {}); else making.pause(); }, { threshold: 0.35 }).observe(making);

  /* ---------- instagram rows ---------- */
  // each row is repeated once so it never runs out while it drifts sideways
  function buildInsta() {
    const half = Math.ceil(INSTAGRAM.length / 2);
    [[$('#row1'), INSTAGRAM.slice(0, half)], [$('#row2'), INSTAGRAM.slice(half)]].forEach(([row, items]) => {
      row.innerHTML = '';
      [0, 1].forEach((copy) => items.forEach((p) => {
        const a = document.createElement('a');
        a.className = 'post'; a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
        if (copy) { a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; }
        const img = document.createElement('img');
        img.src = 'assets/instagram/' + p.img; img.alt = copy ? '' : p[lang]; img.loading = 'lazy'; img.width = 440; img.height = 440;
        const cap = document.createElement('span'); cap.className = 'cap mono'; cap.textContent = p[lang];
        a.append(img, cap); row.appendChild(a);
      }));
    });
  }

  /* ---------- reveal on view ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.2 }) : null;
  document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i * 0.08) + 's'; io ? io.observe(el) : el.classList.add('in'); });

  /* ---------- scroll engine ---------- */
  const board = $('#board'), chip = board.querySelector('.chip');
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
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { renderFlow(); onScroll(); });
  reduce.addEventListener('change', () => { renderFlow(); restart(); onScroll(); });

  $('#year').textContent = new Date().getFullYear();
  setLang(pickLang());
  restart();
  frame();
})();
