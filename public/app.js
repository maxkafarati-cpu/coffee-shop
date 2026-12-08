// Menu, order basket and opening hours
const MENU = [
  { id: 'espresso', cat: 'Coffee', icon: '☕', name: 'House Espresso', price: 1800, text: 'Dark chocolate and orange peel. Short, thick and bright.' },
  { id: 'flat', cat: 'Coffee', icon: '🥛', name: 'Flat White', price: 3200, text: 'A double shot under silky milk. Our most ordered cup.' },
  { id: 'honey', cat: 'Coffee', icon: '🍯', name: 'Honey Latte', price: 3800, text: 'Local honey, a pinch of cinnamon and slow-steamed milk.' },
  { id: 'cold', cat: 'Cold', icon: '🧊', name: '18-Hour Cold Brew', price: 3500, text: 'Steeped overnight. Smooth, strong and never bitter.' },
  { id: 'zobo', cat: 'Cold', icon: '🌺', name: 'Sparkling Zobo', price: 2500, text: 'Hibiscus, ginger and pineapple over ice.' },
  { id: 'mocha', cat: 'Cold', icon: '🍫', name: 'Iced Mocha', price: 4200, text: 'Cocoa, espresso and cold milk, finished with cream.' },
  { id: 'croissant', cat: 'Bakery', icon: '🥐', name: 'Butter Croissant', price: 2200, text: 'Layered by hand and baked every morning.' },
  { id: 'banana', cat: 'Bakery', icon: '🍌', name: 'Banana Bread', price: 2400, text: 'Warm, moist, with toasted coconut on top.' },
  { id: 'pie', cat: 'Bakery', icon: '🥟', name: 'Chicken Pie', price: 2800, text: 'Flaky pastry with a peppery chicken filling.' }
];
const HOURS = [['Sunday', 9, 18], ['Monday', 7, 20], ['Tuesday', 7, 20], ['Wednesday', 7, 20], ['Thursday', 7, 20], ['Friday', 7, 22], ['Saturday', 8, 22]];

const $ = id => document.getElementById(id);
const naira = n => '₦' + n.toLocaleString('en-NG');
const cart = load();

function load() { try { const c = JSON.parse(localStorage.getItem('hb_cart')) || {}; return Object.fromEntries(Object.entries(c).filter(([id, q]) => MENU.some(m => m.id === id) && q > 0)); } catch (e) { return {}; } }
function save() { try { localStorage.setItem('hb_cart', JSON.stringify(cart)); } catch (e) { } }

// ---- menu
const cats = ['All', ...new Set(MENU.map(m => m.cat))];
function drawMenu(cat) {
  $('items').innerHTML = MENU.filter(m => cat === 'All' || m.cat === cat).map((m, i) =>
    `<article class="item" style="animation-delay:${i * 40}ms"><span class="ic">${m.icon}</span><h3>${m.name}</h3><p>${m.text}</p><div class="row"><span class="price">${naira(m.price)}</span><button class="add" data-add="${m.id}" aria-label="Add ${m.name}">Add +</button></div></article>`).join('');
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.textContent === cat));
}
$('tabs').innerHTML = cats.map(c => `<button>${c}</button>`).join('');
$('tabs').onclick = e => { if (e.target.tagName === 'BUTTON') drawMenu(e.target.textContent); };
drawMenu('All');

// ---- basket
function drawCart() {
  const ids = Object.keys(cart);
  $('count').textContent = ids.reduce((s, id) => s + cart[id], 0);
  $('lines').innerHTML = ids.length ? ids.map(id => {
    const m = MENU.find(x => x.id === id);
    return `<li><span class="n">${m.name}<small>${naira(m.price * cart[id])}</small></span><button data-less="${id}" aria-label="Remove one ${m.name}">−</button><b>${cart[id]}</b><button data-add="${id}" aria-label="Add one ${m.name}">+</button></li>`;
  }).join('') : '<li class="empty">Nothing here yet. Add something from the menu.</li>';
  $('total').textContent = naira(ids.reduce((s, id) => s + MENU.find(x => x.id === id).price * cart[id], 0));
  $('place').disabled = !ids.length;
  save();
}
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), less = e.target.closest('[data-less]');
  if (add) {
    cart[add.dataset.add] = (cart[add.dataset.add] || 0) + 1; $('note').textContent = ''; drawCart();
    const b = $('openBasket'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  if (less) { const id = less.dataset.less; if (--cart[id] <= 0) delete cart[id]; drawCart(); }
});
function basket(open) { $('basket').hidden = $('shade').hidden = !open; document.body.style.overflow = open ? 'hidden' : ''; (open ? $('closeBasket') : $('openBasket')).focus(); }
$('openBasket').onclick = () => basket(true);
$('closeBasket').onclick = $('shade').onclick = () => basket(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('basket').hidden) basket(false); });
$('place').onclick = () => {
  Object.keys(cart).forEach(id => delete cart[id]);
  drawCart();
  $('note').textContent = 'This is a concept site, so no order was sent. On a real café site it would go straight to the counter.';
};
drawCart();

// ---- mobile menu
$('burger').onclick = () => { const open = $('links').classList.toggle('open'); $('burger').setAttribute('aria-expanded', open); };
$('links').onclick = () => { $('links').classList.remove('open'); $('burger').setAttribute('aria-expanded', false); };

// ---- opening hours, in Lagos time wherever the visitor is
const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
const day = now.getDay(), hour = now.getHours() + now.getMinutes() / 60;
const clock = h => (h % 12 || 12) + (h < 12 ? ' am' : ' pm');
$('hours').innerHTML = HOURS.map((d, i) => `<tr class="${i === day ? 'today' : ''}"><td>${d[0]}</td><td>${clock(d[1])} – ${clock(d[2])}</td></tr>`).join('');
const isOpen = hour >= HOURS[day][1] && hour < HOURS[day][2];
$('openDot').classList.toggle('on', isOpen);
$('openText').textContent = isOpen ? `Open now · until ${clock(HOURS[day][2])}` : `Closed now · opens ${clock(HOURS[hour < HOURS[day][1] ? day : (day + 1) % 7][1])}`;
