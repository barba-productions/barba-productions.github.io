{
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const KEY = 'tide-captain', DAY = 86400, FOOT = 304.8;
const WEEK = ['#1a587d', '#174e71', '#144565', '#113b59', '#10375a', '#0f324d', '#0d2a42'];
const LAST_DATE = '2035-12-31';
const LIMIT = 150;                     // km: farther than this is not the same tide

let stations = [], cities = [], zones = [], byNumber = new Map();
let guess = null, station, engine, spot = null, day = null, cursor = null, view = null, near = [];
const shards = {};
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const isUS = /^en-US|^es-US/.test(navigator.language);
const prefs = { feet: saved.feet ?? isUS, h24: saved.h24 ?? !isUS };
let lang = 'en';
try { lang = localStorage.getItem('bp-lang') || (navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'); } catch { lang = navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'; }
if (lang !== 'pt') lang = 'en';
let T = WORDS[lang];
const save = more => { Object.assign(saved, more); try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };
const now = () => Math.floor(Date.now() / 1000);
// Country names come in English: this gives them in Portuguese, for the screen and for the search
const countries = new Map();
try { const en = new Intl.DisplayNames('en', { type: 'region' }), pt = new Intl.DisplayNames('pt-BR', { type: 'region' });
  for (let i = 0; i < 676; i++) { const code = String.fromCharCode(65 + Math.floor(i / 26), 65 + i % 26), name = en.of(code); if (name !== code) countries.set(name, pt.of(code)); }
  for (const [name, own] of Object.entries({ 'The Bahamas': 'Bahamas', 'Federated States of Micronesia': 'Micronésia', "Cote d'Ivoire": 'Costa do Marfim', Turkiye: 'Turquia', 'Western Samoa': 'Samoa', 'Antigua and Barbuda': 'Antígua e Barbuda', 'Virgin Islands': 'Ilhas Virgens', 'Saint Lucia': 'Santa Lúcia',
    'Turks and Caicos Islands': 'Ilhas Turcas e Caicos', 'Saint Vincent and the Grenadines': 'São Vicente e Granadinas', 'Trinidad and Tobago': 'Trinidad e Tobago', 'Republic of the Congo': 'República do Congo', 'Sao Tome and Principe': 'São Tomé e Príncipe', 'Saint Helena': 'Santa Helena', 'Saint Barthélemy': 'São Bartolomeu' })) countries.set(name, own); } catch {}
const inPortuguese = region => String(region || '').replace(/[^,]+$/, c => (/^\s/.test(c) ? ' ' : '') + (countries.get(c.trim()) || c.trim()));
const region = name => lang === 'pt' ? inPortuguese(name) : name || '';
const json = async file => { const r = await fetch(file); if (!r.ok) throw new Error(file); return r.json(); };

// ---- words and numbers
const km = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((b[0] - a[0]) * Math.PI / 360) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin((b[1] - a[1]) * Math.PI / 360) ** 2));
const far = (a, b) => { const d = km(a, b) * (prefs.feet ? .621371 : 1); return d < .95 ? T.here : T.away(`${Math.round(d)} ${prefs.feet ? 'mi' : 'km'}`); };
const height = mm => { const v = Math.round(mm / (prefs.feet ? FOOT : 1000) * (prefs.feet ? 10 : 100)) / (prefs.feet ? 10 : 100); const text = (v || 0).toFixed(prefs.feet ? 1 : 2); return lang === 'pt' ? text.replace('.', ',') : text; };
const unit = () => prefs.feet ? 'ft' : 'm';
const formats = {};
const local = t => {
  const f = formats[station.zone] ??= new Intl.DateTimeFormat('en-US', { timeZone: station.zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const p = {}; for (const x of f.formatToParts(t * 1000)) p[x.type] = +x.value; return p;
};
const midnight = (y, m, d) => { const wall = Date.UTC(y, m - 1, d) / 1000; let t = wall; for (let i = 0; i < 2; i++) { const p = local(t); t += wall - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) / 1000; } return t; };
const startOf = (t, add = 0) => { const p = local(t); return midnight(p.year, p.month, p.day + add); };
const time = t => { const p = local(t), m = String(p.minute).padStart(2, '0'); return prefs.h24 ? `${String(p.hour).padStart(2, '0')}:${m}` : `${p.hour % 12 || 12}:${m} ${p.hour < 12 ? 'AM' : 'PM'}`; };
const date = (t, o) => new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : isUS ? 'en-US' : 'en-GB', { timeZone: station.zone, ...o }).format(t * 1000);
const iso = t => { const p = local(t); return [p.year, String(p.month).padStart(2, '0'), String(p.day).padStart(2, '0')].join('-'); };
const span = s => { const m = Math.ceil(s / 60), h = Math.floor(m / 60); return h ? `${h}h${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const hourOf = t => { const p = local(t); return p.hour + p.minute / 60; };
let hush; const toast = words => { $('toast').textContent = words; clearTimeout(hush); hush = setTimeout(() => $('toast').textContent = '', 3500); };

// ---- station
async function open(number, options = {}) {
  const row = byNumber.get(number), k = Math.floor(number / 50), file = `data/t${k}.json`;
  try {
    const list = await (shards[k] ??= json(file));
    station = { ...list.find(s => s.i === number), number, name: row[1], region: row[2], spot: [row[3], row[4]], zone: zones[row[5]], water: row[6] };
  } catch { delete shards[k]; toast(T.failStation); return false; }
  keepOffline(file);
  if ('spot' in options) spot = options.spot;
  engine = null; day = null; cursor = null;
  $('find').hidden = true; $('place').hidden = $('tides').hidden = false;
  guess = options.guess || null;
  if (options.keep) { save({ station: number, recent: [number, ...(saved.recent || []).filter(n => n !== number)].slice(0, 4) }); toast(T.saved(station.name)); }
  if ($('picker').open) $('picker').close();
  draw();
  return true;
}
// The service worker starts after the first station is read, so that file is saved here
const keepOffline = async file => { try { await navigator.serviceWorker.ready; const c = await caches.open('tide-captain-data-1'); if (!await c.match(file)) await c.add(file); } catch {} };
const nearest = (at, count, isBest) => stations.filter(s => !isBest || s[7]).map(s => [s, km(at, [s[3], s[4]])]).sort((a, b) => a[1] - b[1]).slice(0, count).map(x => x[0]);

function draw() {
  const t = now(), zone = station.zone, here = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const offset = z => new Date(new Date(t * 1000).toLocaleString('en-US', { timeZone: z })) - 0;
  $('name').textContent = station.name;
  $('confirm').hidden = !guess;
  if (guess) { $('ask').textContent = T.guessTitle(guess); $('why').textContent = T.guessText; }
  $('detail').textContent = [region(station.region), T[station.water], spot && far(spot, station.spot), offset(zone) !== offset(here) && T.localTime(time(t))].filter(Boolean).join(' · ');
  for (const [id, on] of [['unit-ft', prefs.feet], ['unit-m', !prefs.feet], ['clock-12', !prefs.h24], ['clock-24', prefs.h24]]) $(id).setAttribute('aria-pressed', on);
  drawDial(); drawDay(); drawWeek(); drawSky(); drawNear();
}
const engineAt = t => { const y = new Date(t * 1000).getUTCFullYear(); return engine?.year === y && engine.of === station.number ? engine : engine = Object.assign(Tide.engine(station, y), { year: y, of: station.number }); };

// ---- dial: the 24 hour ring of the watch, noon at the top
const point = (angle, r) => { const a = angle * Math.PI / 180; return `${(227 + r * Math.sin(a)).toFixed(1)} ${(227 - r * Math.cos(a)).toFixed(1)}`; };
const arc = (from, to, r, pen, color, cap = 'butt') => `<path d="M${point(from, r)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, r)}" fill="none" stroke="${color}" stroke-width="${pen}" stroke-linecap="${cap}"/>`;
const ray = (a, r1, r2, pen, color) => `<path d="M${point(a, r1)}L${point(a, r2)}" stroke="${color}" stroke-width="${pen}"/>`;
const mark = (x, y, s, high) => `<path d="M${x} ${y + (high ? -s : s)}L${x - s} ${y + (high ? s : -s) * .8}H${x + s}z" fill="${high ? '#ff8a78' : '#35d0e8'}"/>`;
const DUSK = ['#3b2a6b', '#7b3f8f', '#c9508f', '#f36a78', '#ff9b55', '#ffb458'];
const label = (x, y, size, words, color, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" ${more}>${esc(words)}</text>`;
function drawDial() {
  const t = now(), e = engineAt(t), around = e.extremes(t - DAY, t + 2 * DAY);
  const next = around.find(x => x.t > t), last = around.filter(x => x.t <= t).pop(), then = around[around.indexOf(next) + 1];
  const start = startOf(t), end = startOf(t, 1), [rise, set] = Tide.sun(...station.spot, start + 43200), turn = h => (h - 12) * 15;
  let s = `<circle cx="227" cy="227" r="220" fill="#081829" stroke="#16304f" stroke-width="10"/>`;
  if (rise && set) {
    const a = turn(hourOf(rise)); let b = turn(hourOf(set)); if (b < a) b += 360;
    s += arc(a, b, 220, 10, '#2c78a6');
    for (let i = 0; i < 6; i++) s += arc(a + (i - 3) * 3.75, a + (i - 3) * 3.75 + 4, 220, 10, DUSK[i]) + arc(b + (i - 3) * 3.75, b + (i - 3) * 3.75 + 4, 220, 10, DUSK[5 - i]);
  }
  for (let i = 0; i < 48; i++) s += i % 12 ? ray(i * 7.5, i % 2 ? 209 : 205, 212, i % 2 ? 1 : 2, '#5f87a8') : ray(i * 7.5, 200, 212, 3, '#eaf4fb');
  const today = e.extremes(start, end), apart = (a, b) => { const d = Math.abs(a - b); return Math.min(d, 24 - d); };
  [[12, 227, 50], [18, 412, 233], [0, 227, 418], [6, 42, 233]].forEach(([h, x, y], i) => { if ([...today.map(d => d.t), t].every(v => apart(hourOf(v), h) > .9)) s += label(x, y, 16, (prefs.h24 ? ['12', '18', '00', '06'] : ['12P', '6P', '12A', '6A'])[i], '#9dbad2'); });
  for (const d of today) { const a = turn(hourOf(d.t)), k = d.high ? 1 : -1; s += `<path d="M${point(a, 194 + k * 8)}L${point(a - 2.4, 194 - k * 6)}L${point(a + 2.4, 194 - k * 6)}z" fill="${d.high ? '#ff8a78' : '#35d0e8'}"/>`; }
  s += ray(turn(hourOf(t)), 196, 226, 5, '#f0509a');
  const mm = e.at(t), rising = !next || next.high, color = rising ? '#ff8a78' : '#35d0e8';
  if (next && last) {
    const part = (t - last.t) / (next.t - last.t), at = -90 + 180 * part;
    s += arc(-90, 90, 150, 14, '#16385a') + (part > .01 ? arc(-90, at, 150, 14, color) : '') + ray(at, 138, 162, 6, '#f0509a');
    s += label(98, 254, 16, time(last.t), last.high ? '#ff8a78' : '#35d0e8') + label(356, 254, 16, time(next.t), next.high ? '#ff8a78' : '#35d0e8');
  }
  s += label(227, 128, 18, T.now, '#9dbad2');
  s += `<text x="227" y="206" text-anchor="middle" fill="#eaf4fb" font-size="88" style="font-weight:700">${height(mm)}<tspan font-size="28" dx="6" fill="#9dbad2">${unit()}</tspan></text>`;
  s += `<text id="trend" x="232" y="252" text-anchor="middle" font-size="18" fill="${color}">${rising ? T.rising : T.falling} <tspan fill="#eaf4fb">${height(Math.abs(e.rate(t)))} ${unit()}/h</tspan></text>`.replace('x="232"', 'x="240"');
  if (next) {
    s += label(227, 304, 32, `${next.high ? T.high : T.low} ${time(next.t)}`, '#eaf4fb', 'style="font-weight:700"') + label(227, 332, 20, `${T.in(span(next.t - t))} · ${height(next.mm)} ${unit()}`, '#9dbad2');
    if (then) s += label(227, 370, 17, T.then(then.high ? T.high : T.low, time(then.t)), then.high ? '#ff8a78' : '#35d0e8');
  }
  $('dial').innerHTML = s;
  const box = $('trend').getBBox(); $('dial').insertAdjacentHTML('beforeend', mark(box.x - 14, 246, 8, rising));
  $('dial').setAttribute('aria-label', T.dial(`${height(mm)} ${unit()}`, rising ? T.rising : T.falling, next?.high ? T.high : T.low, next ? time(next.t) : ''));
}

// ---- day: curve to drag and the list of highs and lows
function drawDay() {
  const t = now(), isNow = day === null, start = isNow ? t - 21600 : day, end = isNow ? t + DAY : startOf(day, 1);
  const base = isNow ? startOf(t) : day, e = engineAt(isNow ? t : day + 43200);
  const points = e.curve(start, end, 600), tides = e.extremes(start, end), list = e.extremes(base, startOf(base, 1));
  const W = $('chart').clientWidth || 600, H = Math.max(300, $('chart').clientHeight), top = 14;
  let low = Math.min(...points.map(p => p[1])), high = Math.max(...points.map(p => p[1]));
  if (high - low < 300) { const mid = (high + low) / 2; low = mid - 150; high = mid + 150; }
  const x = v => (v - start) / (end - start) * W, y = mm => 78 + (H - 78 - 86) * (high - mm) / (high - low);
  const line = (a, drop) => a.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)} ${(y(p[1]) + drop).toFixed(1)}`).join('');
  const depth = H - y(high);
  let s = '';
  // daylight along the top edge, as on the ring
  s += `<rect width="${W}" height="8" fill="#16304f"/>`;
  for (let d = startOf(start, -1); d < end + DAY; d = startOf(d, 1)) {
    const [rise, set] = Tide.sun(...station.spot, d + 43200); if (!rise) continue;
    s += `<rect x="${x(rise)}" width="${x(set) - x(rise)}" height="8" fill="#2c78a6"/>`;
    for (let i = 0; i < 6; i++) for (const [at, c] of [[rise, DUSK[i]], [set, DUSK[5 - i]]]) s += `<rect x="${x(at + (i - 3) * 900)}" width="${x(900) - x(0) + .6}" height="8" fill="${c}"/>`;
  }
  ['#17527a', '#123f62', '#0e2f4c'].forEach((c, i) => s += `<path d="${line(points, depth * [0, .17, .36][i])}L${W} ${H}H0z" fill="${c}"/>`);
  const size = prefs.feet ? FOOT : 1000, step = [.1, .2, .5, 1, 2, 5, 10].find(v => (high - low) / size / v <= 4.5) || 20;
  for (let n = Math.ceil(low / size / step); n * step * size <= high; n++) s += `<path d="M0 ${y(n * step * size)}H${W}" stroke="#2f668f" stroke-width="1" opacity=".7"/>` + (points.some(p => x(p[0]) < 52 && Math.abs(y(p[1]) - y(n * step * size) + 9) < 15) ? '' : `<text x="8" y="${y(n * step * size) - 5}" font-size="13" fill="#9dbad2">${String(+(n * step).toFixed(1)).replace('.', lang === 'pt' ? ',' : '.')} ${unit()}</text>`);
  const every = W < 520 ? 6 : 3;
  for (let v = startOf(start); v < end; v += 3600) { const p = local(v); if (v <= start || p.minute || p.hour % every) continue;
    s += `<path d="M${x(v)} ${top}V${H}" stroke="#2f668f" stroke-width="1" opacity=".55"/>`;
    if (x(v) > 24 && x(v) < W - 24 && !(isNow && Math.abs(x(v) - x(t)) < 20)) s += label(x(v), H - 10, 14, p.hour ? (prefs.h24 ? String(p.hour).padStart(2, '0') + ':00' : `${p.hour % 12 || 12}${p.hour < 12 ? 'a' : 'p'}`) : date(v, { weekday: 'short' }), p.hour ? '#9dbad2' : '#eaf4fb'); }
  const past = points.filter(p => p[0] <= t), ahead = points.filter(p => p[0] >= t - 600);
  if (past.length > 1) s += `<path d="${line(past, 0)}" fill="none" stroke="#35d0e8" stroke-width="4"/>`;
  if (ahead.length > 1) s += `<path d="${line(ahead, 0)}" fill="none" stroke="#eaf4fb" stroke-width="4"/>`;
  for (const d of tides) { const X = x(d.t), Y = y(d.mm), c = d.high ? '#ff8a78' : '#8fe6f3', half = prefs.h24 ? 26 : 38;
    let at = Math.max(half, Math.min(W - half, X)); const line = x(t); if (isNow && Math.abs(at - line) < half + 4) at = at >= line ? line + half + 4 : line - half - 4;
    s += `<circle cx="${X}" cy="${Y}" r="6" fill="${c}"/>` + label(at, d.high ? Y - 32 : Y + 24, 17, time(d.t), c) + label(at, d.high ? Y - 14 : Y + 42, 15, `${height(d.mm)} ${unit()}`, '#eaf4fb'); }
  if (t >= start && t <= end) s += `<path d="M${x(t)} 0V${H}" stroke="#f0509a" stroke-width="3"/><circle cx="${x(t)}" cy="${y(e.at(t))}" r="9" fill="#eaf4fb"/><circle cx="${x(t)}" cy="${y(e.at(t))}" r="5.5" fill="#f0509a"/>`;
  s += '<g id="hand"></g>';
  $('chart').innerHTML = s;
  view = { start, end, W, H, x, y, e, isNow };
  if (cursor !== null && (cursor < start || cursor > end)) cursor = null;
  point2(cursor);
  $('date').textContent = isNow || base === startOf(t) ? T.today : base === startOf(t, 1) ? T.tomorrow : date(base, { weekday: 'short', day: 'numeric', month: 'short' });
  $('today').hidden = isNow; $('pick').value = iso(base); $('pick').min = iso(t); $('pick').max = LAST_DATE;
  $('before').disabled = base <= startOf(t); $('before').style.opacity = $('before').disabled ? .35 : 1;
  const next = list.find(d => d.t > t);
  $('list').innerHTML = list.map(d => `<li class="${d === next && base === startOf(t) ? 'next' : ''}"><span class="${d.high ? 'high' : 'low'}">${d.high ? T.high : T.low}${d === next && base === startOf(t) ? ', ' + T.next : ''}</span><b class="${d.t < t ? 'past' : ''}">${time(d.t)}</b><span>${height(d.mm)} ${unit()}</span></li>`).join('');
}
// The hand that follows the finger or the mouse
function point2(t) {
  const v = view, at = t ?? (v.isNow ? now() : v.start + 43200), mm = v.e.at(at), dir = (v.e.rate(at) > 0 ? T.rising : T.falling).toLowerCase();
  $('hand').innerHTML = t === null ? '' : `<path d="M${v.x(t)} 8V${v.H}" stroke="#ffb458" stroke-width="2"/><circle cx="${v.x(t)}" cy="${v.y(mm)}" r="7" fill="#ffb458"/>`;
  const words = `${date(at, { weekday: 'short' })} ${time(at)}: ${height(mm)} ${unit()}, ${dir}`;
  $('read').textContent = t === null ? matchMedia('(hover:hover)').matches ? T.point : T.drag : words;
  const c = $('chart'); c.setAttribute('aria-valuemin', 0); c.setAttribute('aria-valuemax', Math.round((v.end - v.start) / 600)); c.setAttribute('aria-valuenow', Math.round((at - v.start) / 600)); c.setAttribute('aria-valuetext', words);
}
const follow = ev => { const b = $('chart').getBoundingClientRect(); cursor = Math.round((view.start + (ev.clientX - b.left) / b.width * (view.end - view.start)) / 300) * 300; cursor = Math.max(view.start, Math.min(view.end, cursor)); point2(cursor); };
$('chart').addEventListener('pointerdown', follow);
$('chart').addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) follow(ev); });
$('chart').addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') { cursor = null; point2(null); } });
$('chart').addEventListener('keydown', ev => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (!d) return; ev.preventDefault(); cursor = Math.max(view.start, Math.min(view.end, (cursor ?? now()) + d * 900)); point2(cursor); });

// ---- week: seven layers of water
function drawWeek() {
  const t = now(), W = $('rows').clientWidth || 600, days = [];
  for (let i = 0; i < 7; i++) { const a = startOf(t, i), b = startOf(t, i + 1), e = engineAt(a + 43200); days.push({ a, b, curve: e.curve(a, b, 1200), tides: e.extremes(a, b) }); }
  const all = days.flatMap(d => d.curve.map(p => p[1])), low = Math.min(...all), high = Math.max(...all), range = Math.max(300, high - low);
  const top = days.flatMap(d => d.tides).filter(d => d.high).sort((a, b) => b.mm - a.mm)[0];
  const gut = Math.max(16, innerWidth * .04), side = W < 560 ? 62 : 130, small = W < 560;
  $('best').textContent = top ? T.highest(date(top.t, { weekday: 'long' }), time(top.t), `${height(top.mm)} ${unit()}`) : '';
  $('rows').innerHTML = days.map((d, i) => {
    const x = v => side + gut * .5 + (v - d.a) / (d.b - d.a) * (W - side - gut * .5), y = mm => 34 + 30 * (high - mm) / range;
    const path = `M0 ${y(d.curve[0][1]).toFixed(1)}L` + d.curve.map(p => `${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L');
    const has = top && d.tides.includes(top);
    let s = `<rect width="100%" height="93" fill="${i ? WEEK[i - 1] : '#1d6289'}"/><path class="fill" d="${path}V93H0z" fill="${WEEK[i]}"/><path d="${path}" fill="none" stroke="${has ? '#ff8a78' : '#2aa6be'}" stroke-width="${has ? 3 : 2}"/>`;
    s += `<text x="${gut}" y="84" font-size="${small ? 15 : 18}" fill="#eaf4fb">${date(d.a + 43200, small ? { weekday: 'short' } : { weekday: 'short', day: 'numeric', month: 'short' })}</text>`;
    for (const q of d.tides) { const h = small ? 21 : 32, X = Math.max(side + 18 + h, Math.min(W - h - 4, x(q.t))), words = small && !prefs.h24 ? time(q.t).replace(' AM', 'a').replace(' PM', 'p') : time(q.t);
      s += label(X, q.high ? y(q.mm) - 9 : y(q.mm) + 19, small ? 13 : 15, small ? words : `${words}`, q.high ? '#ffb0a3' : '#8fe6f3'); if (q.high) s += label(X, y(q.mm) + 19, small ? 13 : 15, height(q.mm), '#eaf4fb'); }
    return `<button type="button" data-day="${d.a}" aria-label="${esc(date(d.a + 43200, { weekday: 'long', day: 'numeric', month: 'long' }))}: ${d.tides.map(q => `${q.high ? T.high : T.low} ${time(q.t)} ${height(q.mm)} ${unit()}`).join(', ')}"><svg aria-hidden="true">${s}</svg></button>`;
  }).join('');
}
$('rows').onclick = ev => { const b = ev.target.closest('button'); if (b) { show(+b.dataset.day); $('day').scrollIntoView({ block: 'start' }); } };

