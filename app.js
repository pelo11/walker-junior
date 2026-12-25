// =====================================================================
//  WALKER JUNIORS GENERAL DEALER: Click & Collect shop
//  Customers pick items → order is sent to the shop on WhatsApp →
//  shop packs it → customer collects and pays at the till.
// =====================================================================

// ===== 1. SHOP SETTINGS live in shop-config.js (loaded before this file) =====


// Everyday essentials shortcut buttons (each one runs a search)
const QUICK_PICKS = [
  { label: 'Maize meal', q: 'maize meal' },
  { label: 'Bread',      q: 'bread' },
  { label: 'Milk',       q: 'milk' },
  { label: 'Rice',       q: 'rice' },
  { label: 'Sugar',      q: 'sugar' },
  { label: 'Cooking oil',q: 'cooking oil' },
  { label: 'Airtime',    q: 'airtime' },
  { label: 'Gas refill', q: 'gas' },
];

const PAGE_SIZE = 48;

// Order categories appear in (groceries first, "Other" last)
const DISPLAY_ORDER = ['Food Cupboard','Bread & Bakery','Fridge & Freezer','Drinks','Snacks & Sweets','Household & Cleaning','Health & Beauty','Baby','Hair','Airtime & Data','Electrical & Hardware','Phone Accessories','Stationery','Pets & Animal Feed','Other'];

// ===== 2. STATE =====
let products = [];        // [{ code, name, cat, price }]
let categories = [];      // [{ name, icon }]
let byCode = new Map();   // barcode → product (fast lookup)
let catOrder = [];        // category indexes in display order
let activeCat = -1;       // -1 = all categories
let query = '';
let shown = PAGE_SIZE;
// barcode → qty. try/catch: some in-app browsers block storage, and the shop must still load.
let cart; try { cart = new Map(JSON.parse(localStorage.getItem('wj-cart') || '[]')); } catch { cart = new Map(); }

// ===== 3. HELPERS =====
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const money = (n) => 'R' + n.toFixed(2);
const saveCart = () => { try { localStorage.setItem('wj-cart', JSON.stringify([...cart])); } catch {} };

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 1800);
}

// ===== 4. LOAD PRODUCTS =====
async function init() {
  // Fill shop details into the page
  fillShopDetails();
  openDrawer(false);   // makes the closed basket unreachable by keyboard / screen readers

  let data;
  try {
    const r = await fetch('products.json');
    if (!r.ok) throw new Error(r.status);
    data = await r.json();
  } catch {
    const empty = $('#empty');
    if (empty) { empty.hidden = false; empty.textContent = 'Could not load the products. Check your internet and refresh the page.'; }
    return;
  }
  categories = data.categories;
  // Skip broken records, so one bad row can't take the whole shop down
  const good = data.items.filter(([code, name, cat, price]) =>
    code && name && categories[cat] && (price == null || Number.isFinite(price)));
  products = good.map(([code, name, cat, price]) => ({
    code, name, cat, price,
    icon: productIcon(name, categories[cat].name),   // picture picked from the name (icons.js)
    search: (name + ' ' + code).toLowerCase(),
  }));
  const rank = (i) => { const r = DISPLAY_ORDER.indexOf(categories[i].name); return r < 0 ? 99 : r; };
  products.sort((a, b) => rank(a.cat) - rank(b.cat) || a.name.localeCompare(b.name));
  catOrder = categories.map((_, i) => i).sort((a, b) => rank(a) - rank(b));
  products.forEach(p => byCode.set(p.code, p));
  // Keep only real products with a sensible quantity: a saved basket can be edited by hand
  cart = new Map([...cart].filter(([code, qty]) => byCode.has(code) && Number.isInteger(qty) && qty > 0 && qty <= 99));

  renderQuickPicks();
  renderCategories();
  renderGrid();
  renderCart();
}

// ===== 5. FILTER + SEARCH =====
function filtered() {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter(p =>
    (activeCat === -1 || p.cat === activeCat) &&
    words.every(w => p.search.includes(w))
  );
}

// ===== 6. RENDER: quick picks, category chips, product grid =====
function renderQuickPicks() {
  // Each tile shows how many products match, like a shelf label
  $('#quick').innerHTML = QUICK_PICKS.map(q => {
    const n = products.filter(p => p.search.includes(q.q)).length;
    return `<button class="quick__item" data-q="${esc(q.q)}">${esc(q.label)}<small>${n.toLocaleString('en-US')} items</small></button>`;
  }).join('');
}

