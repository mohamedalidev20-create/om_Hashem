// ==========================================
// موقع مطعم أم هاشم - المنطق الرئيسي
// ==========================================
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

// ---------- الترجمة ----------
const I18N = {
  ar: { brand:'أم هاشم', search:'ابحث عن أكلة...', cart:'السلة', cartTitle:'سلة الطلبات', total:'الإجمالي', checkout:'إتمام الطلب',
    empty:'سلتك فارغة', emptySub:'أضف بعض الأطباق الشهية', add:'+ أضف', added:'✓ تمت', from:'من', inc:'الإضافات', none:'لا توجد نتائج مطابقة',
    settings:'الإعدادات', lang:'اللغة', theme:'شكل الشاشة', tAuto:'تلقائي', tLight:'عادي', tDark:'داكن', app:'التطبيق',
    install:'📲 تحميل التطبيق', installed:'✓ التطبيق مثبّت على جهازك', installHint:'من قائمة المتصفح اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»',
    iosHint:'اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»', offReady:'✓ التطبيق يشتغل بدون إنترنت', offPrep:'جاري تجهيز العمل بدون إنترنت...',
    offBanner:'📡 أنت غير متصل — بتشوف آخر منيو محفوظ', call:'للطلب اتصل على', comp:'للشكاوى والاقتراحات:',
    heroT:'أصل الأكل البلدي', heroS:'لحمة • كفتة • طواجن • حواوشي • بروست', open:'● مفتوح الآن', closed:'● المطعم مغلق حالياً',
    ckTitle:'إتمام الطلب', delivery:'توصيل للمنزل', pickup:'استلام من المطعم', name:'الاسم', phone:'رقم الموبايل', address:'العنوان بالتفصيل',
    pTime:'ميعاد الاستلام من المطعم', pHint:'هنجهز طلبك على الميعاد ده وتستلمه من المطعم', eta:'التوصيل خلال 45–60 دقيقة تقريباً',
    note:'ملاحظات (اختياري)', sub:'المجموع', fee:'خدمة التوصيل', confirm:'تأكيد الطلب', needName:'اكتب اسمك', badPhone:'رقم الموبايل غير صحيح',
    needAddr:'اكتب العنوان', done:'تم استلام طلبك!', orderNo:'رقم الطلب', sendWA:'أرسل الطلب على واتساب', back:'رجوع للمنيو',
    off:'غير متاح', sending:'جاري الإرسال...', free:'مجاناً', at:'الساعة', waNote:'لو الطلب مش وصل المطعم، ابعته من الزرار ده.', curr:'ج.م',
    soon:'خلال 45–60 دقيقة', typeLine:'نوع الطلب', unreach:'مفيش اتصال بالسيرفر — ابعت الطلب على واتساب عشان يوصل المطعم' },
  en: { brand:'Om Hashem', search:'Search for a dish...', cart:'Cart', cartTitle:'Your Order', total:'Total', checkout:'Checkout',
    empty:'Your cart is empty', emptySub:'Add some tasty dishes', add:'+ Add', added:'✓ Added', from:'From', inc:'Includes', none:'No matching results',
    settings:'Settings', lang:'Language', theme:'Screen mode', tAuto:'Auto', tLight:'Light', tDark:'Dark', app:'App',
    install:'📲 Install the app', installed:'✓ App is installed on your device', installHint:'Use your browser menu: “Install app” or “Add to Home Screen”',
    iosHint:'Tap Share, then “Add to Home Screen”', offReady:'✓ Works offline', offPrep:'Preparing offline mode...',
    offBanner:'📡 You are offline — showing the last saved menu', call:'Call to order', comp:'Complaints & suggestions:',
    heroT:'Authentic Egyptian Taste', heroS:'Meat • Kofta • Tagines • Hawawshi • Broast', open:'● Open now', closed:'● Currently closed',
    ckTitle:'Checkout', delivery:'Home delivery', pickup:'Pick up at restaurant', name:'Name', phone:'Mobile number', address:'Full address',
    pTime:'Pickup time at the restaurant', pHint:'We will have your order ready at this time', eta:'Delivery in about 45–60 minutes',
    note:'Notes (optional)', sub:'Subtotal', fee:'Delivery fee', confirm:'Confirm order', needName:'Please enter your name', badPhone:'Invalid mobile number',
    needAddr:'Please enter your address', done:'Order received!', orderNo:'Order No.', sendWA:'Send order via WhatsApp', back:'Back to menu',
    off:'Unavailable', sending:'Sending...', free:'Free', at:'at', waNote:'If the restaurant has not received it, send it with this button.', curr:'EGP',
    soon:'within 45–60 min', typeLine:'Order type', unreach:'No server connection — send the order via WhatsApp so the restaurant gets it' }
};
const LABEL_EN = { 'كندوز':'Kandooz', 'ضاني':'Lamb', 'ورك':'Thigh', 'صدر':'Breast', 'صغير':'Small', 'وسط':'Medium', 'كبير':'Large', 'ربع كيلو':'¼ kg', 'نصف كيلو':'½ kg', 'كيلو':'1 kg' };
const CAT_EN = { all:'All', mahshi:'Stuffed Veg', hawawshi:'Hawawshi', sandwiches:'Sandwiches', tagine:'Meat Tagines', tarb:'Tarb', grills:'Grills', kofta:'Kofta',
  mixed:'Mixed Plates', friends:'Friends Tray', mexat:'Combos', offers:'Om Hashem Offers', chicken:'Chicken', broast:'Broast Meals', sides:'Salads & Sides' };
