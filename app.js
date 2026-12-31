// =====================================================================
//  WALKER JUNIORS GENERAL DEALER: Click & Collect shop
//  Customers pick items → order is sent to the shop on WhatsApp →
//  shop packs it → customer collects and pays at the till.
//  Loaded before this file: shop-config.js, icons.js, search.js, motion.js
// =====================================================================

// Single slices, half loaves and six-packs are real products, but they come after the usual
// size, and a tile that says "from R1.20" for bread would mislead
const oddSize = (p, type) => /slice\b(?! )|bread slice|half|single/i.test(p.name) || (SIZED.has(type) && !p.per);
const SIZED = new Set(['maize', 'milk', 'rice', 'sugar', 'oil', 'cooldrink', 'water', 'amasi', 'powder', 'flour']);

// The twelve things people come for most, as one-tap tiles on the first screen
const ESSENTIALS = ['bread', 'cooldrink', 'chips', 'eggs', 'milk', 'tissue', 'maize', 'sugar', 'tomato', 'tea', 'oil', 'gas'];

// Order the aisles appear in (groceries first, "Other" last)
const DISPLAY_ORDER = ['Food Cupboard','Bread & Bakery','Fridge & Freezer','Drinks','Snacks & Sweets','Household & Cleaning','Health & Beauty','Baby','Hair','Electrical & Hardware','Phone Accessories','Stationery','Pets & Animal Feed','Other'];

// Shortcuts inside an aisle: each one is a search, so it finds the item even if it was filed elsewhere
const SHORTCUTS = {
  'Food Cupboard': ['Maize meal', 'Rice', 'Sugar', 'Flour', 'Cooking oil', 'Tin fish', 'Beans', 'Soya mince', 'Noodles', 'Soup', 'Tea', 'Coffee', 'Atchar'],
  'Bread & Bakery': ['Bread', 'Flour', 'Biscuits', 'Yeast'],
  'Fridge & Freezer': ['Milk', 'Maas', 'Eggs', 'Margarine', 'Viennas', 'Chicken'],
  'Drinks': ['Cold drinks', 'Coke', 'Juice', 'Water', 'Milk', 'Mageu', 'Energy'],
  'Snacks & Sweets': ['Chips', 'Chocolate', 'Biscuits'],
  'Household & Cleaning': ['Toilet paper', 'Washing powder', 'Dishwashing', 'Candles', 'Gas exchange', 'Paraffin', 'Matches'],
  'Health & Beauty': ['Soap', 'Toothpaste', 'Pads', 'Vaseline', 'Roll on'],
  'Baby': ['Nappies', 'Wipes', 'Purity', 'Cerelac'],
  'Hair': ['Braids', 'Relaxer', 'Shampoo', 'Hair food'],
  'Electrical & Hardware': ['Globes', 'Paint', 'Plug', 'Extension'],
};

const PAGE_SIZE = 40;
const PREVIEW = document.documentElement.dataset.preview === 'yes';   // the look-only copy: never opens the shop's WhatsApp

// ===== 1. STATE =====
let products = [], categories = [], catOrder = [];
let byCode = new Map();
let view = { name: 'home', query: '', cat: -1 };
let sort = 'best', shown = PAGE_SIZE, order = null;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const list = (x) => Array.isArray(x) ? x : [];
let cart = new Map(list(store.get('wj-cart', [])).filter(x => Array.isArray(x)));   // barcode → qty
let asks = list(store.get('wj-asks', [])).filter(x => typeof x === 'string').slice(0, 10);   // things to look for that are not on the site