function renderCategories() {
  const counts = categories.map((_, i) => products.filter(p => p.cat === i).length);
  const chip = (i, name, count) =>
    `<button class="cat ${activeCat === i ? 'active' : ''}" data-cat="${i}" aria-pressed="${activeCat === i}">${esc(name)} <small>${count.toLocaleString('en-US')}<span class="sr-only"> items</span></small></button>`;
  $('#cats').innerHTML =
    chip(-1, 'All', products.length) +
    catOrder.map(i => counts[i] ? chip(i, categories[i].name, counts[i]) : '').join('');
}

// +/− buttons with labels that say which product they change (for screen readers)
function stepper(p, qty) {
  const n = esc(p.name);
  return `<div class="stepper"><button data-dec="${esc(p.code)}" aria-label="Remove one ${n}">−</button><span aria-label="${qty} in basket">${qty}</span><button data-inc="${esc(p.code)}" aria-label="Add one more ${n}">+</button></div>`;
}
function cardControls(p) {
  const qty = cart.get(p.code) || 0;
  return qty ? stepper(p, qty) : `<button class="add" data-inc="${esc(p.code)}" aria-label="Add ${esc(p.name)} to basket">Add</button>`;
}

function renderGrid() {
  const list = filtered();
  const cat = categories[activeCat];
  $('#results-title').textContent = query ? `Results for “${query}”` : (cat ? cat.name : 'All products');
  $('#results-count').textContent = `${list.length.toLocaleString('en-US')} items`;
  $('#empty').hidden = list.length > 0;

  $('#grid').innerHTML = list.slice(0, shown).map(p => {
    const c = categories[p.cat];
    return `
      <article class="card" data-code="${esc(p.code)}">
        <div class="card__img">${productVisual(p)}</div>
        <span class="card__cat">${esc(c.name)}</span>
        <h3 class="card__name">${esc(p.name)}</h3>
        <div class="card__foot">
          <span class="card__price">${p.price != null ? `<strong>${money(p.price)}</strong>` : 'Price at till'}</span>
          <span class="ctrl">${cardControls(p)}</span>
        </div>
      </article>`;
  }).join('');

  $('#more').hidden = list.length <= shown;
}

// Easy-to-recognise picture for the product (picked from its name in icons.js)
function productVisual(p) {
  return `<span class="pic" aria-hidden="true">${p.icon}</span>`;
}

// Update just one card's +/− buttons (faster than redrawing the whole grid)
function refreshCard(code) {
  const ctrl = document.querySelector(`.card[data-code="${code}"] .ctrl`);
  if (ctrl) ctrl.innerHTML = cardControls(byCode.get(code));
}

// ===== 7. BASKET =====
function changeQty(code, delta) {
  const qty = (cart.get(code) || 0) + delta;
  if (qty <= 0) cart.delete(code); else cart.set(code, Math.min(qty, 99));
  saveCart();
  refreshCard(code);
  renderCart();
  if (delta > 0) {
    $('#cart-btn').classList.remove('bump'); void $('#cart-btn').offsetWidth; $('#cart-btn').classList.add('bump');
    if (qty === 1) toast('Added to basket');
  }
}

function renderCart() {
  const count = [...cart.values()].reduce((a, b) => a + b, 0);
  $('#cart-count').textContent = count;
  $('#cart-empty').hidden = cart.size > 0;
  $('#checkout').hidden = cart.size === 0;
  renderCutoff();
  $('#cart-items').innerHTML = [...cart].map(([code, qty]) => {
    const p = byCode.get(code);
    const each = p.price != null ? `${money(p.price)} each` : 'Price at till';
    return `
      <div class="cart-row">
        <div class="cart-row__icon">${productVisual(p)}</div>
        <div class="cart-row__name">${esc(p.name)}<small>${each}</small></div>
        ${stepper(p, qty)}
      </div>`;
  }).join('');
  const t = cartTotal();
  $('#cart-total').hidden = cart.size === 0;
  $('#cart-total').innerHTML = `<span>Estimated total</span><strong>${money(t.sum)}</strong>` +
    (t.unpriced ? `<small>Plus ${t.unpriced} item${t.unpriced > 1 ? 's' : ''} priced at the till.</small>` : '') +
    `<small>Final prices are confirmed at the till.</small>`;
}