// ---- sun and moon
function drawSky() {
  const t = now(), [rise, set] = Tide.sun(...station.spot, startOf(t) + 43200), at = (a, r) => `${(220 + r * Math.sin(a)).toFixed(1)} ${(186 - r * Math.cos(a)).toFixed(1)}`;
  let s = `<path d="M${at(-Math.PI / 2, 150)}A150 150 0 0 1 ${at(Math.PI / 2, 150)}" fill="none" stroke="#2c78a6" stroke-width="5"/>`;
  for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { const a = k * (Math.PI / 2 - i * .09), b = k * (Math.PI / 2 - (i + 1) * .09); s += `<path d="M${at(a, 150)}L${at(b, 150)}" stroke="${DUSK[i + 1]}" stroke-width="6"/>`; }
  if (rise && t > rise && t < set) { const [x, y] = at(-Math.PI / 2 + Math.PI * (t - rise) / (set - rise), 150).split(' '); s += `<circle cx="${x}" cy="${y}" r="21" fill="#0d2a42"/><circle cx="${x}" cy="${y}" r="15" fill="#ffb458"/>`; }
  s += `<path d="M30 186H410" stroke="#35d0e8" stroke-width="3"/>`;
  const v = Tide.moon(t), waxing = v < .5, side = waxing !== station.spot[0] < 0 ? 1 : -1, r = 46, k = Math.cos(2 * Math.PI * v);
  s += `<circle cx="220" cy="118" r="${r}" fill="#12304c" stroke="#5f87a8" stroke-width="2"/><path d="M220 ${118 - r}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} 220 ${118 + r}A${Math.abs(k) * r} ${r} 0 0 ${(k > 0) === (side > 0) ? 0 : 1} 220 ${118 - r}" fill="#eaf4fb"/>`;
  s += label(78, 218, 20, rise ? time(rise) : T.noRise, '#eaf4fb') + label(362, 218, 20, set ? time(set) : T.noSet, '#eaf4fb') + label(220, 214, 17, T.moons[Tide.moonName(t)], '#9dbad2');
  $('arch').innerHTML = s; $('arch').setAttribute('aria-label', T.sun(rise ? time(rise) : '-', set ? time(set) : '-', T.moons[Tide.moonName(t)]));
  const e = engineAt(t), list = e.extremes(startOf(t), startOf(t, 1)).map(d => d.mm), kind = Tide.kind(t);
  [$('kind').textContent, $('kind-text').textContent] = T.kinds[kind];
  const facts = [list.length > 1 && [T.range, `${height(Math.max(...list) - Math.min(...list))} ${unit()}`], [T.nextSpring, T.around(date(Tide.nextSpring(t), { weekday: 'short', day: 'numeric', month: 'short' }))], rise && [T.daylight, span(set - rise)], [T.from, T.datum]].filter(Boolean);
  $('facts').innerHTML = facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
}
function rowOf(s, from) { return `<button type="button" data-number="${s[0]}"><span>${esc(s[1])}<small>${esc([region(s[2]), T[s[6]]].filter(Boolean).join(' · '))}</small></span><em>${from ? far(from, [s[3], s[4]]) : ''}</em></button>`; }
function drawNear() { near = nearest(station.spot, 6).filter(s => s[0] !== station.number && km(station.spot, [s[3], s[4]]) <= 2 * LIMIT).slice(0, 5); $('near').innerHTML = near.map(s => `<li>${rowOf(s, station.spot)}</li>`).join(''); $('near').parentElement.hidden = !near.length; }
$('near').onclick = ev => { const b = ev.target.closest('button'); if (b) { open(+b.dataset.number, { keep: true }); scrollTo(0, 0); } };

