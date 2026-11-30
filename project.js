/* ============================================================
   TurfHub — script.js
   1 Data · 2 Storage layer · 3 State · 4 Utils · 5 Slots/pricing
   6 Renderers · 7 Modals · 8 Handlers · 9 Routing · 10 Init
   ============================================================ */

/* ---------------- 1. DATA (SEED) ---------------- */
const SPORTS = ['Box Cricket', '5-a-Side Football', 'Badminton Court', 'Tennis'];
const GRASS = ['FIFA-grade', 'Standard', 'Basic'];

const EQUIPMENT = [
  { id: 'bat', name: 'Cricket Bat', price: 80, icon: '🏏' },
  { id: 'ball', name: 'Cricket Ball', price: 50, icon: '🔴' },
  { id: 'football', name: 'Football', price: 100, icon: '⚽' },
  { id: 'racket', name: 'Badminton Rackets (pair)', price: 60, icon: '🏸' },
  { id: 'shuttle', name: 'Cork Shuttles (box)', price: 40, icon: '🪶' },
  { id: 'tennis', name: 'Tennis Racket', price: 90, icon: '🎾' }
];

const SEED_TURFS = [
  { id: 't1', name: 'Green Park Box Cricket Arena', sport: 'Box Cricket', locality: 'Green Park', price: 1200, dims: '110 x 70 ft', grass: 'FIFA-grade', flood: true, change: true, park: true, rating: 4.7 },
  { id: 't2', name: 'Lakeview Turf Club', sport: '5-a-Side Football', locality: 'Lakeview', price: 950, dims: '90 x 60 ft', grass: 'FIFA-grade', flood: true, change: true, park: true, rating: 4.5 },
  { id: 't3', name: 'Sector 12 Smash Court', sport: 'Badminton Court', locality: 'Sector 12', price: 400, dims: '44 x 20 ft', grass: 'Standard', flood: true, change: true, park: false, rating: 4.3 },
  { id: 't4', name: 'Model Town Tennis Hub', sport: 'Tennis', locality: 'Model Town', price: 700, dims: '78 x 36 ft', grass: 'Standard', flood: true, change: false, park: true, rating: 4.1 },
  { id: 't5', name: 'Riverside Cricket Cage', sport: 'Box Cricket', locality: 'Riverside', price: 1100, dims: '100 x 65 ft', grass: 'Standard', flood: true, change: true, park: true, rating: 4.4 },
  { id: 't6', name: 'Green Park Kicks', sport: '5-a-Side Football', locality: 'Green Park', price: 850, dims: '85 x 55 ft', grass: 'Basic', flood: false, change: true, park: true, rating: 3.9 },
  { id: 't7', name: 'Lakeview Shuttle Zone', sport: 'Badminton Court', locality: 'Lakeview', price: 450, dims: '44 x 20 ft', grass: 'Standard', flood: true, change: true, park: true, rating: 4.6 },
  { id: 't8', name: 'Sector 12 Box League', sport: 'Box Cricket', locality: 'Sector 12', price: 1300, dims: '120 x 75 ft', grass: 'FIFA-grade', flood: true, change: true, park: true, rating: 4.8 },
  { id: 't9', name: 'Model Town Fives', sport: '5-a-Side Football', locality: 'Model Town', price: 780, dims: '80 x 50 ft', grass: 'Basic', flood: true, change: false, park: false, rating: 3.8 },
  { id: 't10', name: 'Riverside Baseline', sport: 'Tennis', locality: 'Riverside', price: 650, dims: '78 x 36 ft', grass: 'Standard', flood: true, change: true, park: true, rating: 4.2 },
  { id: 't11', name: 'Green Park Shuttle Court', sport: 'Badminton Court', locality: 'Green Park', price: 380, dims: '40 x 20 ft', grass: 'Basic', flood: true, change: false, park: true, rating: 4.0 },
  { id: 't12', name: 'Lakeview Turf 24', sport: '5-a-Side Football', locality: 'Lakeview', price: 1500, dims: '100 x 64 ft', grass: 'FIFA-grade', flood: true, change: true, park: true, rating: 4.9 }
];

/* ---------------- 2. STORAGE LAYER ---------------- */
const KEYS = { turfs: 'th_turfs_v1', bookings: 'th_bookings_v1', wish: 'th_wish_v1', theme: 'th_theme_v1' };
const PIN = '1234';
const SURCHARGE = 100;

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const val = JSON.parse(raw);
    return val === null || val === undefined ? fallback : val;
  } catch (err) { return fallback; }
};
const write = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; }
  catch (err) { toast('Storage is full or blocked — changes not saved.', 'error'); return false; }
};

