const $ = id => document.getElementById(id);
const L = {
  nb: { title: 'Julehuset', days: ['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'], date: (w, d) => `${w[0].toUpperCase() + w.slice(1)} ${d}. desember`,
    tap: 'Dagens vindu lyser. Trykk på det!', before: 'Første vindu åpner mandag 14. desember.', all: 'God jul!',
    locked: d => `Ikke ennå! Vindu ${d} åpner ${d}. desember.`, door: 'Døren åpner på julaften.', win: d => `Vindu ${d}`, doorName: 'Døren, julaften', isLocked: 'låst',
    scratch: 'Skrap med fingeren', scratchHint: 'Skrap bort frosten', opened: d => `Åpnet ${d}. desember`, skip: 'Åpne uten å skrape', back: 'Tilbake til huset', soon: 'Her kommer det snart noe.' },
  en: { title: 'The Christmas House', days: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], date: (w, d) => `${w} ${d} December`,
    tap: 'Today’s window is lit. Tap it!', before: 'The first window opens on Monday 14 December.', all: 'Merry Christmas!',
    locked: d => `Not yet! Window ${d} opens on ${d} December.`, door: 'The door opens on Christmas Eve.', win: d => `Window ${d}`, doorName: 'The door, Christmas Eve', isLocked: 'locked',
    scratch: 'Scratch with your finger', scratchHint: 'Scratch away the frost', opened: d => `Opened ${d} December`, skip: 'Open without scratching', back: 'Back to the house', soon: 'Something is coming here soon.' }
};
let data, t, key, current;

const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function load() {
  key = location.hash.slice(1);
  if (!key) key = store('julehuset-key') || '';
  if (!/^[\w-]{22}$/.test(key)) throw new Error('no key');
  const raw = b64(key);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', raw));
  const name = Array.from(hash.slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
  const res = await fetch(`data/${name}.bin`, { cache: 'no-cache' });
  if (!res.ok) throw new Error('no data');
  const buf = new Uint8Array(await res.arrayBuffer());
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, k, buf.slice(12));
  store('julehuset-key', key);
  return JSON.parse(new TextDecoder().decode(plain));
}
function store(k, v) {
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
}
const opened = () => (store('julehuset-open-' + key) || '').split(',').filter(Boolean).map(Number);

// 13 = nothing open yet, 24 = everything open
function today() {
  const n = new Date();
  if (n.getFullYear() < 2026 || (n.getFullYear() === 2026 && (n.getMonth() < 11 || n.getDate() < 14))) return 13;
  if (n.getFullYear() === 2026 && n.getDate() <= 24) return n.getDate();
  return 24;
}

const ORDER = [19, 23, 15, 21, 22, 14, 17, 20, 16, 18], STARRED = [23, 21, 17, 18];
const STAR = '<svg viewBox="0 0 62 62" aria-hidden="true"><path d="M31 2L37 20L55 11L46 29L60 33L44 40L51 58L34 48L31 61L27 48L11 58L18 40L2 33L16 29L7 11L25 20Z" fill="#ffd27a"/></svg>';
let shownDay;
function renderHouse() {
  const now = today(), done = opened();
  shownDay = now;
  const d = new Date();
  $('title').textContent = t.title;
  $('date').textContent = t.date(t.days[d.getDay()], d.getDate()).replace(/desember|December/, m => d.getMonth() === 11 ? m : d.toLocaleDateString(data.lang, { month: 'long' }));
  $('message').textContent = now < 14 ? t.before : (done.includes(now) && now === 24 ? t.all : t.tap);
  $('stage').querySelectorAll('button').forEach(b => b.remove());
  ORDER.forEach((num, i) => {
    const b = document.createElement('button');
    const locked = num > now, fresh = num === now && !done.includes(num), star = locked && STARRED.includes(num);
    b.type = 'button';
    b.className = 'win' + (fresh ? ' today' : locked ? (star ? ' star' : '') : ' past');
    b.style.left = ((i % 2 ? 186 : 84) - 30) / 3.6 + '%';
    b.style.top = (256 + Math.floor(i / 2) * 76 - 120) / 6.7 + '%';
    b.innerHTML = (star ? STAR : '') + `<span>${num}</span>`;
    b.setAttribute('aria-label', t.win(num) + (locked ? ', ' + t.isLocked : ''));
    b.onclick = () => locked ? ($('message').textContent = t.locked(num)) : openWindow(num);
    $('stage').append(b);
  });
  const door = document.createElement('button');
  door.type = 'button';
  door.className = 'door' + (now === 24 ? ' today' : '');
  door.innerHTML = now === 24 ? '24' : '<i>24</i>';
  door.setAttribute('aria-label', t.doorName + (now === 24 ? '' : ', ' + t.isLocked));
  door.onclick = () => now === 24 ? openWindow(24) : ($('message').textContent = t.door);
  $('stage').append(door);
}