// ---- search: city, harbor or station
function buildSearch(root, id) {
  root.innerHTML = `<form><label for="q-${id}" data-t="search"></label><input id="q-${id}" type="search" autocomplete="off" enterkeyhint="search"><button type="button" data-t="exact"></button></form><p class="say" role="status"></p><ul class="hits"></ul>`;
  const input = root.querySelector('input'), say = root.querySelector('.say'), hits = root.querySelector('.hits');
  let ticket = 0;
  const fill = rows => hits.innerHTML = rows.map(r => `<li>${r}</li>`).join('');
  function find() {
    ticket++;
    input.placeholder = T.sample;
    const words = plain(input.value).split(/[\s,]+/).filter(Boolean);
    if (!words.length) { const r = (saved.recent || []).map(n => byNumber.get(n)).filter(Boolean); say.textContent = r.length ? T.recent : T.count(stations.length); return fill(r.map(s => rowOf(s, null))); }
    const match = s => words.every(w => s.key.includes(w)), first = (a, b) => b.key.startsWith(words[0]) - a.key.startsWith(words[0]);
    const towns = cities.filter(match).sort(first).slice(0, 5), found = stations.filter(match).sort(first).slice(0, 15);
    say.textContent = towns.length + found.length ? T.choose : T.nothing(input.value.trim());
    fill([...towns.map(c => { const s = byNumber.get(c[4]); return `<button type="button" data-number="${c[4]}" data-spot="${c[2]},${c[3]}"><span>${esc(c[0])}<small>${esc(region(c[1]))}, ${esc(T.uses(s[1]))}</small></span><em>${far([c[2], c[3]], [s[3], s[4]])}</em></button>`; }), ...found.map(s => rowOf(s, spot).replace('<small>', `<small>${T.station}, `))]);
  }
  function locate() {
    const mine = ++ticket;
    input.value = ''; fill([]); say.textContent = T.finding;
    if (!navigator.geolocation) { say.textContent = T.lost; return; }
    navigator.geolocation.getCurrentPosition(p => {
      if (mine !== ticket) return;
      spot = [p.coords.latitude, p.coords.longitude];
      const list = nearest(spot, 6, true).filter(s => km(spot, [s[3], s[4]]) <= LIMIT);
      say.textContent = list.length ? T.closest : T.inland(prefs.feet ? '90 mi' : '150 km');
      fill(list.map(s => rowOf(s, spot)));
    }, error => { if (mine === ticket) say.textContent = error.code === 1 ? T.denied : T.lost; }, { timeout: 15000, maximumAge: 600000 });
  }
  input.oninput = find;
  root.querySelector('form').onsubmit = ev => { ev.preventDefault(); hits.querySelector('button')?.click(); };
  root.querySelector('form button').onclick = locate;
  hits.onclick = async ev => { const b = ev.target.closest('button'); if (!b) return; if (await open(+b.dataset.number, { keep: true, ...(b.dataset.spot && { spot: b.dataset.spot.split(',').map(Number) }) })) { input.value = ''; scrollTo(0, 0); } };
  return { find, input, locate };
}
const page = buildSearch($('search-page'), 'page'), dialog = buildSearch($('search-dialog'), 'dialog');