const db = {
  getTurfs() {
    const list = read(KEYS.turfs, null);
    if (!Array.isArray(list) || list.length === 0) { write(KEYS.turfs, SEED_TURFS); return SEED_TURFS.map(t => ({ ...t })); }
    return list.filter(t => t && t.id && t.name);
  },
  saveTurfs(list) { return write(KEYS.turfs, list); },
  addTurf(turf) { const l = db.getTurfs(); l.push(turf); db.saveTurfs(l); return turf; },
  deleteTurf(id) { db.saveTurfs(db.getTurfs().filter(t => t.id !== id)); },
  getBookings() { const l = read(KEYS.bookings, []); return Array.isArray(l) ? l.filter(b => b && b.id) : []; },
  saveBookings(list) { return write(KEYS.bookings, list); },
  addBooking(b) { const l = db.getBookings(); l.push(b); db.saveBookings(l); return b; },
  cancelBooking(id) {
    const l = db.getBookings();
    const b = l.find(x => x.id === id);
    if (!b) return false;
    b.cancelled = true; b.cancelledAt = new Date().toISOString();
    return db.saveBookings(l);
  },
  getWish() { const l = read(KEYS.wish, []); return Array.isArray(l) ? l.filter(x => typeof x === 'string') : []; },
  toggleWish(id) {
    const w = db.getWish(); const i = w.indexOf(id);
    if (i > -1) w.splice(i, 1); else w.push(id);
    write(KEYS.wish, w); return i === -1;
  }
};

/* ---------------- 3. STATE ---------------- */
const state = {
  turfs: [], wish: [], admin: false, theme: 'light',
  filters: { q: '', sport: 'All', locality: 'All', min: 200, max: 2000, sort: 'rating' },
  bookingTurfId: null, date: '', selected: [], equip: {},
  bookFilter: 'upcoming', quickDate: ''
};

/* ---------------- 4. UTILS ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = v => String(v === null || v === undefined ? '' : v)
  .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtHour = h => { const ap = h < 12 ? 'AM' : 'PM'; const hh = h % 12 === 0 ? 12 : h % 12; return `${hh} ${ap}`; };
const fmtDate = iso => { try { return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return iso; } };
const phoneRe = /^[6-9]\d{9}$/;
const emailRe = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

function toast(msg, type = 'success') {
  const wrap = $('#toasts');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3400);
}

const hash32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const seedReserved = (turfId, date, hour) => hash32(String(turfId) + date + hour) % 100 < 36;
const isConsecutive = hours => hours.every((h, i) => i === 0 || h === hours[i - 1] + 1);
const currentTurf = () => state.turfs.find(t => t.id === state.bookingTurfId) || null;

const slotRanges = hours => {
  const h = [...hours].sort((a, b) => a - b); if (!h.length) return '—';
  const out = []; let start = h[0], prev = h[0];
  for (let i = 1; i < h.length; i++) { if (h[i] === prev + 1) { prev = h[i]; continue; } out.push([start, prev]); start = prev = h[i]; }
  out.push([start, prev]);
  return out.map(([a, b]) => `${fmtHour(a)} – ${fmtHour(b + 1)}`).join(', ');
};

/* ---------------- 5. SLOTS & PRICING ---------------- */
const SLOT_HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 AM .. 10 PM start (ends 11 PM)

const bookedHours = (turfId, date) => {
  const set = new Set();
  db.getBookings().filter(b => !b.cancelled && b.turfId === turfId && b.date === date)
    .forEach(b => (b.hours || []).forEach(h => set.add(h)));
  return set;
};

const equipCost = () => EQUIPMENT.reduce((sum, e) => sum + (state.equip[e.id] || 0) * e.price, 0);
const surgeFor = hours => hours.filter(h => h >= 18).length * SURCHARGE;
const bookingTotal = turf => state.selected.length * (turf ? turf.price : 0) + surgeFor(state.selected) + equipCost();

const bookingStatus = b => {
  if (b.cancelled) return 'cancelled';
  const last = Math.max(...(b.hours || [22]));
  const end = new Date(`${b.date}T${pad(Math.min(last + 1, 23))}:59:00`);
  return end.getTime() >= Date.now() ? 'upcoming' : 'past';
};

const makeBookingId = () => `TRF-${todayISO().replace(/-/g, '')}-${Math.floor(Math.random() * 9000) + 1000}`;

/* ---------------- 6. RENDERERS ---------------- */
const skeletonCard = () =>
  `<div class="card pad" aria-hidden="true"><div style="height:14px;width:62%;background:var(--surface-2);border-radius:4px;margin-bottom:10px"></div><div style="height:10px;width:38%;background:var(--surface-2);border-radius:4px;margin-bottom:16px"></div><div style="height:70px;background:var(--surface-2);border-radius:8px"></div></div>`;