// ===== 2. HELPERS =====
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const money = (n) => 'R' + n.toFixed(2);
const many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`;
const saveCart = () => { store.set('wj-cart', [...cart]); store.set('wj-asks', asks); };
const slug = (s) => normalise(s).replace(/ /g, '-');

let undo = null;
function toast(msg, onUndo) {
  const t = $('#toast');
  $('#toast-text').textContent = msg;
  $('#toast-undo').hidden = !onUndo;
  undo = onUndo || null;
  t.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('on'), onUndo ? 6000 : 2200);
}

// ===== 3. LOAD =====
async function init() {
  fillShopDetails();
  openDrawer(false);
  renderStatus();
  let data;
  try {
    const r = await fetch('products.json?v=2026123101');
    if (!r.ok) throw new Error(r.status);
    data = await r.json();
  } catch {
    $('#load-error').hidden = false;
    return;
  }
  categories = data.categories;
  const hidden = new Set(SHOP.hideCodes || []);
  // An aisle that is not sold online: keep only its real goods, in the aisle where they belong
  const place = ([code, name, cat, price]) => {
    const split = SHOP.splitAisle?.[categories[cat]?.name];
    if (split) cat = categories.findIndex(c => c.name === split.find(([re]) => re.test(name))?.[1]);
    return [code, name, cat, price];
  };
  // Skip broken records, so one bad row can't take the whole shop down
  const good = data.items.map(place).filter(([code, name, cat, price]) =>
    code && name && categories[cat] && (price == null || Number.isFinite(price)) && !hidden.has(code) && !(SHOP.hideNames || []).some(re => re.test(name)));
  products = good.map(([code, name, cat, price]) => ({ code, name: (SHOP.rename || []).reduce((n, [from, to]) => n.replace(from, to), name), cat, price, catName: categories[cat].name }));
  const rank = (i) => { const r = DISPLAY_ORDER.indexOf(categories[i].name); return r < 0 ? 99 : r; };
  products.sort((a, b) => rank(a.cat) - rank(b.cat) || a.name.localeCompare(b.name, 'en', { numeric: true }));
  catOrder = categories.map((_, i) => i).filter(i => products.some(p => p.cat === i)).sort((a, b) => rank(a) - rank(b));
  const popular = SHOP.popular || [];   // most bought first: 1 for the top seller, a little less for each one after it
  products.forEach(p => { const at = popular.indexOf(p.code); p.hot = at < 0 ? 0 : 1 - at / 100; });
  indexProducts(products);
  products.forEach(p => {
    const t = TYPES.find(t => t.id === p.types[0]);
    p.icon = t ? t.icon : productIcon(p.name, p.catName);
    p.per = unitPrice(p);
    byCode.set(p.code, p);
  });
  // Keep only real products with a sensible quantity: a saved basket can be edited by hand
  cart = new Map([...cart].filter(([code, qty]) => byCode.has(code) && Number.isInteger(qty) && qty > 0 && qty <= 99));

  renderEssentials();
  renderPopular();
  renderAisles();
  renderLast();
  renderCart();
  route();
}

// ===== 4. HOME: essentials, aisles, last order =====
function renderEssentials() {
  $('#quick').innerHTML = ESSENTIALS.map(id => {
    const t = TYPES.find(x => x.id === id);
    const items = products.filter(p => p.types.includes(id));
    if (!items.length) return '';
    const prices = items.filter(p => p.price != null && !oddSize(p, id)).map(p => p.price);
    return `<a class="tile" href="#find-${slug(t.say[0])}"><span class="tile__pic" aria-hidden="true">${t.icon}</span><b>${esc(t.label)}</b><small>${prices.length ? 'from ' + money(Math.min(...prices)) : 'price at till'}</small></a>`;
  }).join('');
}

function renderPopular() {
  const items = (SHOP.popular || []).map(c => byCode.get(c)).filter(Boolean);
  $('#popular-box').hidden = !items.length;
  $('#popular').innerHTML = items.map(card).join('');
}

function renderAisles() {
  $('#aisles').innerHTML = catOrder.map(i => {
    const n = products.filter(p => p.cat === i).length;
    return `<a class="aisle" href="#aisle-${slug(categories[i].name)}"><span aria-hidden="true">${CATEGORY_ICONS[categories[i].name] || '🛒'}</span><b>${esc(categories[i].name)}</b><small>${many(n, 'item')}</small></a>`;
  }).join('');
}

function lastOrder() {
  const l = store.get('wj-last', null);
  if (!l || !Array.isArray(l.items)) return null;
  const items = l.items.filter(x => Array.isArray(x) && byCode.has(x[0]) && Number.isInteger(x[1]) && x[1] > 0 && x[1] <= 99);
  return items.length ? { ref: String(l.ref || ''), items } : null;
}
function renderLast() {
  const l = lastOrder(), wait = store.get('wj-wait', null);
  $('#wait').hidden = !wait || !cart.size;
  if (wait) $('#wait-ref').textContent = String(wait).slice(0, 20);
  $('#again').hidden = !l || cart.size > 0;
  if (!l) return;
  $('#again-list').textContent = l.items.slice(0, 4).map(([c]) => byCode.get(c).name).join(', ') + (l.items.length > 4 ? ` and ${l.items.length - 4} more` : '');
}

// ===== 5. RESULTS: one search or one aisle =====
function currentList() {
  if (view.name === 'aisle') return { items: products.filter(p => p.cat === view.cat), also: [], type: null, corrected: '' };
  return searchProducts(products, view.query);
}
let result = { items: [], also: [] };

function sorted(items) {
  if (sort === 'low') return [...items].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
  if (sort === 'unit') return [...items].sort((a, b) => (a.per?.value ?? 1e9) - (b.per?.value ?? 1e9));
  const t = result.type?.id;
  return t ? [...items.filter(p => !oddSize(p, t)), ...items.filter(p => oddSize(p, t))] : items;
}

function renderResults(keepSort) {
  result = currentList();
  const { items, also, type, corrected } = result;
  const units = items.filter(p => p.per).length;
  if (!keepSort) sort = 'best';
  if (sort === 'unit' && units < 3) sort = 'best';
  $('#sort').querySelector('[value=unit]').hidden = $('#sort').querySelector('[value=unit]').disabled = units < 3;
  $('#sort').value = sort;
  $('#sort-box').hidden = items.length < 3;
  const title = view.name === 'aisle' ? categories[view.cat].name : (type && normalise(view.query).split(' ').length <= 2 && !/\d/.test(view.query) ? type.label : `“${view.query}”`);
  $('#results-title').textContent = title;
  $('#results-count').textContent = items.length ? many(items.length, 'item') : '';
  $('#corrected').hidden = !corrected;
  $('#corrected').textContent = corrected ? `Showing results for “${corrected}”.` : '';
  const cuts = view.name === 'aisle' ? SHORTCUTS[categories[view.cat].name] || [] : [];
  $('#shortcuts').innerHTML = cuts.map(c => `<a class="chip" href="#find-${slug(c)}">${esc(c)}</a>`).join('');
  $('#shortcuts').hidden = !cuts.length;

  const top = sorted(items);
  $('#grid').innerHTML = top.slice(0, shown).map(card).join('');
  const rest = also.slice(0, Math.max(0, Math.min(shown - top.length, 24)));
  $('#also').hidden = !rest.length;
  $('#also-title').textContent = `Also has “${view.query}” in the name`;
  $('#also-grid').innerHTML = rest.map(card).join('');
  $('#more').hidden = top.length <= shown;
  $('#more').textContent = `Show ${Math.min(PAGE_SIZE, top.length - shown)} more`;

  const none = !items.length && !also.length;
  const instore = !items.length && type && (SHOP.notOnline || {})[type.id];   // known, but not sold on the website
  $('#ask').hidden = !!instore;
  $('#none').hidden = view.name !== 'find' || (!none && top.length > shown);
  $('#none-title').textContent = instore ? instore[0] : none ? `“${view.query}” isn't on the site` : `Not what you were looking for?`;
  $('#none-text').textContent = instore ? instore[1] : none ? 'The shop may still have it. Add it to your order and they will check the shelf.' : `Add “${view.query}” to your order as a question, and the shop will check.`;
  const asked = asks.includes(view.query.trim().slice(0, 60));
  $('#ask').textContent = asked ? 'Added to your order' : 'Ask the shop to check';
  $('#ask').disabled = asked;
}