// Sum of known prices; items without a price are counted separately
function cartTotal() {
  let sum = 0, unpriced = 0;
  for (const [code, qty] of cart) {
    const p = byCode.get(code);
    if (p.price != null) sum += p.price * qty; else unpriced += qty;
  }
  return { sum, unpriced };
}

function openDrawer(open) {
  const wasOpen = $('#drawer').classList.contains('open');
  $('#drawer').classList.toggle('open', open);
  $('#drawer').setAttribute('aria-hidden', !open);
  $('#drawer').inert = !open;                     // closed basket can't be tabbed into
  $('#cart-btn').setAttribute('aria-expanded', open);
  $('#overlay').hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) $('#close-drawer').focus();
  else if (wasOpen) $('#cart-btn').focus();       // put keyboard focus back where it was
}

// ===== 8. ORDER CUT-OFF (same-day collection only) =====
// Uses shop time (South Africa), whatever the customer's phone is set to.
function shopNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, mins: +p.hour * 60 + +p.minute };
}
const toMins = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const toTime = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

function orderStatus() {
  const now = shopNow();
  const holiday = SHOP.publicHolidays.includes(now.date);
  const lastOrder = toMins(holiday ? SHOP.holidayClose : SHOP.close) - SHOP.lastOrderMins;
  return { open: now.mins < lastOrder, lastOrder: toTime(lastOrder), holiday };
}

function renderCutoff() {
  const s = orderStatus();
  $('#order-cutoff').innerHTML = s.open
    ? `Order before <strong>${s.lastOrder}</strong> to collect today${s.holiday ? ' (public holiday hours)' : ''}.`
    : `<strong>Online orders are closed for today</strong> (last orders ${s.lastOrder}). Your basket is saved. Send it from 08:00 tomorrow, or visit the shop.`;
  $('#order-cutoff').classList.toggle('cutoff--closed', !s.open);
  $('#checkout button[type=submit]').disabled = !s.open;
  renderCollectTime();
}
setInterval(renderCutoff, 60_000);

// ===== COLLECTION TIME (clock) =====
// Earliest: now + packing time, rounded up to 5 min, not before opening. Latest: closing time.
function collectWindow() {
  const now = shopNow();
  const holiday = SHOP.publicHolidays.includes(now.date);
  const earliest = Math.max(toMins(SHOP.open), Math.ceil((now.mins + SHOP.packMins) / 5) * 5);
  return { earliest, latest: toMins(holiday ? SHOP.holidayClose : SHOP.close) };
}

function renderCollectTime() {
  const input = $('#collect-time');
  const w = collectWindow();
  input.min = toTime(w.earliest);
  input.max = toTime(w.latest);
  // Pre-fill the earliest time, and move a chosen time forward if it has become too early
  if (!input.value || toMins(input.value) < w.earliest) input.value = toTime(Math.min(w.earliest, w.latest));
  checkCollectTime();
}

function checkCollectTime() {
  const input = $('#collect-time');
  const w = collectWindow();
  const t = input.value ? toMins(input.value) : NaN;
  let msg = '';
  if (isNaN(t)) msg = 'Choose a collection time.';
  else if (t < w.earliest) msg = `The earliest we can have it ready is ${toTime(w.earliest)}.`;
  else if (t > w.latest) msg = `The shop closes at ${toTime(w.latest)}. Choose an earlier time.`;
  input.setCustomValidity(msg);
  $('#collect-hint').textContent = msg ||
    `Ready from ${toTime(w.earliest)}. Collect between ${input.value} and ${toTime(Math.min(t + SHOP.collectWindowMins, w.latest))}.`;
  $('#collect-hint').classList.toggle('collect-hint--error', !!msg);
}
$('#collect-time').addEventListener('input', checkCollectTime);