// ---- first visit: the largest coastal city of the device's time zone
const canon = z => { try { return new Intl.DateTimeFormat('en', { timeZone: z }).resolvedOptions().timeZone; } catch { return z; } };
function start() {
  if (byNumber.has(saved.station)) return open(saved.station);
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone, same = new Set(zones.map((z, i) => canon(z) === mine ? i : -1));
  const city = cities.find(c => same.has(byNumber.get(c[4])[5]));
  return city ? open(city[4], { guess: city[0] }) : ask();
}
let problem = null;
function ask() { $('place').hidden = $('tides').hidden = true; $('find').hidden = false; $('search-page').hidden = problem; $('find-title').textContent = problem ? T.failTitle : T.whereTitle; $('find-text').textContent = problem ? T.failText : T.whereText; if (!problem) page.find(); return true; }

// ---- language, buttons
function speak() {
  T = WORDS[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'; document.title = T.title;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = T[e.dataset.t]);
  document.querySelectorAll('[data-t-label]').forEach(e => e.setAttribute('aria-label', T[e.dataset.tLabel]));
  $('credit').innerHTML = T.credit; $('watch').alt = T.watch;
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  if (!$('find').hidden && (stations.length || problem)) ask();
  if (station) draw();
}
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('bp-lang', lang); } catch {} speak(); });
const show = d => { const t = startOf(now()); day = d <= t ? null : d; cursor = null; drawDay(); };
$('change').onclick = () => { $('picker').showModal(); dialog.input.value = ''; dialog.find(); dialog.input.focus(); };
$('exact').onclick = () => { $('picker').showModal(); dialog.locate(); };
$('close').onclick = () => $('picker').close();
$('picker').onclick = ev => { if (ev.target === $('picker')) $('picker').close(); };
$('keep').onclick = () => { guess = null; $('confirm').hidden = true; save({ station: station.number, recent: [station.number, ...(saved.recent || []).filter(n => n !== station.number)].slice(0, 4) }); toast(T.saved(station.name)); };
$('before').onclick = () => show(startOf(day ?? now(), -1)); $('after').onclick = () => show(startOf(day ?? now(), 1)); $('today').onclick = () => show(0);
$('pick').onchange = ev => { const [y, m, d] = ev.target.value.split('-').map(Number); if (y >= 2026 && ev.target.value <= LAST_DATE) show(midnight(y, m, d)); };
for (const [id, set] of [['unit-ft', { feet: true }], ['unit-m', { feet: false }], ['clock-12', { h24: false }], ['clock-24', { h24: true }]]) $(id).onclick = () => { Object.assign(prefs, set); save(set); if (station) draw(); };
let wide = 0; const resize = new ResizeObserver(() => { if (station && !$('tides').hidden && wide !== innerWidth) { wide = innerWidth; drawDay(); drawWeek(); } }); resize.observe(document.body);
// Open for hours: the dial and the curve follow the clock, and a new day redraws everything
let drawnDay = '';
const tick = () => { if (!station || $('tides').hidden || document.hidden) return; const today = iso(now()); if (drawnDay && drawnDay !== today) { if (day !== null && day <= startOf(now())) day = null; draw(); } else { drawDial(); if (cursor === null && day === null) drawDay(); } drawnDay = today; };
setInterval(tick, 30000); document.addEventListener('visibilitychange', tick);

// ---- install: Android and computers offer a button; iPhone only has the written steps
let invitation;
const isApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
$('add').hidden = $('to-add').hidden = !!isApp;
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); invitation = ev; $('add-now').hidden = false; });
addEventListener('appinstalled', () => { $('add').hidden = $('to-add').hidden = true; });
$('add-now').onclick = async () => { if (!invitation) return; invitation.prompt(); await invitation.userChoice; invitation = null; $('add-now').hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

(async () => {
  speak();
  try {
    [stations, cities, zones] = await Promise.all([json('data/stations.json'), json('data/cities.json'), json('data/zones.json')]);
    for (const s of stations) { s.key = plain(`${s[1]} ${s[2] || ''} ${inPortuguese(s[2])}`); byNumber.set(s[0], s); }
    for (const c of cities) c.key = plain(`${c[0]} ${c[1]} ${inPortuguese(c[1])} ${ALIAS[c[0]] || ''}`);
    if (!await start()) throw new Error('station');
  } catch (error) { console.error(error); problem = true; ask(); }
  $('wait').hidden = true;
})();
}