// +/− buttons with labels that say which product they change (for screen readers)
function stepper(p, qty) {
  const n = esc(p.name);
  return `<div class="stepper"><button type="button" data-dec="${esc(p.code)}" aria-label="Remove one ${n}">−</button><span aria-label="${qty} in basket">${qty}</span><button type="button" data-inc="${esc(p.code)}" aria-label="Add one more ${n}">+</button></div>`;
}
const cardControls = (p) => {
  const qty = cart.get(p.code) || 0;
  return qty ? stepper(p, qty) : `<button type="button" class="add" data-inc="${esc(p.code)}" aria-label="Add ${esc(p.name)} to basket">Add</button>`;
};
function card(p) {
  return `<article class="card" data-code="${esc(p.code)}">
    <span class="pic" aria-hidden="true">${p.icon}</span>
    <h3 class="card__name">${esc(p.name)}</h3>
    <p class="card__price">${p.price != null ? `<strong>${money(p.price)}</strong>` : 'Price at till'}${p.per ? ` <small>${money(p.per.value)} per ${p.per.unit}</small>` : ''}</p>
    <span class="ctrl">${cardControls(p)}</span>
  </article>`;
}
function refreshCard(code) {
  document.querySelectorAll(`.card[data-code="${CSS.escape(code)}"] .ctrl`).forEach(c => (c.innerHTML = cardControls(byCode.get(code))));
}