const INC_EN = { 'أرز':'Rice', 'سلطة':'Salad', 'طحينة':'Tahini', 'خضار':'Veggies', 'خبز':'Bread', 'بطاطس':'Fries', 'كاتشب':'Ketchup' };

// ---------- الحالة ----------
let lang = LS.get('lang', 'ar'), theme = LS.get('theme', 'auto');
let menu = LS.get('menu', null) || { settings: { ...MENU_DATA.restaurant, deliveryFee: 0, open: true },
  categories: MENU_DATA.categories, dishes: MENU_DATA.dishes.map(d => ({ ...d, available: true })) };
let cart = LS.get('cart', []), currentCategory = 'all', searchQuery = '';
let co = { type: 'delivery', time: '', note: '' };
const t = k => I18N[lang][k] ?? k;
const nameOf = d => (lang === 'en' && d.nameEn) || d.name;
const lbl = v => lang === 'en' ? (LABEL_EN[v] || v) : v;
const money = n => `${n} ${t('curr')}`;
const dishById = id => menu.dishes.find(d => d.id === id);

// ---------- اللغة والثيم ----------
function applyLang() {
  const h = document.documentElement;
  h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = lang === 'ar' ? 'مطعم أم هاشم | المنيو والطلب' : 'Om Hashem Restaurant | Menu & Order';
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
  document.querySelectorAll('[data-ph]').forEach(e => e.placeholder = t(e.dataset.ph));
  renderAll();
}
const mq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() { document.documentElement.dataset.theme = (theme === 'dark' || (theme === 'auto' && mq.matches)) ? 'dark' : 'light'; }
mq.addEventListener('change', applyTheme);

// ---------- العرض ----------
function renderAll() { renderStatus(); renderCategories(); renderMenu(); renderCart(); renderSettings(); }

function renderStatus() {
  const s = $('#status'), open = menu.settings.open !== false;
  s.textContent = open ? t('open') : t('closed'); s.classList.toggle('closed', !open);
}

function renderCategories() {
  const nav = $('#categoriesNav');
  nav.innerHTML = menu.categories.map(c =>
    `<button class="category-chip ${c.id === currentCategory ? 'active' : ''}" data-cat="${esc(c.id)}">${esc(lang === 'en' ? (CAT_EN[c.id] || c.name) : c.name)}</button>`).join('');
  nav.querySelectorAll('.category-chip').forEach(b => b.onclick = () => { currentCategory = b.dataset.cat; renderCategories(); renderMenu(); });
}

