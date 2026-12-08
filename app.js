// ==========================================
// تشغيل الموقع (الأقسام، البحث، السلة، الطلب)
// ==========================================

const CURRENCY = MENU_DATA.restaurant.currency;
const FALLBACK_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#eee"/><text x="50%" y="50%" font-size="60" text-anchor="middle" dominant-baseline="middle">🍽️</text></svg>'
);

let currentCategory = 'all';
let searchQuery = '';
let cart = loadCart();

function loadCart() {
  try { return JSON.parse(localStorage.getItem('cart') || '[]'); }
  catch (e) { return []; }
}

// ---------- الأقسام ----------
function renderCategories() {
  const nav = document.getElementById('categoriesNav');
  nav.innerHTML = MENU_DATA.categories.map(cat =>
    `<button class="category-chip ${cat.id === currentCategory ? 'active' : ''}" data-cat="${cat.id}">${cat.name}</button>`
  ).join('');

  nav.querySelectorAll('.category-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCategory = btn.dataset.cat;
      renderCategories();
      renderMenu();
    });
  });
}

// ---------- الأكلات ----------
function renderMenu() {
  const container = document.getElementById('menuContainer');
  let dishes = MENU_DATA.dishes;

  if (currentCategory !== 'all') dishes = dishes.filter(d => d.category === currentCategory);
  const q = searchQuery.trim().toLowerCase();
  if (q) dishes = dishes.filter(d => d.name.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q));

  if (dishes.length === 0) {
    container.innerHTML = '<div class="empty-cart" style="grid-column:1/-1"><p>لا توجد نتائج مطابقة</p></div>';
    return;
  }

  container.innerHTML = dishes.map(dish => {
    const hasVariants = dish.variants && dish.variants.length > 0;
    const priceHTML = hasVariants
      ? `<span class="dish-price">من ${Math.min(...dish.variants.map(v => v.price))} ${CURRENCY}</span>`
      : `<span class="dish-price">${dish.price} ${CURRENCY}</span>`;

    const includesHTML = dish.includes ? `<p class="dish-includes">الإضافات: ${dish.includes.join(' + ')}</p>` : '';

    const variantsHTML = hasVariants
      ? `<select class="variant-select" data-id="${dish.id}">
           ${dish.variants.map((v, i) => `<option value="${i}">${v.label} - ${v.price} ${CURRENCY}</option>`).join('')}
         </select>` : '';

    return `
      <div class="dish-card">
        <img class="dish-img" src="${dish.image}" alt="${dish.name}" loading="lazy" data-fallback>
        <div class="dish-body">
          <h3 class="dish-name">${dish.name}</h3>
          <p class="dish-desc">${dish.desc}</p>
          ${includesHTML}
          ${variantsHTML}
          <div class="dish-footer">
            ${priceHTML}
            <button class="add-btn" data-id="${dish.id}">+ أضف</button>
          </div>
        </div>
      </div>`;
  }).join('');

  container.querySelectorAll('img[data-fallback]').forEach(img => {
    img.addEventListener('error', () => { img.src = FALLBACK_IMG; }, { once: true });
  });

  container.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const dish = MENU_DATA.dishes.find(d => d.id === id);
      const select = container.querySelector(`.variant-select[data-id="${id}"]`);

      if (dish.variants && select) {
        const v = dish.variants[parseInt(select.value)];
        addToCart(id, v.label, v.price);
      } else {
        addToCart(id, null, dish.price);
      }
      flashButton(btn);
    });
  });
}

function flashButton(btn) {
  const old = btn.textContent;
  btn.textContent = '✓ تمت';
  setTimeout(() => { btn.textContent = old; }, 700);
}

// ---------- السلة ----------
function addToCart(dishId, variantLabel, price) {
  const dish = MENU_DATA.dishes.find(d => d.id === dishId);
  if (!dish) return;

  const finalPrice = price ?? dish.price;
  const finalName = variantLabel ? `${dish.name} (${variantLabel})` : dish.name;
  const key = variantLabel ? `${dishId}-${variantLabel}` : String(dishId);

  const existing = cart.find(i => i.key === key);
  if (existing) existing.qty++;
  else cart.push({ key, id: dishId, name: finalName, price: finalPrice, image: dish.image, qty: 1 });

  saveCart();
}

function saveCart() {
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch (e) {}
  renderCart();
  updateCartCount();
}

function updateQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.key !== key);
  saveCart();
}

function getCartTotal() {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');

  if (cart.length === 0) {
    container.innerHTML = '<div class="empty-cart"><p>سلتك فارغة</p><small>أضف بعض الأطباق الشهية</small></div>';
    totalEl.textContent = '0 ' + CURRENCY;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" data-fallback>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span class="price">${item.price} ${CURRENCY}</span>
      </div>
      <div class="qty-controls">
        <button data-key="${item.key}" data-delta="-1">−</button>
        <span>${item.qty}</span>
        <button data-key="${item.key}" data-delta="1">+</button>
      </div>
    </div>`).join('');

  container.querySelectorAll('img[data-fallback]').forEach(img => {
    img.addEventListener('error', () => { img.src = FALLBACK_IMG; }, { once: true });
  });

  container.querySelectorAll('.qty-controls button').forEach(btn => {
    btn.addEventListener('click', () => updateQty(btn.dataset.key, parseInt(btn.dataset.delta)));
  });

  totalEl.textContent = getCartTotal() + ' ' + CURRENCY;
}

function updateCartCount() {
  document.getElementById('cartCount').textContent = cart.reduce((s, i) => s + i.qty, 0);
}

// ---------- واتساب ----------
function sendOrderViaWhatsApp() {
  if (cart.length === 0) { alert('السلة فارغة!'); return; }

  let msg = 'طلب جديد من مطعم أم هاشم:\n------------------------\n';
  cart.forEach(item => {
    msg += `• ${item.name} × ${item.qty} = ${item.price * item.qty} ${CURRENCY}\n`;
  });
  msg += `------------------------\nالإجمالي: ${getCartTotal()} ${CURRENCY}`;

  window.open(`https://wa.me/${MENU_DATA.restaurant.phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

// ---------- التشغيل ----------
document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderMenu();
  renderCart();
  updateCartCount();

  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('overlay');
  const openCart = () => { drawer.classList.add('open'); overlay.classList.add('show'); };
  const closeCart = () => { drawer.classList.remove('open'); overlay.classList.remove('show'); };

  document.getElementById('cartBtn').onclick = openCart;
  document.getElementById('closeCart').onclick = closeCart;
  overlay.onclick = closeCart;
  document.getElementById('checkoutBtn').onclick = sendOrderViaWhatsApp;

  let timer;
  document.getElementById('searchInput').addEventListener('input', e => {
    clearTimeout(timer);
    timer = setTimeout(() => { searchQuery = e.target.value; renderMenu(); }, 300);
  });
});