// ===== 9. SEND ORDER =====
function makeOrderRef() {
  const d = new Date();
  const day = String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  return `${SHOP.orderPrefix}-${day}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function buildOrderMessage(ref, form) {
  const lines = [...cart].map(([code, qty], i) => {
    const p = byCode.get(code);
    const price = p.price != null ? ` = ${money(p.price * qty)}` : ' (price at till)';
    return `${i + 1}. ${p.name} × ${qty}${price}  [${code}]`;
  });
  const totalItems = [...cart.values()].reduce((a, b) => a + b, 0);
  const t = cartTotal();
  return [
    `🛒 *NEW ORDER ${ref}*`,
    `Name: ${form.name}`,          // no phone field: the shop already sees the WhatsApp number (POPIA: collect only what's needed)
    `Collect today at: ${form.when} (please confirm; held for 1 hour)`,
    '',
    ...lines,
    '',
    `Total items: ${totalItems}`,
    `Estimated total: ${money(t.sum)}${t.unpriced ? ` + ${t.unpriced} item(s) priced at till` : ''}`,
    `💵 Customer pays on collection.`,
    form.notes ? `Customer's note: ${form.notes}` : null,   // last and on one line, so it can't pass for order lines
  ].filter(l => l !== null).join('\n');
}

$('#checkout').addEventListener('submit', (e) => {
  e.preventDefault();
  renderCutoff();
  if (!orderStatus().open) return;   // page was left open past the cut-off
  checkCollectTime();
  if (!e.target.reportValidity()) return;   // collection time too early or after closing
  const form = Object.fromEntries(new FormData(e.target));
  form.name = form.name.replace(/\s+/g, ' ').trim().slice(0, 60);
  form.notes = (form.notes || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const ref = makeOrderRef();
  const message = buildOrderMessage(ref, form);

  // The customer taps a real link to open WhatsApp. Phones and in-app browsers
  // often block WhatsApp opening by itself (pop-up blockers), so we never rely on that.
  $('#wa-link').hidden = !SHOP.whatsapp;
  if (SHOP.whatsapp) {
    $('#wa-link').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message)}`;
    $('#wa-number').textContent = SHOP.whatsappDisplay || '+' + SHOP.whatsapp;
    $('#demo-note').hidden = true;
  } else {
    // Demo mode: no shop number set yet, so show what the shop would receive
    $('#demo-note').hidden = false;
    $('#demo-note').innerHTML = `<b>Demo mode:</b> no shop WhatsApp number set yet. The shop would receive:<br><pre style="text-align:left;white-space:pre-wrap;margin-top:.5rem;font-size:.78rem">${esc(message)}</pre>`;
  }

  $('#order-ref').textContent = ref;
  openDrawer(false);
  $('#confirm').hidden = false;
  (SHOP.whatsapp ? $('#wa-link') : $('#confirm-ok')).focus();
});

// Basket empties only once the customer actually opens WhatsApp to send it
$('#wa-link').addEventListener('click', () => {
  const codes = [...cart.keys()];
  cart.clear(); saveCart(); renderCart(); codes.forEach(refreshCard);
  $('#checkout').reset();
  renderCollectTime();
  $('#confirm-ok').textContent = 'Done';
});

// ===== 9. EVENTS =====
let searchTimer;
$('#search').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    query = e.target.value.trim();
    shown = PAGE_SIZE;
    if (query) { activeCat = -1; renderCategories(); }
    renderGrid();
    if (query) $('#shop').scrollIntoView({ behavior: 'smooth' });
  }, 250);
});

document.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.inc) changeQty(t.dataset.inc, +1);
  else if (t.dataset.dec) changeQty(t.dataset.dec, -1);
  else if (t.dataset.cat) {
    activeCat = Number(t.dataset.cat); query = ''; $('#search').value = ''; shown = PAGE_SIZE;
    renderCategories(); renderGrid();
  } else if (t.dataset.q) {
    $('#search').value = t.dataset.q; query = t.dataset.q; activeCat = -1; shown = PAGE_SIZE;
    renderCategories(); renderGrid(); $('#shop').scrollIntoView({ behavior: 'smooth' });
  }
});

$('#more').addEventListener('click', () => { shown += PAGE_SIZE; renderGrid(); });
$('#cart-btn').addEventListener('click', () => openDrawer(true));
$('#close-drawer').addEventListener('click', () => openDrawer(false));
$('#overlay').addEventListener('click', () => openDrawer(false));
$('#confirm-ok').addEventListener('click', () => ($('#confirm').hidden = true));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if ($('#drawer').classList.contains('open')) openDrawer(false);
  $('#confirm').hidden = true;
});

// Google Maps only loads when the customer asks for it (Google may set cookies)
$('#load-map')?.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.className = 'visit__map';
  f.title = 'Map to ' + SHOP.tradingName;
  f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(SHOP.tradingName + ', ' + SHOP.address) + '&z=16&output=embed';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  $('#map-box').replaceWith(f);
});

init();