function renderMenu() {
  const box = $('#menuContainer');
  let dishes = menu.dishes;
  if (currentCategory !== 'all') dishes = dishes.filter(d => d.category === currentCategory);
  const q = searchQuery.trim().toLowerCase();
  if (q) dishes = dishes.filter(d => `${d.name} ${d.nameEn || ''} ${d.desc}`.toLowerCase().includes(q));
  if (!dishes.length) { box.innerHTML = `<div class="empty" style="grid-column:1/-1">${t('none')}</div>`; return; }

  box.innerHTML = dishes.map((d, i) => {
    const hv = d.variants && d.variants.length;
    const price = hv ? `${t('from')} ${money(Math.min(...d.variants.map(v => v.price)))}` : money(d.price);
    const inc = d.includes ? `<p class="dish-includes">${t('inc')}: ${d.includes.map(x => esc(lang === 'en' ? (INC_EN[x] || x) : x)).join(' + ')}</p>` : '';
    const sel = hv ? `<select class="variant-select" data-id="${d.id}">${d.variants.map((v, k) => `<option value="${k}">${esc(lbl(v.label))} - ${money(v.price)}</option>`).join('')}</select>` : '';
    const off = d.available === false;
    return `<div class="dish-card ${off ? 'off' : ''}" style="--i:${Math.min(i, 14)}">
      ${off ? `<span class="badge">${t('off')}</span>` : ''}
      <div class="img-wrap"><img class="dish-img" src="${esc(d.image)}" alt="${esc(nameOf(d))}" loading="lazy"></div>
      <div class="dish-body">
        <h3 class="dish-name">${esc(nameOf(d))}</h3>
        <p class="dish-desc">${esc(d.desc)}</p>${inc}${sel}
        <div class="dish-footer"><span class="dish-price">${price}</span><button class="add-btn" data-id="${d.id}">${t('add')}</button></div>
      </div></div>`;
  }).join('');

  box.querySelectorAll('.dish-img').forEach(img => img.addEventListener('error', () => { img.src = FALLBACK; }, { once: true }));
  box.querySelectorAll('.add-btn').forEach(btn => btn.onclick = () => {
    const d = dishById(+btn.dataset.id), sel = box.querySelector(`.variant-select[data-id="${d.id}"]`);
    const v = d.variants && sel ? d.variants[+sel.value] : null;
    addToCart(d, v);
    btn.textContent = t('added'); btn.classList.add('done');
    setTimeout(() => { btn.textContent = t('add'); btn.classList.remove('done'); }, 800);
  });
}
const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#ddd"/><text x="50%" y="50%" font-size="60" text-anchor="middle" dominant-baseline="middle">🍽️</text></svg>');

// ---------- السلة ----------
function addToCart(d, v) {
  const key = v ? `${d.id}-${v.label}` : String(d.id);
  const ex = cart.find(i => i.key === key);
  if (ex) ex.qty++; else cart.push({ key, id: d.id, variant: v ? v.label : null, name: d.name, price: v ? v.price : d.price, qty: 1 });
  saveCart();
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
function saveCart() { LS.set('cart', cart); renderCart(); }
function updateQty(key, dlt) {
  const i = cart.find(x => x.key === key); if (!i) return;
  i.qty += dlt; if (i.qty <= 0) cart = cart.filter(x => x.key !== key);
  saveCart();
}
const cartTotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);

function renderCart() {
  $('#cartCount').textContent = cart.reduce((s, i) => s + i.qty, 0);
  $('#cartTotal').textContent = money(cartTotal());
  const box = $('#cartItems');
  if (!cart.length) { box.innerHTML = `<div class="empty"><p>${t('empty')}</p><small>${t('emptySub')}</small></div>`; return; }
  box.innerHTML = cart.map(i => {
    const d = dishById(i.id), nm = (d ? nameOf(d) : i.name) + (i.variant ? ` (${lbl(i.variant)})` : '');
    return `<div class="cart-item"><img src="${esc(d ? d.image : '')}" alt="">
      <div class="cart-item-info"><h4>${esc(nm)}</h4><span class="price">${money(i.price)}</span></div>
      <div class="qty"><button data-k="${esc(i.key)}" data-d="-1">−</button><span>${i.qty}</span><button data-k="${esc(i.key)}" data-d="1">+</button></div></div>`;
  }).join('');
  box.querySelectorAll('img').forEach(img => img.addEventListener('error', () => { img.src = FALLBACK; }, { once: true }));
  box.querySelectorAll('.qty button').forEach(b => b.onclick = () => updateQty(b.dataset.k, +b.dataset.d));
}

// ---------- النوافذ ----------
const overlay = $('#overlay');
function openPanel(el) { closeAll(); el.classList.add('open'); overlay.classList.add('show'); }
function closeAll() { document.querySelectorAll('.drawer.open,.modal.open').forEach(e => e.classList.remove('open')); overlay.classList.remove('show'); }
let toastT;
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2600); }