// ===== 6. WHERE AM I: the phone's Back button works like the customer expects =====
const STEPS = ['basket', 'collect', 'send'];
let baseHash = '', entered = false;
function readHash() { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } }

function route() {
  const h = readHash();
  if (STEPS.includes(h)) {
    if (h === 'send' && !order) return go('basket', true);
    if (h !== 'basket' && !cart.size && !asks.length) return go('basket', true);
    showStep(h); openDrawer(true);
    return;
  }
  openDrawer(false);
  entered = false;
  baseHash = h;
  let next = { name: 'home', query: '', cat: -1 };
  if (h.startsWith('find-') && h.length > 5) {
    const q = h.slice(5).replace(/-/g, ' ');
    const typed = $('#search').value.trim();
    next = { name: 'find', query: typed && slug(typed) === h.slice(5) ? typed : q, cat: -1 };
  } else if (h.startsWith('aisle-')) {
    const cat = categories.findIndex(c => slug(c.name) === h.slice(6));
    if (cat >= 0) next = { name: 'aisle', query: '', cat };
  }
  const same = next.name === view.name && next.query === view.query && next.cat === view.cat;
  view = next;
  if (!same) shown = PAGE_SIZE;
  if (document.activeElement !== $('#search')) $('#search').value = view.query;
  $('#clear').hidden = !$('#search').value;
  $('#home').hidden = view.name !== 'home';
  $('#results').hidden = view.name === 'home';
  if (view.name !== 'home') {
    if (!same || !$('#grid').children.length) renderResults();
    if (!same) toResults();
  } else if (!same) { renderLast(); window.scrollTo(0, 0); }
}
function toResults() {
  const y = $('#results').getBoundingClientRect().top + window.scrollY - $('#bar').offsetHeight - 8;
  window.scrollTo(0, Math.max(0, y));
}
function go(hash, replace) {
  if (readHash() === hash) return route();
  if (replace) { try { history.replaceState(null, '', '#' + hash); return route(); } catch {} }
  location.hash = hash;
}
window.addEventListener('hashchange', route);

// ===== 7. BASKET =====
function changeQty(code, delta, from) {
  const p = byCode.get(code);
  if (!p) return;
  const before = cart.get(code) || 0, qty = before + delta;
  if (qty <= 0) return removeItem(code);
  cart.set(code, Math.min(qty, 99));
  saveCart();
  refreshCard(code);
  renderCart(delta > 0);
  if (delta > 0 && from) arc(from, barShows() ? $('#bar2-pic') : $('#cart-btn'), p.icon);
}

// Taking something out can always be undone, and it goes back to the same place in the list
function removeItem(code) {
  const saved = [...cart], p = byCode.get(code), gone = cart.get(code);
  if (!gone) return;
  const box = $('#cart-items');
  cart.delete(code); saveCart(); refreshCard(code);
  flip(box, 'row', () => renderCart(false));
  toast(`Removed ${p.name}`, () => {
    const now = new Map(cart);
    // Rebuild in the old order, keeping anything added since
    cart = new Map(saved.map(([c, q]) => [c, c === code ? gone : now.get(c)]).filter(([, q]) => q));
    now.forEach((q, c) => { if (!cart.has(c)) cart.set(c, q); });
    saveCart(); refreshCard(code);
    flip(box, 'row', () => renderCart(true), code);
  });
}