const facilityChips = t => `
  <span class="facility ok">🌱 ${esc(t.grass)}</span>
  <span class="facility ${t.flood ? 'ok' : 'no'}">💡 Floodlights ${t.flood ? '' : '(no)'}</span>
  <span class="facility ${t.change ? 'ok' : 'no'}">🚿 Changing ${t.change ? '' : '(no)'}</span>
  <span class="facility ${t.park ? 'ok' : 'no'}">🅿️ Parking ${t.park ? '' : '(no)'}</span>`;

const turfCard = t => {
  const fav = state.wish.includes(t.id);
  return `<article class="turf-card">
    <div class="turf-top">
      <button class="fav-btn ${fav ? 'active' : ''}" type="button" data-fav="${esc(t.id)}" aria-pressed="${fav}" aria-label="Toggle favourite for ${esc(t.name)}">${fav ? '❤️' : '🤍'}</button>
      <span class="turf-sport">${esc(t.sport)}</span>
      <h3 class="turf-name">${esc(t.name)}</h3>
      <p class="turf-locality">📍 ${esc(t.locality)}</p>
      <div class="facility-list">${facilityChips(t)}</div>
      <p class="turf-dims">📐 ${esc(t.dims)}</p>
      <div class="turf-foot">
        <span class="rating" aria-label="Rating ${esc(t.rating)} out of 5">⭐ ${esc(t.rating)}</span>
        <span class="price">${money(t.price)}<small>/hr</small></span>
      </div>
    </div>
    <div class="card-actions">
      <button class="btn ghost sm" type="button" data-details="${esc(t.id)}">View details</button>
      <button class="btn primary sm" type="button" data-book="${esc(t.id)}">Book now</button>
    </div>
  </article>`;
};

const renderFeatured = () => {
  const top = [...state.turfs].sort((a, b) => b.rating - a.rating).slice(0, 3);
  $('#featuredGrid').innerHTML = top.map(turfCard).join('') || '<p class="muted">No turfs available.</p>';
};