const canvas = $('frost');
let ctx, cells, last;
function paintFrost() {
  const r = { width: canvas.offsetWidth, height: canvas.offsetHeight }, s = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = r.width * s; canvas.height = r.height * s;
  ctx = canvas.getContext('2d'); ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, 0, r.width, r.height);
  g.addColorStop(0, '#dfe8ff'); g.addColorStop(.5, '#a9bbe6'); g.addColorStop(1, '#cdd9fa');
  ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x = (i * 97) % r.width, y = (i * 61) % r.height, l = 6 + (i % 5) * 3;
    ctx.beginPath();
    for (let a = 0; a < 3; a++) { const dx = Math.cos(a * Math.PI / 3) * l, dy = Math.sin(a * Math.PI / 3) * l; ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); }
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = 56; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round';
  cells = [];
  for (let x = 20; x < r.width; x += 30) for (let y = r.height * .15; y < r.height; y += 30) cells.push({ x, y });
  cells.total = cells.length;
}
function scratch(e) {
  const r = canvas.getBoundingClientRect();
  // the frame may still be zooming in, so map through its current scale
  const x = (e.clientX - r.left) * canvas.offsetWidth / r.width, y = (e.clientY - r.top) * canvas.offsetHeight / r.height;
  const from = last || { x, y: y + .1 };
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(x, y); ctx.stroke();
  last = { x, y };
  $('scratchhint').hidden = true;
  const total = cells.total;
  const left = cells.filter(c => (c.x - x) ** 2 + (c.y - y) ** 2 > 28 * 28);
  left.total = total; cells = left;
  if (left.length < total * .45) reveal();
}
canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); last = null; scratch(e); };
canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) scratch(e); };

function reveal(instant) {
  const done = opened();
  if (!done.includes(current)) store('julehuset-open-' + key, done.concat(current).join(','));
  canvas.style.opacity = 0; canvas.style.pointerEvents = 'none';
  if (instant === true) canvas.hidden = true; else setTimeout(() => canvas.hidden = true, 500);
  $('scratchhint').hidden = true; $('reveal').hidden = true;
  $('letter').removeAttribute('aria-hidden');
  $('whint').textContent = t.opened(current);
  const treat = data.treat && data.treat[current >= 18 && data.treat.later ? 'later' : 'now'];
  $('treat').hidden = !treat;
  if (treat) { $('ttitle').textContent = treat[0]; $('ttext').textContent = treat[1]; }
  // the sweets card takes room from the window, so fit again once it shows
  fitLetter($('letter').querySelector('p'));
}
// Turns bare web addresses (like example.org) into safe links; everything else stays plain text.
function linkify(el, text) {
  const re = /\b((?:[a-z0-9-]+\.)+(?:xyz|org|com|net|no|io|dev|app))(?![a-z0-9-])/gi;
  let last = 0, m;
  while ((m = re.exec(text))) {
    el.append(text.slice(last, m.index));
    const a = document.createElement('a');
    a.textContent = m[1]; a.href = 'https://' + m[1];
    a.target = '_blank'; a.rel = 'noopener noreferrer';
    el.append(a);
    last = m.index + m[0].length;
  }
  el.append(text.slice(last));
}

function openWindow(num) {
  current = num;
  $('house').hidden = true; $('window').hidden = false;
  $('wtitle').textContent = t.win(num);
  $('whint').textContent = t.scratchHint;
  $('letter').innerHTML = '';
  const p = document.createElement('p'), s = document.createElement('strong');
  linkify(p, data.texts[num] || t.soon);
  s.textContent = data.texts[num] ? data.sign : '';
  const head = data.heads && data.heads[num];
  if (head) { const h = document.createElement('h3'); h.textContent = head; $('letter').append(h); }
  $('letter').append(p, s);
  $('letter').setAttribute('aria-hidden', 'true');
  $('scratchhint').textContent = t.scratch;
  $('reveal').textContent = t.skip; $('back').textContent = t.back;
  canvas.setAttribute('aria-label', t.scratch);
  canvas.hidden = false; canvas.style.opacity = 1; canvas.style.pointerEvents = '';
  $('reveal').hidden = false; $('scratchhint').hidden = false; $('treat').hidden = true;
  if (opened().includes(num)) reveal(true); else paintFrost();
  fitLetter(p);
  document.fonts.ready.then(() => fitLetter(p));
  $('wtitle').focus({ preventScroll: true });
}
// shrink long letters a little so nothing hides below the fold
function fitLetter(p) {
  const box = p.closest('.scroll');
  p.style.fontSize = '';
  for (let size = parseFloat(getComputedStyle(p).fontSize); size > 14 && box.scrollHeight > box.clientHeight; size -= .5) p.style.fontSize = size - .5 + 'px';
}
$('reveal').onclick = () => reveal();
$('back').onclick = () => { $('window').hidden = true; $('house').hidden = false; renderHouse(); };

function snow() {
  const dot = (css) => { const s = document.createElement('span'); s.className = 'dot'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = css; $('house').prepend(s); return s; };
  for (let i = 0; i < 14; i++) dot(`width:${2 + i % 2}px;height:${2 + i % 2}px;left:${(i * 137) % 97}%;top:${(i * 53) % 34 + 2}%`);
  for (let i = 0; i < 46; i++) {
    const s = 2 + (i % 4);
    const f = dot(`width:${s}px;height:${s}px;top:-2%;left:${((i * 83) % 390) / 3.9}%;z-index:2;animation:fall ${9 + (i * 7) % 9}s linear ${-((i * 13) % 17)}s infinite`);
    $('house').append(f);
  }
}
async function start() {
  try { data = await load(); }
  catch (e) { $('nokey').hidden = false; return; }
  t = L[data.lang];
  document.documentElement.lang = data.lang;
  document.title = t.title;
  $('house').hidden = false;
  snow(); renderHouse();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && data && today() !== shownDay && !$('house').hidden) renderHouse(); });
addEventListener('hashchange', () => location.reload());
start();