function cartTotal() {
  let sum = 0, unpriced = 0, count = 0;
  for (const [code, qty] of cart) {
    const p = byCode.get(code);
    count += qty;
    if (p.price != null) sum += p.price * qty; else unpriced += qty;
  }
  return { sum, unpriced, count };
}

function renderCart(up = true) {
  const t = cartTotal(), any = cart.size > 0 || asks.length > 0;
  $('#cart-count').textContent = t.count;
  $('#bar2').classList.toggle('on', any);
  document.body.classList.toggle('has-bar', any);
  $('#bar2-count').textContent = t.count ? many(t.count, 'item') : many(asks.length, 'question');
  roll($('#bar2-total'), money(t.sum), up);
  $('#cart-empty').hidden = any;
  $('#basket-foot').hidden = !any;
  $('#cart-items').innerHTML = [...cart].map(([code, qty]) => {
    const p = byCode.get(code);
    return `<div class="cart-row" data-row="${esc(code)}">
      <span class="pic" aria-hidden="true">${p.icon}</span>
      <div class="cart-row__name">${esc(p.name)}<small>${p.price != null ? (qty > 1 ? `${money(p.price)} each · <b>${money(p.price * qty)}</b>` : money(p.price)) : 'Price at till'}</small></div>
      ${stepper(p, qty)}
    </div>`;
  }).join('');
  $('#asks').hidden = !asks.length;
  $('#asks-list').innerHTML = asks.map((a, i) => `<li><span>${esc(a)}</span><button type="button" data-unask="${i}" aria-label="Remove ${esc(a)}">Remove</button></li>`).join('');
  roll($('#cart-total'), money(t.sum), up);
  $('#cart-unpriced').hidden = !t.unpriced;
  $('#cart-unpriced').textContent = t.unpriced ? `Plus ${many(t.unpriced, 'item')} priced at the till.` : '';
  $('#collect-total').textContent = `${many(t.count, 'item')} · about ${money(t.sum)}`;
  renderStatus();
  if (view.name === 'home') renderLast();
}

const barShows = () => $('#bar2').classList.contains('on') && getComputedStyle($('#bar2')).display !== 'none';
function openDrawer(open) {
  const d = $('#drawer'), wasOpen = d.classList.contains('open');
  d.classList.toggle('open', open);
  d.setAttribute('aria-hidden', !open);
  d.inert = !open;                                 // a closed basket can't be tabbed into
  $('#cart-btn').setAttribute('aria-expanded', open);
  $('#overlay').hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  if (open && !wasOpen) $('#close-drawer').focus({ preventScroll: true });
  else if (!open && wasOpen) (barShows() ? $('#bar2') : $('#cart-btn')).focus({ preventScroll: true });
}
// Steps slide in from the right going forward and from the left going back
let step = 'basket';
function showStep(name) {
  const all = [...STEPS, 'done'], back = all.indexOf(name) < all.indexOf(step);
  document.querySelectorAll('[data-step]').forEach(s => {
    const on = s.dataset.step === name;
    s.hidden = !on;
    if (on && name !== step) { s.classList.remove('from-left', 'from-right'); void s.offsetWidth; s.classList.add(back ? 'from-left' : 'from-right'); }
  });
  const changed = name !== step;
  step = name;
  $('#drawer-title').textContent = { basket: 'Your basket', collect: 'Choose your pickup time', send: 'Send your order', done: 'Order sent' }[name];
  $('#back-step').hidden = !(name === 'collect' || name === 'send');
  $('#drawer').scrollTop = 0;
  if (changed && $('#drawer').classList.contains('open')) $('#drawer-title').focus({ preventScroll: true });
  if (name === 'collect') { renderTimes(); if (!$('#name').value) $('#name').value = String(store.get('wj-name', '') || '').slice(0, 60); }
}
function openBasket() { entered = true; go('basket'); }
function closeBasket() {
  const depth = STEPS.indexOf(readHash()) + 1;
  if (entered && depth > 0) {
    history.go(-depth);
    setTimeout(() => { if (STEPS.includes(readHash())) go(baseHash, true); }, 350);   // some in-app browsers ignore history.go
  } else go(baseHash, true);
}