const filteredTurfs = () => {
  const f = state.filters, q = f.q.trim().toLowerCase();
  return state.turfs.filter(t => {
    if (f.sport !== 'All' && t.sport !== f.sport) return false;
    if (f.locality !== 'All' && t.locality !== f.locality) return false;
    if (Number(t.price) < f.min || Number(t.price) > f.max) return false;
    if (q && !`${t.name} ${t.locality} ${t.sport} ${t.grass}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => {
    if (f.sort === 'price-asc') return a.price - b.price;
    if (f.sort === 'price-desc') return b.price - a.price;
    return b.rating - a.rating;
  });
};

const renderTurfs = () => {
  const list = filteredTurfs();
  $('#resultCount').textContent = `${list.length} turf${list.length === 1 ? '' : 's'}`;
  $('#turfGrid').innerHTML = list.map(turfCard).join('');
  $('#emptyState').hidden = list.length > 0;
};

const renderSlots = () => {
  const t = currentTurf(); const grid = $('#slotGrid');
  if (!t) { grid.innerHTML = ''; return; }
  const date = state.date;
  const booked = bookedHours(t.id, date);
  grid.innerHTML = SLOT_HOURS.map(h => {
    const reserved = booked.has(h) || seedReserved(t.id, date, h);
    const sel = state.selected.includes(h);
    const cls = reserved ? 'reserved' : sel ? 'selected' : 'available';
    const price = reserved ? 'Booked' : money(t.price) + (h >= 18 ? ` +${SURCHARGE}` : '');
    return `<button type="button" class="slot ${cls}" data-hour="${h}" aria-pressed="${sel}" ${reserved ? 'disabled aria-disabled="true"' : ''}>
      ${fmtHour(h)}<span class="s-price">${price}</span></button>`;
  }).join('');
};

const renderEquip = () => {
  $('#equipList').innerHTML = EQUIPMENT.map(eq => {
    const q = state.equip[eq.id] || 0;
    return `<li class="equip-item">
      <div><strong>${eq.icon} ${esc(eq.name)}</strong><small>${money(eq.price)} each</small></div>
      <div class="qty">
        <button class="qty-btn" type="button" data-eq="${eq.id}" data-dir="-1" aria-label="Remove one ${esc(eq.name)}">−</button>
        <span class="qty-val" aria-live="polite">${q}</span>
        <button class="qty-btn" type="button" data-eq="${eq.id}" data-dir="1" aria-label="Add one ${esc(eq.name)}">+</button>
      </div></li>`;
  }).join('');
};

const renderSummary = () => {
  const t = currentTurf();
  const hours = state.selected.length;
  const rate = hours * (t ? t.price : 0);
  const surge = surgeFor(state.selected);
  const eq = equipCost();
  $('#selSlotText').textContent = hours ? `${slotRanges(state.selected)} · ${fmtDate(state.date)}` : 'No slots selected';
  $('#selHours').textContent = `${hours} hr${hours === 1 ? '' : 's'}`;
  $('#selRate').textContent = money(rate);
  $('#selSurge').textContent = money(surge);
  $('#selEquip').textContent = money(eq);
  $('#selTotal').textContent = money(rate + surge + eq);
};

const renderBookPage = () => {
  const t = currentTurf(); if (!t) return;
  $('#bookTurfName').textContent = t.name;
  $('#bookTurfMeta').textContent = `${t.sport} · ${t.locality} · ${t.dims} · ${t.grass}${t.flood ? ' · Floodlit' : ''} · ⭐ ${t.rating}`;
  $('#bookTurfPrice').innerHTML = `${money(t.price)}<small>/hr</small>`;
  const input = $('#bookingDate');
  input.min = todayISO();
  if (!input.value || input.value < todayISO()) input.value = state.date || todayISO();
  state.date = input.value;
  renderSlots(); renderEquip(); renderSummary();
};

const renderBookings = () => {
  const all = db.getBookings();
  const list = all.filter(b => state.bookFilter === 'all' ? true : bookingStatus(b) === state.bookFilter)
    .sort((a, b) => (a.date + pad(Math.min(...a.hours))).localeCompare(b.date + pad(Math.min(...b.hours))));
  $('#bookingsEmpty').hidden = list.length > 0;
  $('#bookingsList').innerHTML = list.map(b => {
    const st = bookingStatus(b);
    const eqs = EQUIPMENT.filter(e => (b.equipment || {})[e.id]).map(e => `${esc(e.name)} ×${b.equipment[e.id]}`).join(', ');
    return `<article class="bk-card">
      <div class="bk-head">
        <div><h3>${esc(b.turfName)}</h3><span class="bk-id">${esc(b.id)}</span></div>
        <span class="badge ${st}">${st}</span>
      </div>
      <div class="bk-grid">
        <div class="bk-item"><span>Date</span><strong>${esc(fmtDate(b.date))}</strong></div>
        <div class="bk-item"><span>Slots</span><strong>${esc(slotRanges(b.hours || []))}</strong></div>
        <div class="bk-item"><span>Sport</span><strong>${esc(b.sport)} · ${esc(b.locality)}</strong></div>
        <div class="bk-item"><span>Players</span><strong>${esc(b.players)}</strong></div>
        <div class="bk-item"><span>Booked by</span><strong>${esc(b.name)} · ${esc(b.phone)}</strong></div>
        <div class="bk-item"><span>Equipment</span><strong>${eqs || 'None'}</strong></div>
      </div>
      <div class="bk-foot">
        <span class="bk-total">${money(b.total)}</span>
        ${st === 'upcoming' ? `<button class="btn danger sm" type="button" data-cancel="${esc(b.id)}">Cancel booking</button>` : '<span class="muted small">No action available</span>'}
      </div>
    </article>`;
  }).join('');
};

const renderChart = (el, map) => {
  const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
  if (!entries.length) { el.innerHTML = '<p class="chart-empty">No active bookings yet.</p>'; return; }
  const max = Math.max(...entries.map(e => e[1]));
  el.innerHTML = entries.map(([label, val]) =>
    `<div class="chart-row"><span class="chart-label" title="${esc(label)}">${esc(label)}</span>
     <span class="chart-track"><span class="chart-fill" style="display:block;width:${(val / max * 100).toFixed(1)}%"></span></span>
     <span class="chart-val">${val}</span></div>`).join('');
};

const renderAdmin = () => {
  $('#adminLocked').hidden = state.admin;
  $('#adminPanel').hidden = !state.admin;
  if (!state.admin) return;
  const all = db.getBookings(); const active = all.filter(b => !b.cancelled);
  $('#statBookings').textContent = all.length;
  $('#statRevenue').textContent = money(active.reduce((s, b) => s + Number(b.total || 0), 0));
  $('#statTurfs').textContent = state.turfs.length;
  $('#statCancelled').textContent = all.filter(b => b.cancelled).length;
  const perTurf = {}, perSport = {};
  active.forEach(b => {
    const name = b.turfName || 'Removed turf';
    perTurf[name] = (perTurf[name] || 0) + 1;
    perSport[b.sport || 'Unknown'] = (perSport[b.sport || 'Unknown'] || 0) + 1;
  });
  renderChart($('#chartTurf'), perTurf);
  renderChart($('#chartSport'), perSport);
  $('#adminTurfList').innerHTML = state.turfs.map(t => `<li class="admin-row">
      <div><strong>${esc(t.name)}</strong><small>${esc(t.sport)} · ${esc(t.locality)} · ${money(t.price)}/hr · ⭐ ${esc(t.rating)}</small></div>
      <button class="btn danger sm" type="button" data-del="${esc(t.id)}">Delete</button></li>`).join('')
    || '<li class="muted small">No turfs listed.</li>';
};

/* ---------------- 7. MODALS ---------------- */
const anyModalOpen = () => $$('.modal').some(m => !m.hidden);
const openModal = id => {
  const m = $('#' + id); if (!m) return;
  m.hidden = false; document.body.classList.add('modal-open');
  const focusable = m.querySelector('button:not([disabled]), input, select, textarea');
  if (focusable) focusable.focus();
};
const closeModal = id => {
  const m = $('#' + id); if (!m) return;
  m.hidden = true;
  if (!anyModalOpen()) document.body.classList.remove('modal-open');
};

const openDetails = id => {
  const t = state.turfs.find(x => x.id === id);
  if (!t) { toast('That turf is no longer listed.', 'error'); return; }
  const wish = state.wish.includes(t.id);
  $('#detailsBody').innerHTML = `
    <span class="turf-sport">${esc(t.sport)}</span>
    <h2 id="detailsTitle">${esc(t.name)}</h2>
    <p class="muted">📍 ${esc(t.locality)} · ⭐ ${esc(t.rating)} · ${money(t.price)}/hour</p>
    <div class="detail-grid">
      <div class="detail-item"><span>Dimensions</span><strong>${esc(t.dims)}</strong></div>
      <div class="detail-item"><span>Grass quality</span><strong>${esc(t.grass)}</strong></div>
      <div class="detail-item"><span>Floodlights</span><strong>${t.flood ? 'Yes' : 'No'}</strong></div>
      <div class="detail-item"><span>Changing rooms</span><strong>${t.change ? 'Yes' : 'No'}</strong></div>
      <div class="detail-item"><span>Free parking</span><strong>${t.park ? 'Yes' : 'No'}</strong></div>
      <div class="detail-item"><span>Slots</span><strong>6 AM – 11 PM daily</strong></div>
    </div>
    <p class="hint">Floodlight surcharge of ${money(SURCHARGE)}/hour applies to slots after 6 PM. Equipment can be rented on the booking screen.</p>
    <div class="row">
      <button class="btn primary" type="button" data-book="${esc(t.id)}">Book this turf</button>
      <button class="btn ghost" type="button" data-fav="${esc(t.id)}">${wish ? '❤️ In favourites' : '🤍 Add to favourites'}</button>
    </div>`;
  openModal('detailsModal');
};

const showReceipt = b => {
  const eqs = EQUIPMENT.filter(e => (b.equipment || {})[e.id])
    .map(e => `<div class="receipt-row"><span>${esc(e.name)} ×${b.equipment[e.id]}</span><span>${money(e.price * b.equipment[e.id])}</span></div>`).join('')
    || '<div class="receipt-row"><span>Equipment</span><span>None</span></div>';
  $('#receiptBody').innerHTML = `
    <div class="receipt">
      <div class="receipt-head">
        <h3>TurfHub booking confirmed 🎉</h3>
        <p class="mono small">${esc(b.id)}</p>
      </div>
      <div class="receipt-row"><span>Turf</span><span>${esc(b.turfName)}</span></div>
      <div class="receipt-row"><span>Sport / locality</span><span>${esc(b.sport)} · ${esc(b.locality)}</span></div>
      <div class="receipt-row"><span>Date</span><span>${esc(fmtDate(b.date))}</span></div>
      <div class="receipt-row"><span>Slots</span><span>${esc(slotRanges(b.hours))}</span></div>
      <div class="receipt-row"><span>Court charges</span><span>${money(b.hours.length * b.rate)}</span></div>
      <div class="receipt-row"><span>Floodlight surcharge</span><span>${money(b.surge)}</span></div>
      ${eqs}
      <div class="receipt-row"><span>Player</span><span>${esc(b.name)} · ${esc(b.phone)}</span></div>
      <div class="receipt-row"><span>Players</span><span>${esc(b.players)}</span></div>
      ${b.notes ? `<div class="receipt-row"><span>Notes</span><span>${esc(b.notes)}</span></div>` : ''}
      <div class="receipt-total"><span>Total payable</span><span>${money(b.total)}</span></div>
    </div>`;
  openModal('receiptModal');
};

/* ---------------- 8. HANDLERS ---------------- */
const applyTheme = theme => {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  write(KEYS.theme, state.theme);
  $('#themeToggle').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  $('#themeToggle').setAttribute('aria-label', state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
};

const fillAllSelect = (el, items, firstLabel) => {
  el.innerHTML = `<option value="All">${esc(firstLabel)}</option>` + items.map(i => `<option value="${esc(i)}">${esc(i)}</option>`).join('');
};

const syncFilterUI = () => {
  const f = state.filters;
  $('#searchInput').value = f.q;
  $('#filterSport').value = f.sport;
  $('#filterLocality').value = f.locality;
  $('#sortBy').value = f.sort;
  $('#minPrice').value = f.min;
  $('#maxPrice').value = f.max;
  $('#priceLabel').textContent = `${money(f.min)} – ${money(f.max)}`;
};

const startBooking = id => {
  const t = state.turfs.find(x => x.id === id);
  if (!t) { toast('That turf is no longer available.', 'error'); return; }
  state.bookingTurfId = id;
  state.selected = [];
  state.equip = {};
  state.date = state.quickDate && state.quickDate >= todayISO() ? state.quickDate : todayISO();
  $('#bookingDate').value = state.date;
  renderBookPage();
  location.hash = '#book';
};

const handleTurfAction = e => {
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    const on = db.toggleWish(fav.dataset.fav);
    state.wish = db.getWish();
    $$(`[data-fav="${fav.dataset.fav}"]`).forEach(btn => {
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
      if (btn.classList.contains('fav-btn')) btn.textContent = on ? '❤️' : '🤍';
      else btn.textContent = on ? '❤️ In favourites' : '🤍 Add to favourites';
    });
    toast(on ? 'Added to favourites ❤️' : 'Removed from favourites');
    return;
  }
  const det = e.target.closest('[data-details]');
  if (det) { openDetails(det.dataset.details); return; }
  const bk = e.target.closest('[data-book]');
  if (bk) { closeModal('detailsModal'); startBooking(bk.dataset.book); }
};

const validateBooking = () => {
  const v = {
    name: $('#fName').value.trim(), phone: $('#fPhone').value.trim(),
    email: $('#fEmail').value.trim(), players: $('#fPlayers').value.trim(),
    notes: $('#fNotes').value.trim()
  };
  let ok = true;
  const set = (input, err, msg) => {
    const i = $('#' + input), e = $('#' + err);
    e.textContent = msg || '';
    i.closest('.field').classList.toggle('invalid', !!msg);
    i.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) ok = false;
  };
  set('fName', 'eName', v.name.length < 3 ? 'Enter your full name (at least 3 characters).' : '');
  set('fPhone', 'ePhone', phoneRe.test(v.phone) ? '' : 'Enter a valid 10-digit Indian mobile number.');
  set('fEmail', 'eEmail', emailRe.test(v.email) ? '' : 'Enter a valid email address.');
  const players = Number(v.players);
  set('fPlayers', 'ePlayers', Number.isInteger(players) && players >= 1 && players <= 30 ? '' : 'Players must be between 1 and 30.');
  return { ok, data: v };
};

const handleBookingSubmit = e => {
  e.preventDefault();
  const t = currentTurf();
  if (!t) { toast('Turf not found. Please pick another.', 'error'); return; }
  if (!state.selected.length) { toast('Select at least one hourly slot.', 'error'); return; }
  const date = state.date;
  if (!date || date < todayISO()) { toast('Choose a valid date (today or later).', 'error'); return; }
  if (!isConsecutive([...state.selected].sort((a, b) => a - b))) { toast('Slots must be consecutive hours.', 'error'); return; }
  const { ok, data } = validateBooking();
  if (!ok) { toast('Please fix the highlighted fields.', 'error'); return; }
  const booked = bookedHours(t.id, date);
  const clash = state.selected.filter(h => booked.has(h) || seedReserved(t.id, date, h));
  if (clash.length) {
    state.selected = state.selected.filter(h => !clash.includes(h));
    renderSlots(); renderSummary();
    toast('Some slots were just reserved. Please reselect.', 'error');
    return;
  }
  const hours = [...state.selected].sort((a, b) => a - b);
  const surge = surgeFor(hours), eq = equipCost();
  const booking = {
    id: makeBookingId(), turfId: t.id, turfName: t.name, sport: t.sport, locality: t.locality,
    date, hours, rate: t.price, surge, equipment: { ...state.equip }, equipCost: eq,
    total: hours.length * t.price + surge + eq,
    name: data.name, phone: data.phone, email: data.email, players: Number(data.players),
    notes: data.notes, createdAt: new Date().toISOString(), cancelled: false
  };
  if (!db.addBooking(booking)) return;
  showReceipt(booking);
  toast(`Booking confirmed · ${booking.id}`);
  e.target.reset();
  $('#fPlayers').value = 10;
  ['fName', 'fPhone', 'fEmail'].forEach(id => $('#' + id).closest('.field').classList.remove('invalid'));
  ['eName', 'ePhone', 'eEmail', 'ePlayers'].forEach(id => $('#' + id).textContent = '');
  state.selected = []; state.equip = {};
  renderSlots(); renderEquip(); renderSummary();
  if (state.admin) renderAdmin();
};

const handleAddTurf = e => {
  e.preventDefault();
  const name = $('#tName').value.trim();
  const locality = $('#tLocality').value.trim();
  const price = Number($('#tPrice').value);
  const rating = Math.min(5, Math.max(1, Number($('#tRating').value) || 4));
  if (name.length < 3) { toast('Turf name must be at least 3 characters.', 'error'); return; }
  if (locality.length < 2) { toast('Enter a valid locality name.', 'error'); return; }
  if (!Number.isFinite(price) || price < 100 || price > 5000) { toast('Price must be between ₹100 and ₹5000.', 'error'); return; }
  const turf = {
    id: 't' + Date.now(), name, sport: $('#tSport').value, locality, price,
    dims: $('#tDims').value.trim() || '90 x 60 ft', grass: $('#tGrass').value,
    flood: $('#tFlood').checked, change: $('#tChange').checked, park: $('#tPark').checked, rating
  };
  db.addTurf(turf);
  state.turfs = db.getTurfs();
  e.target.reset();
  $('#tPrice').value = 800; $('#tRating').value = 4.2;
  renderAdmin(); renderTurfs(); renderFeatured();
  $('#heroTurfs').textContent = state.turfs.length;
  toast(`Turf "${name}" added.`);
};

/* ---------------- 9. ROUTING ---------------- */
const ROUTES = ['home', 'turfs', 'book', 'bookings', 'admin', 'about'];
const navigate = () => {
  let route = (location.hash || '#home').replace(/^#\/?/, '').split('?')[0];
  if (!ROUTES.includes(route)) route = 'home';
  if (route === 'book' && !currentTurf()) { location.hash = '#turfs'; return; }
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + route));
  $$('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.route === route));
  $('#navLinks').classList.remove('open');
  $('#hamburger').classList.remove('open');
  $('#hamburger').setAttribute('aria-expanded', 'false');
  if (route === 'turfs') renderTurfs();
  if (route === 'book') renderBookPage();
  if (route === 'bookings') renderBookings();
  if (route === 'admin') renderAdmin();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

/* ---------------- 10. INIT ---------------- */
const bindEvents = () => {
  window.addEventListener('hashchange', navigate);

  $('#themeToggle').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));
  $('#hamburger').addEventListener('click', () => {
    const open = $('#navLinks').classList.toggle('open');
    $('#hamburger').classList.toggle('open', open);
    $('#hamburger').setAttribute('aria-expanded', String(open));
  });

  $('#quickSearchForm').addEventListener('submit', e => {
    e.preventDefault();
    state.filters.sport = $('#quickSport').value;
    state.filters.locality = $('#quickLocality').value;
    state.quickDate = $('#quickDate').value || '';
    state.filters.q = '';
    syncFilterUI();
    if (location.hash === '#turfs') renderTurfs(); else location.hash = '#turfs';
  });

  ['searchInput', 'filterSport', 'filterLocality', 'sortBy'].forEach(id =>
    $('#' + id).addEventListener('input', () => {
      state.filters.q = $('#searchInput').value;
      state.filters.sport = $('#filterSport').value;
      state.filters.locality = $('#filterLocality').value;
      state.filters.sort = $('#sortBy').value;
      renderTurfs();
    }));

  const syncPrice = () => {
    let min = Number($('#minPrice').value), max = Number($('#maxPrice').value);
    if (min > max) { const tmp = min; min = max; max = tmp; }
    state.filters.min = min; state.filters.max = max;
    $('#priceLabel').textContent = `${money(min)} – ${money(max)}`;
    renderTurfs();
  };
  $('#minPrice').addEventListener('input', syncPrice);
  $('#maxPrice').addEventListener('input', syncPrice);

  const resetFilters = () => {
    state.filters = { q: '', sport: 'All', locality: 'All', min: 200, max: 2000, sort: 'rating' };
    syncFilterUI(); renderTurfs();
  };
  $('#resetFilters').addEventListener('click', resetFilters);
  $('#emptyReset').addEventListener('click', resetFilters);

  $('#turfGrid').addEventListener('click', handleTurfAction);
  $('#featuredGrid').addEventListener('click', handleTurfAction);
  $('#detailsBody').addEventListener('click', handleTurfAction);

  $('#slotGrid').addEventListener('click', e => {
    const btn = e.target.closest('.slot');
    if (!btn || btn.disabled) return;
    const h = Number(btn.dataset.hour);
    if (state.selected.includes(h)) {
      state.selected = state.selected.filter(x => x !== h);
    } else {
      const next = [...state.selected, h].sort((a, b) => a - b);
      if (!isConsecutive(next)) { toast('Please pick consecutive hours only.', 'error'); return; }
      state.selected = next;
    }
    renderSlots(); renderSummary();
  });

  $('#bookingDate').addEventListener('change', e => {
    const val = e.target.value;
    if (!val || val < todayISO()) {
      toast('Past dates are not allowed.', 'error');
      e.target.value = todayISO();
      state.date = todayISO();
    } else { state.date = val; }
    state.selected = [];
    renderSlots(); renderSummary();
  });

  $('#equipList').addEventListener('click', e => {
    const btn = e.target.closest('[data-eq]'); if (!btn) return;
    const id = btn.dataset.eq, dir = Number(btn.dataset.dir);
    const cur = state.equip[id] || 0;
    const next = Math.max(0, Math.min(10, cur + dir));
    if (next === cur) { toast('Limit reached for this item.', 'error'); return; }
    if (next === 0) delete state.equip[id]; else state.equip[id] = next;
    renderEquip(); renderSummary();
  });

  $('#bookForm').addEventListener('submit', handleBookingSubmit);
  $('#backToTurfs').addEventListener('click', () => { location.hash = '#turfs'; });

  $$('[data-bfilter]').forEach(chip => chip.addEventListener('click', () => {
    state.bookFilter = chip.dataset.bfilter;
    $$('[data-bfilter]').forEach(c => c.classList.toggle('active', c === chip));
    renderBookings();
  }));

  $('#bookingsList').addEventListener('click', e => {
    const btn = e.target.closest('[data-cancel]'); if (!btn) return;
    const id = btn.dataset.cancel;
    if (!window.confirm(`Cancel booking ${id}? The slots will be released immediately.`)) return;
    if (db.cancelBooking(id)) { renderBookings(); toast('Booking cancelled — slots freed.'); if (state.admin) renderAdmin(); }
    else toast('Could not cancel that booking.', 'error');
  });

  $('#adminLoginBtn').addEventListener('click', () => {
    if ($('#adminPin').value.trim() === PIN) {
      state.admin = true; $('#adminPin').value = ''; renderAdmin(); toast('Dashboard unlocked.');
    } else { toast('Incorrect PIN. Try 1234 for the demo.', 'error'); }
  });
  $('#adminLogout').addEventListener('click', () => { state.admin = false; renderAdmin(); toast('Dashboard locked.'); });
  $('#addTurfForm').addEventListener('submit', handleAddTurf);

  $('#adminTurfList').addEventListener('click', e => {
    const btn = e.target.closest('[data-del]'); if (!btn) return;
    const id = btn.dataset.del;
    const turf = state.turfs.find(t => t.id === id);
    const count = db.getBookings().filter(b => b.turfId === id && !b.cancelled).length;
    const msg = count ? `Delete "${turf ? turf.name : id}"? ${count} active booking(s) will remain in history without a venue.` : `Delete "${turf ? turf.name : id}"?`;
    if (!window.confirm(msg)) return;
    db.deleteTurf(id);
    state.turfs = db.getTurfs();
    if (state.bookingTurfId === id) { state.bookingTurfId = null; state.selected = []; }
    renderAdmin(); renderTurfs(); renderFeatured();
    $('#heroTurfs').textContent = state.turfs.length;
    toast('Turf deleted.');
  });

  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#cName').value.trim(), msg = $('#cMsg').value.trim();
    if (name.length < 2 || msg.length < 5) { toast('Add your name and a short message.', 'error'); return; }
    e.target.reset(); toast('Thanks! Your message has been noted locally.');
  });

  $('#printReceipt').addEventListener('click', () => window.print());
  document.addEventListener('click', e => {
    const closer = e.target.closest('[data-close]');
    if (closer) { closeModal(closer.dataset.close); return; }
    if (e.target.classList.contains('modal')) closeModal(e.target.id);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $$('.modal').forEach(m => { if (!m.hidden) closeModal(m.id); });
  });
};

const init = () => {
  applyTheme(read(KEYS.theme, 'light'));
  state.turfs = db.getTurfs();
  state.wish = db.getWish();

  fillAllSelect($('#filterSport'), SPORTS, 'All sports');
  fillAllSelect($('#filterLocality'), [...new Set(state.turfs.map(t => t.locality))], 'All localities');
  fillAllSelect($('#quickSport'), SPORTS, 'Any sport');
  fillAllSelect($('#quickLocality'), [...new Set(state.turfs.map(t => t.locality))], 'Any locality');
  $('#tSport').innerHTML = SPORTS.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  $('#tGrass').innerHTML = GRASS.map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('');

  const today = todayISO();
  $('#quickDate').min = today;
  $('#quickDate').value = today;
  $('#bookingDate').min = today;
  $('#bookingDate').value = today;
  state.date = today;

  $('#heroTurfs').textContent = state.turfs.length;
  $('#heroLoc').textContent = new Set(state.turfs.map(t => t.locality)).size;
  $('#year').textContent = new Date().getFullYear();

  $('#turfGrid').innerHTML = skeletonCard().repeat(6);
  setTimeout(() => { renderTurfs(); renderFeatured(); }, 220);

  syncFilterUI();
  bindEvents();
  navigate();
};

document.addEventListener('DOMContentLoaded', init);