// ---------- إتمام الطلب ----------
function slots() {
  const d = new Date(Date.now() + 20 * 60000); d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  const f = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: 'numeric', minute: '2-digit' });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(d.getTime() + i * 900000)));
}
function readFields() {
  const c = LS.get('cust', {});
  if ($('#cName')) c.name = $('#cName').value;
  if ($('#cPhone')) c.phone = $('#cPhone').value;
  if ($('#cAddr')) c.address = $('#cAddr').value;
  if ($('#cTime')) co.time = $('#cTime').value;
  if ($('#cNote')) co.note = $('#cNote').value;
  LS.set('cust', c); return c;
}
function renderCheckout() {
  const c = LS.get('cust', {}), del = co.type === 'delivery', sl = slots();
  if (!sl.includes(co.time)) co.time = sl[0];
  const fee = del ? (+menu.settings.deliveryFee || 0) : 0, sub = cartTotal();
  $('#coBody').innerHTML = `<h2>${t('ckTitle')}</h2>
    <div class="seg">
      <label class="${del ? 'on' : ''}"><input type="radio" name="type" value="delivery">🛵 ${t('delivery')}</label>
      <label class="${del ? '' : 'on'}"><input type="radio" name="type" value="pickup">🏪 ${t('pickup')}</label>
    </div>
    <div class="field"><label>${t('name')}</label><input id="cName" autocomplete="name" value="${esc(c.name)}"></div>
    <div class="field"><label>${t('phone')}</label><input id="cPhone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" value="${esc(c.phone)}"></div>
    ${del ? `<div class="field"><label>${t('address')}</label><textarea id="cAddr" rows="2">${esc(c.address)}</textarea></div><p class="hint">🕒 ${t('eta')}</p>`
          : `<div class="field"><label>${t('pTime')}</label><select id="cTime">${sl.map(s => `<option ${s === co.time ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div><p class="hint">✅ ${t('pHint')}</p>`}
    <div class="field"><label>${t('note')}</label><input id="cNote" value="${esc(co.note)}"></div>
    <div class="sum"><div><span>${t('sub')}</span><span>${money(sub)}</span></div>
      ${del ? `<div><span>${t('fee')}</span><span>${fee ? money(fee) : t('free')}</span></div>` : ''}
      <div class="big"><span>${t('total')}</span><span>${money(sub + fee)}</span></div></div>
    <button class="checkout-btn" id="coSubmit">${t('confirm')}</button>
    <button class="link-btn" id="coCancel" style="width:100%">${t('back')}</button>`;
  document.querySelectorAll('#coBody input[name=type]').forEach(r => r.onchange = () => { readFields(); co.type = r.value; renderCheckout(); });
  $('#coSubmit').onclick = submitOrder; $('#coCancel').onclick = closeAll;
}

function waText(o) {
  const L = [`🍽️ *طلب جديد من ${menu.settings.name}*${o.id ? ' #' + o.id : ''}`, '',
    `👤 ${o.name}`, `📞 ${o.phone}`,
    o.type === 'delivery' ? `🛵 *توصيل* — العنوان: ${o.address}` : `🏪 *استلام من المطعم* — الساعة: ${o.pickupTime}`, '------------------------'];
  o.items.forEach(i => L.push(`• ${i.name} × ${i.qty} = ${i.price * i.qty} ج.م`));
  L.push('------------------------', `المجموع: ${o.subtotal} ج.م`);
  if (o.fee) L.push(`التوصيل: ${o.fee} ج.م`);
  L.push(`*الإجمالي: ${o.total} ج.م*`);
  if (o.note) L.push('', `📝 ${o.note}`);
  return L.join('\n');
}

async function submitOrder() {
  const c = readFields(), del = co.type === 'delivery';
  const phone = (c.phone || '').replace(/\D/g, '').replace(/^2(?=01)/, '');
  if (!(c.name || '').trim()) return toast(t('needName'));
  if (!/^01[0125]\d{8}$/.test(phone)) return toast(t('badPhone'));
  if (del && !(c.address || '').trim()) return toast(t('needAddr'));
  const payload = { type: co.type, name: c.name.trim(), phone, address: (c.address || '').trim(), pickupTime: co.time, note: co.note.trim(),
    items: cart.map(i => ({ id: i.id, variant: i.variant, qty: i.qty })) };
  const btn = $('#coSubmit'); btn.disabled = true; btn.textContent = t('sending');
  let order, synced = true;
  try {
    const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json();
    if (!r.ok) { if (r.status === 400) { toast(j.error); loadMenu(); btn.disabled = false; btn.textContent = t('confirm'); return; } throw 0; }
    order = j;
  } catch {
    synced = false;
    const items = cart.map(i => ({ name: i.name + (i.variant ? ` (${i.variant})` : ''), price: i.price, qty: i.qty }));
    const subtotal = cartTotal(), fee = del ? (+menu.settings.deliveryFee || 0) : 0;
    order = { ...payload, items, subtotal, fee, total: subtotal + fee };
  }
  cart = []; saveCart();
  const wa = `https://wa.me/${menu.settings.phone}?text=${encodeURIComponent(waText(order))}`;
  $('#coBody').innerHTML = `<div class="success"><div class="check">✓</div><h2>${t('done')}</h2>
    <div class="box">${order.id ? `<div><b>${t('orderNo')}:</b> #${order.id}</div>` : ''}
      <div><b>${t('typeLine')}:</b> ${del ? '🛵 ' + t('delivery') + ' — ' + t('soon') : '🏪 ' + t('pickup') + ' — ' + t('at') + ' <b>' + esc(order.pickupTime) + '</b>'}</div>
      <div><b>${t('total')}:</b> ${money(order.total)}</div></div>
    <a class="checkout-btn" href="${wa}" target="_blank" rel="noopener">${t('sendWA')}</a>
    <p class="set-note">${synced ? t('waNote') : t('unreach')}</p>
    <button class="link-btn" id="coCancel">${t('back')}</button></div>`;
  $('#coCancel').onclick = closeAll;
}

// ---------- الإعدادات / التثبيت ----------
let deferredInstall = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; renderSettings(); });
addEventListener('appinstalled', () => { deferredInstall = null; renderSettings(); });

function renderSettings() {
  const seg = (name, cur, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-${name}="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const ready = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
  $('#settingsBody').innerHTML = `
    <div class="set-group"><h3>🌐 ${t('lang')}</h3>${seg('lang', lang, [['ar', 'العربية'], ['en', 'English']])}</div>
    <div class="set-group"><h3>🌗 ${t('theme')}</h3>${seg('theme', theme, [['auto', t('tAuto')], ['light', '☀️ ' + t('tLight')], ['dark', '🌙 ' + t('tDark')]])}</div>
    <div class="set-group"><h3>📱 ${t('app')}</h3>
      ${isStandalone() ? `<p class="set-note">${t('installed')}</p>` : `<button class="set-btn" id="installBtn">${t('install')}</button>`}
      <p class="set-note">${ready ? t('offReady') : t('offPrep')}</p></div>`;
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; LS.set('lang', lang); applyLang(); });
  document.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { theme = b.dataset.theme; LS.set('theme', theme); applyTheme(); renderSettings(); });
  const ib = $('#installBtn');
  if (ib) ib.onclick = async () => {
    if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; renderSettings(); }
    else toast(/iphone|ipad|ipod/i.test(navigator.userAgent) ? t('iosHint') : t('installHint'));
  };
}

// ---------- تحميل المنيو من السيرفر ----------
async function loadMenu() {
  try {
    const r = await fetch('/api/menu', { cache: 'no-store' });
    if (!r.ok) throw 0;
    menu = await r.json(); LS.set('menu', menu);
    cart = cart.filter(i => dishById(i.id)); saveCart();
    renderStatus(); renderCategories(); renderMenu(); renderSettings();
  } catch {}
}

// ---------- التشغيل ----------
function fitHeader() { document.documentElement.style.setProperty('--hh', document.querySelector('.header').offsetHeight + 'px'); }
function updateOnline() { $('#offBanner').classList.toggle('show', !navigator.onLine); fitHeader(); }

applyTheme(); applyLang(); fitHeader(); updateOnline();
addEventListener('resize', fitHeader);
addEventListener('online', () => { updateOnline(); loadMenu(); });
addEventListener('offline', updateOnline);
addEventListener('keydown', e => e.key === 'Escape' && closeAll());
overlay.onclick = closeAll;
document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeAll);
$('#cartBtn').onclick = () => openPanel($('#cartDrawer'));
$('#settingsBtn').onclick = () => { renderSettings(); openPanel($('#settingsDrawer')); };
$('#checkoutBtn').onclick = () => {
  if (!cart.length) return toast(t('empty'));
  if (menu.settings.open === false) return toast(t('closed'));
  renderCheckout(); openPanel($('#checkoutModal'));
};
let st; $('#searchInput').addEventListener('input', e => { clearTimeout(st); st = setTimeout(() => { searchQuery = e.target.value; renderMenu(); }, 250); });

loadMenu(); setInterval(loadMenu, 60000);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(renderSettings).catch(() => {});
}