// ===== 8. TIMES: same-day collection, in shop time (South Africa) whatever the phone is set to =====
function shopNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const mins = PREVIEW && store.get('wj-preview-ten', false) ? 600 : +p.hour * 60 + +p.minute;   // the look-only copy can pretend it's 10:00
  return { date: `${p.year}-${p.month}-${p.day}`, mins };
}
const toMins = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const toTime = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

function orderStatus() {
  const now = shopNow();
  const holiday = SHOP.publicHolidays.includes(now.date);
  const close = toMins(holiday ? SHOP.holidayClose : SHOP.close), last = close - SHOP.lastOrderMins;
  return { ordering: now.mins < last, shopOpen: now.mins >= toMins(SHOP.open) && now.mins < close, last: toTime(last), holiday, close };
}

function renderStatus() {
  const s = orderStatus(), hol = s.holiday ? ' (public holiday hours)' : '';
  const line = s.ordering ? `Order by <b>${s.last}</b> to collect today${hol}` : `Online orders are closed for today. Fill your basket now and send it from <b>${SHOP.open}</b> tomorrow`;
  $('#status').className = 'status ' + (s.ordering ? 'status--on' : 'status--off');
  $('#status-text').innerHTML = (s.shopOpen ? 'Shop open now. ' : s.ordering ? `Shop opens at ${SHOP.open}. ` : '') + line + '.';
  $('#closed').hidden = s.ordering;
  $('#closed-text').textContent = `Online orders are closed for today (last orders ${s.last}). Your basket is saved on this phone. Send it from ${SHOP.open} tomorrow, or visit the shop.`;
  $('#to-collect').hidden = !s.ordering;
  if (step === 'collect') renderTimes();
}
setInterval(renderStatus, 60_000);

// Earliest: now + packing time, rounded up to 5 min, not before opening. Latest: closing time, less lastPickupMins.
function collectWindow() {
  const now = shopNow(), s = orderStatus();
  return { earliest: Math.max(toMins(SHOP.open), Math.ceil((now.mins + SHOP.packMins) / 5) * 5), latest: s.close - SHOP.lastPickupMins, close: s.close };
}
// Only times the shop can really do are offered, so nobody can pick a wrong one
function renderTimes() {
  const sel = $('#when'), w = collectWindow(), had = sel.value;
  const times = [w.earliest];
  for (let t = Math.ceil((w.earliest + 1) / 15) * 15; t <= w.latest; t += 15) times.push(t);
  const usable = times.filter(t => t <= w.latest);
  const html = usable.map((t, i) => `<option value="${toTime(t)}">${i ? toTime(t) : `As soon as it's ready, about ${toTime(t)}`}</option>`).join('');
  if (sel.dataset.html !== html) { sel.innerHTML = html; sel.dataset.html = html; }
  const chosen = usable.map(toTime).includes(had);
  sel.value = chosen ? had : toTime(usable[0] ?? w.latest);
  const from = toMins(sel.value || toTime(w.latest));
  $('#when-hint').textContent = `Pick up between ${toTime(from)} and ${toTime(Math.min(from + SHOP.collectWindowMins, w.close))}. After that, items may go back on the shelf.`;
  return chosen || !had;
}
$('#when').addEventListener('change', renderTimes);

// ===== 9. SEND THE ORDER =====
function makeOrderRef() {
  const [, m, d] = shopNow().date.split('-');
  return `${SHOP.orderPrefix}-${m}${d}-${Math.floor(1000 + Math.random() * 9000)}`;
}
const SWAPS = { ask: 'WhatsApp me first', similar: 'A similar item is fine', leave: 'Leave it out' };

function buildOrderMessage(o) {
  const lines = o.items.map(([code, qty], i) => {
    const p = byCode.get(code);
    return `${i + 1}. ${p.name} × ${qty}${p.price != null ? ` = ${money(p.price * qty)}` : ' (price at till)'}  [${code}]`;
  });
  return [
    `🛒 *NEW ORDER ${o.ref}*`,
    `Name: ${o.name}`,          // no phone field: the shop already sees the WhatsApp number (POPIA: collect only what's needed)
    `*Pickup time: ${o.when} today* (please confirm; held for 1 hour)`,
    '',
    ...lines,
    o.asks.length ? `${lines.length ? '\n' : ''}Please also check if you have: ${o.asks.join(', ')}` : null,
    '',
    `Total items: ${o.total.count}`,
    `Estimated total: ${money(o.total.sum)}${o.total.unpriced ? ` + ${o.total.unpriced} item(s) priced at till` : ''}`,
    `If something is out of stock: ${SWAPS[o.swap]}`,
    `💵 Customer pays on collection.`,
    o.notes ? `Customer's note: ${o.notes}` : null,   // last and on one line, so it can't pass for order lines
  ].filter(l => l !== null).join('\n');
}

function fieldError(input, box, msg) {
  $(box).textContent = msg; $(box).hidden = !msg;
  if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
}
$('#collect-form').addEventListener('submit', (e) => {
  e.preventDefault();
  renderStatus();
  if (!orderStatus().ordering) return go('basket');      // the page was left open past the cut-off
  if (!renderTimes()) { $('#when-hint').textContent = `That time has passed, so we moved it to ${$('#when').value}. Check it and press the button again.`; $('#when').focus(); return; }
  const f = new FormData(e.target), clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const name = clean(f.get('name'), 60);
  fieldError($('#name'), '#name-error', name ? '' : 'Type your name, so the shop knows whose order it is.');
  fieldError($('#consent'), '#consent-error', $('#consent').checked ? '' : 'Tick this box so the shop may use your name and order to pack it.');
  if (!name) return $('#name').focus();
  if (!$('#consent').checked) return $('#consent').focus();
  store.set('wj-name', name);
  // Lines go out aisle by aisle, so the shop can pack in one walk
  const items = [...cart].sort((a, b) => products.indexOf(byCode.get(a[0])) - products.indexOf(byCode.get(b[0])));
  order = { ref: order?.sent ? makeOrderRef() : order?.ref || makeOrderRef(), name, when: $('#when').value, swap: f.get('swap') in SWAPS ? f.get('swap') : 'ask', notes: clean(f.get('notes'), 300), items, asks: [...asks], total: cartTotal() };
  renderSend();
  go('send');
});

function renderSend() {
  const o = order, message = buildOrderMessage(o);
  $('#slip-ref').textContent = o.ref;
  $('#slip-when').textContent = o.when;
  $('#slip-items').innerHTML = o.items.map(([c, q]) => `<li><span>${esc(byCode.get(c).name)}</span><span>×${q}</span></li>`).join('') + o.asks.map(a => `<li><span>${esc(a)}</span><span>check</span></li>`).join('');
  $('#slip-total').textContent = 'about ' + money(o.total.sum);
  $('#sent-ask').hidden = true;
  $('#wa-link').textContent = 'Open WhatsApp to send';
  if (PREVIEW) { $('#preview-message').textContent = message; $('#wa-link').href = '#send'; $('#wa-link').removeAttribute('target'); }
  else $('#wa-link').href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message)}`;
}

// The basket stays full until the customer says the message really went.
// Opening WhatsApp is not the same as pressing send there.
$('#wa-link').addEventListener('click', (e) => {
  if (PREVIEW) { e.preventDefault(); $('#preview-box').hidden = false; }
  store.set('wj-wait', order.ref);
  $('#sent-ask').hidden = false;
  $('#wa-link').textContent = 'Open WhatsApp again';
  setTimeout(() => $('#sent-ask').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }), 60);
});
function markSent(ref) {
  const items = order?.items || [...cart];
  if (items.length) store.set('wj-last', { ref, items });
  store.set('wj-wait', null);
  const codes = [...cart.keys()];
  cart.clear(); asks = []; saveCart(); codes.forEach(refreshCard); renderCart(false);
  if (order) order.sent = true;
}
$('#sent-yes').addEventListener('click', () => {
  $('#done-ref').textContent = order.ref; $('#done-when').textContent = order.when;
  markSent(order.ref);
  $('#collect-form').querySelector('[name=notes]').value = ''; $('#consent').checked = false;
  showStep('done');
  try { history.replaceState(null, '', '#basket'); } catch {}
});
$('#wait-yes').addEventListener('click', () => { markSent(String(store.get('wj-wait', ''))); renderLast(); toast('Order cleared. See you in the shop.'); });
$('#wait-no').addEventListener('click', () => { store.set('wj-wait', null); renderLast(); openBasket(); });

// ===== 10. EVENTS =====
let searchTimer;
$('#search').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  $('#clear').hidden = !e.target.value;
  searchTimer = setTimeout(() => {
    const q = e.target.value.trim(), h = slug(q);
    if (h.length < 2) { if (!q) go('', view.name === 'find'); return; }
    go('find-' + h, view.name === 'find');               // typing on doesn't fill up the Back button
  }, 160);
});
$('#search-form').addEventListener('submit', (e) => { e.preventDefault(); $('#search').blur(); });
$('#clear').addEventListener('click', () => { $('#search').value = ''; $('#clear').hidden = true; $('#search').focus(); go('', true); });

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#find-"], a[href^="#aisle-"]');
  if (link) $('#search').blur();
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.inc) { const c = t.closest('.card'); changeQty(t.dataset.inc, +1, c && c.querySelector('.pic')); refocus(t, 'inc'); }
  else if (t.dataset.dec) { changeQty(t.dataset.dec, -1); refocus(t, 'dec'); }
  else if (t.dataset.unask) { asks.splice(+t.dataset.unask, 1); saveCart(); renderCart(false); }
});
// The buttons are redrawn after each tap: keep keyboard focus on the same one
function refocus(t, kind) {
  if (t.isConnected) return;
  const code = CSS.escape(t.dataset[kind]);
  const root = $('#drawer').classList.contains('open') ? '#drawer ' : 'main ';
  const seen = (q) => [...document.querySelectorAll(root + q)].find(b => !b.closest('[hidden]'));   // the same item can also sit on the hidden page
  const next = seen(`[data-${kind}="${code}"]`) || seen(`[data-inc="${code}"]`);
  if (next) next.focus({ preventScroll: true });
}

$('#more').addEventListener('click', () => { const from = shown; shown += PAGE_SIZE; renderResults(true); $('#grid').children[from]?.querySelector('button')?.focus({ preventScroll: true }); });
$('#sort').addEventListener('change', (e) => { sort = e.target.value; shown = PAGE_SIZE; renderResults(true); });
$('#home-link').addEventListener('click', (e) => { e.preventDefault(); go('home'); window.scrollTo(0, 0); });
$('#to-home').addEventListener('click', () => go('home'));
$('#cart-btn').addEventListener('click', openBasket);
$('#bar2').addEventListener('click', openBasket);
$('#close-drawer').addEventListener('click', closeBasket);
$('#overlay').addEventListener('click', closeBasket);
$('#back-step').addEventListener('click', () => entered ? history.back() : go(step === 'send' ? 'collect' : 'basket', true));
$('#to-collect').addEventListener('click', () => go('collect'));
$('#keep-shopping').addEventListener('click', closeBasket);
$('#done-close').addEventListener('click', () => { step = 'basket'; entered = false; baseHash = 'home'; go('home', true); showStep('basket'); });
$('#toast-undo').addEventListener('click', () => { const u = undo; undo = null; $('#toast').classList.remove('on'); u && u(); });
$('#ask').addEventListener('click', () => {
  const q = view.query.replace(/\s+/g, ' ').trim().slice(0, 60);
  if (q && !asks.includes(q) && asks.length < 10) { asks.push(q); saveCart(); renderCart(); renderResults(true); toast('Added. The shop will check when they get your order.'); }
});
$('#again-btn').addEventListener('click', () => {
  const l = lastOrder(); if (!l) return;
  l.items.forEach(([c, q]) => cart.set(c, q)); saveCart(); renderCart(); renderLast();
  toast(`Added ${many(l.items.length, 'product')} at today's prices`, () => { l.items.forEach(([c]) => cart.delete(c)); saveCart(); renderCart(false); renderLast(); });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#drawer').classList.contains('open')) closeBasket(); });

if (PREVIEW) $('#pretend')?.addEventListener('click', () => { store.set('wj-preview-ten', !store.get('wj-preview-ten', false)); renderStatus(); $('#pretend').textContent = store.get('wj-preview-ten', false) ? 'Use the real time' : "Pretend it's 10:00"; });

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
