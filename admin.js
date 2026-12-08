const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ST = { new: 'جديد', preparing: 'قيد التحضير', ready: 'جاهز / في الطريق', done: 'تم', cancelled: 'ملغي' };
let token = sessionStorage.getItem('tk'), tab = 'orders', orders = [], menu = null, filter = 'all', seen = 0, timer;

async function api(path, method = 'GET', body) {
  const r = await fetch('/api/' + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: body && JSON.stringify(body) });
  if (r.status === 401 && path !== 'login') { logout(); throw 'انتهت الجلسة'; }
  const j = await r.json(); if (!r.ok) throw j.error || 'حصل خطأ'; return j;
}
function logout() { sessionStorage.removeItem('tk'); token = null; clearInterval(timer); $('#app').classList.add('hide'); $('#login').classList.remove('hide'); }
async function login() {
  try { const j = await api('login', 'POST', { password: $('#pw').value }); token = j.token; sessionStorage.setItem('tk', token); start(); }
  catch (e) { $('#loginErr').textContent = e; }
}
$('#loginBtn').onclick = login; $('#pw').onkeydown = e => e.key === 'Enter' && login(); $('#logout').onclick = logout;

function beep() { try { const a = new AudioContext(), o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 880; o.start(); o.stop(a.currentTime + .25); } catch {} }

async function start() {
  $('#login').classList.add('hide'); $('#app').classList.remove('hide');
  await refresh(true); show(tab);
  clearInterval(timer); timer = setInterval(() => refresh(false), 10000);
}
async function refresh(first) {
  try {
    orders = await api('admin/orders');
    const r = await fetch('/api/menu'); menu = await r.json();
    const n = orders.filter(o => o.status === 'new').length;
    if (!first && n > seen) beep(); seen = n;
    if (tab === 'orders' && !document.activeElement.closest('select')) show('orders');
  } catch {}
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => show(b.dataset.t));
function show(t) {
  tab = t; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  ({ orders: vOrders, menu: vMenu, stats: vStats, settings: vSettings })[t]();
}
const fmtDate = s => new Date(s).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' });

// ---------- الطلبات ----------
function vOrders() {
  const list = orders.filter(o => filter === 'all' || o.status === filter);
  $('#view').innerHTML = `<div class="chips">${['all', ...Object.keys(ST)].map(k => `<button data-f="${k}" class="${filter === k ? 'on' : ''}">${k === 'all' ? 'الكل' : ST[k]}${k === 'new' ? ' (' + orders.filter(o => o.status === 'new').length + ')' : ''}</button>`).join('')}</div>` +
    (list.map(o => `<div class="card"><div class="row sp"><b>#${o.id} — ${esc(o.name)}</b><span class="tag ${o.status}">${ST[o.status]}</span></div>
      <div class="row sp" style="margin-top:6px;color:#bbb;font-size:.9rem"><span>📞 <a style="color:var(--p)" href="tel:${esc(o.phone)}">${esc(o.phone)}</a></span><span>${fmtDate(o.createdAt)}</span></div>
      <p style="margin:6px 0">${o.type === 'delivery' ? '🛵 <b>توصيل:</b> ' + esc(o.address) : '🏪 <b>استلام من المطعم الساعة:</b> ' + esc(o.pickupTime)}</p>
      <div class="items">${o.items.map(i => `${esc(i.name)} × ${i.qty} <span style="float:left">${i.price * i.qty}</span>`).join('<br>')}</div>
      ${o.note ? `<p>📝 ${esc(o.note)}</p>` : ''}
      <div class="row sp"><b style="color:var(--p)">الإجمالي: ${o.total} ج.م${o.fee ? ' (شامل توصيل ' + o.fee + ')' : ''}</b>
      <select data-o="${o.id}" style="width:auto">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>`).join('') || '<p style="color:var(--m);text-align:center;padding:40px">لا توجد طلبات</p>');
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; vOrders(); });
  document.querySelectorAll('[data-o]').forEach(s => s.onchange = async () => { try { await api('admin/orders/' + s.dataset.o, 'PATCH', { status: s.value }); await refresh(true); show('orders'); } catch (e) { alert(e); } });
}

// ---------- المنيو ----------
let mq = '';
function vMenu() {
  const cn = id => (menu.categories.find(c => c.id === id) || {}).name || '';
  const rows = menu.dishes.filter(d => `${d.name} ${d.nameEn || ''}`.includes(mq)).map(d => {
    const p = d.variants ? d.variants.map(v => `${esc(v.label)}: ${v.price}`).join(' | ') : d.price;
    return `<tr><td>${esc(d.name)}</td><td class="hm">${esc(cn(d.category))}</td><td>${p}</td>
      <td><label class="sw"><input type="checkbox" data-av="${d.id}" ${d.available !== false ? 'checked' : ''}><i></i></label></td>
      <td><button class="btn g sm" data-ed="${d.id}">تعديل</button> <button class="btn r sm" data-del="${d.id}">حذف</button></td></tr>`;
  }).join('');
  $('#view').innerHTML = `<div class="row sp" style="margin-bottom:12px"><input id="mq" placeholder="🔍 بحث..." value="${esc(mq)}" style="max-width:260px"><button class="btn" id="addDish">+ إضافة صنف</button></div>
    <div class="card" style="overflow:auto"><table><tr><th>الصنف</th><th class="hm">القسم</th><th>السعر</th><th>متاح</th><th></th></tr>${rows}</table></div>`;
  $('#mq').oninput = e => { mq = e.target.value; vMenu(); $('#mq').focus(); $('#mq').setSelectionRange(mq.length, mq.length); };
  $('#addDish').onclick = () => dishForm();
  document.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => dishForm(menu.dishes.find(d => d.id == b.dataset.ed)));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const d = menu.dishes.find(d => d.id == b.dataset.del);
    if (confirm('حذف «' + d.name + '» نهائياً؟')) { await api('admin/dishes/' + d.id, 'DELETE'); await refresh(true); vMenu(); }
  });
  document.querySelectorAll('[data-av]').forEach(c => c.onchange = async () => {
    const d = menu.dishes.find(d => d.id == c.dataset.av); await api('admin/dishes/' + d.id, 'PUT', { ...d, available: c.checked }); await refresh(true);
  });
}
function dishForm(d) {
  d = d || { name: '', nameEn: '', desc: '', category: menu.categories[1].id, price: 0, image: '', available: true };
  const vs = (d.variants || []).map(v => `${v.label}:${v.price}`).join('\n');
  $('#modal').innerHTML = `<div class="modal"><div class="box"><h3 style="margin-bottom:8px">${d.id ? 'تعديل صنف' : 'إضافة صنف'}</h3>
    <label>الاسم (عربي)</label><input id="fN" value="${esc(d.name)}"><label>الاسم (English - اختياري)</label><input id="fE" value="${esc(d.nameEn)}">
    <label>الوصف</label><input id="fD" value="${esc(d.desc)}">
    <label>القسم</label><select id="fC">${menu.categories.filter(c => c.id !== 'all').map(c => `<option value="${esc(c.id)}" ${c.id === d.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    <label>السعر (لو الصنف بسعر واحد)</label><input id="fP" type="number" min="0" value="${d.price ?? 0}">
    <label>أو أحجام متعددة — سطر لكل حجم بالشكل «الاسم:السعر» (لو كتبت هنا يتجاهل السعر فوق)</label><textarea id="fV" rows="3" placeholder="كندوز:60&#10;ضاني:70">${esc(vs)}</textarea>
    <label>رابط الصورة</label><input id="fI" dir="ltr" value="${esc(d.image)}">
    <label>الإضافات (مفصولة بفاصلة)</label><input id="fX" value="${esc((d.includes || []).join('، '))}">
    <label class="row" style="margin:10px 0"><input type="checkbox" id="fA" style="width:auto" ${d.available !== false ? 'checked' : ''}> متاح للطلب</label>
    <p class="err" id="fErr"></p><div class="row"><button class="btn" id="fSave">حفظ</button><button class="btn g" id="fCancel">إلغاء</button></div></div></div>`;
  $('#fCancel').onclick = () => $('#modal').innerHTML = '';
  $('#fSave').onclick = async () => {
    const variants = $('#fV').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.lastIndexOf(':'); return { label: l.slice(0, i).trim(), price: +l.slice(i + 1) || 0 }; }).filter(v => v.label);
    const body = { name: $('#fN').value, nameEn: $('#fE').value, desc: $('#fD').value, category: $('#fC').value, price: +$('#fP').value, variants, image: $('#fI').value,
      includes: $('#fX').value.split(/[,،]/).map(s => s.trim()).filter(Boolean), available: $('#fA').checked };
    try { await api(d.id ? 'admin/dishes/' + d.id : 'admin/dishes', d.id ? 'PUT' : 'POST', body); $('#modal').innerHTML = ''; await refresh(true); vMenu(); }
    catch (e) { $('#fErr').textContent = e; }
  };
}

// ---------- الإحصائيات ----------
function vStats() {
  const ok = orders.filter(o => o.status !== 'cancelled'), sum = a => a.reduce((s, o) => s + o.total, 0);
  const today = new Date().toDateString(), tdy = ok.filter(o => new Date(o.createdAt).toDateString() === today);
  const top = {}; ok.forEach(o => o.items.forEach(i => top[i.name] = (top[i.name] || 0) + i.qty));
  const tops = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 7), mx = tops[0] ? tops[0][1] : 1;
  const days = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - 6 + k); return d; })
    .map(d => ({ l: d.toLocaleDateString('ar-EG', { weekday: 'long' }), v: sum(ok.filter(o => new Date(o.createdAt).toDateString() === d.toDateString())) }));
  const dm = Math.max(1, ...days.map(d => d.v));
  const dl = ok.filter(o => o.type === 'delivery').length;
  $('#view').innerHTML = `<div class="grid" style="margin-bottom:14px">
    <div class="stat"><b>${sum(ok)}</b><span>إجمالي المبيعات (ج.م)</span></div><div class="stat"><b>${sum(tdy)}</b><span>مبيعات اليوم</span></div>
    <div class="stat"><b>${ok.length}</b><span>عدد الطلبات</span></div><div class="stat"><b>${ok.length ? Math.round(sum(ok) / ok.length) : 0}</b><span>متوسط الطلب</span></div>
    <div class="stat"><b>${dl} / ${ok.length - dl}</b><span>توصيل / استلام</span></div></div>
    <div class="card"><h3 style="margin-bottom:8px">مبيعات آخر 7 أيام</h3>${days.map(d => `<div class="bar"><span>${d.l}</span><div style="width:${d.v / dm * 60}%"></div><span>${d.v}</span></div>`).join('')}</div>
    <div class="card"><h3 style="margin-bottom:8px">الأكثر طلباً</h3>${tops.map(([n, q]) => `<div class="bar"><span>${esc(n)}</span><div style="width:${q / mx * 60}%"></div><span>${q}</span></div>`).join('') || '<p style="color:var(--m)">لا توجد بيانات بعد</p>'}</div>`;
}

// ---------- الإعدادات ----------
function vSettings() {
  const s = menu.settings;
  $('#view').innerHTML = `<div class="card" style="max-width:500px"><h3 style="margin-bottom:8px">إعدادات المطعم</h3>
    <label>اسم المطعم</label><input id="sN" value="${esc(s.name)}">
    <label>رقم واتساب استقبال الطلبات (بكود الدولة، مثال 201060808085)</label><input id="sP" dir="ltr" value="${esc(s.phone)}">
    <label>خدمة التوصيل (ج.م) — اكتب 0 لو مجاناً</label><input id="sF" type="number" min="0" value="${s.deliveryFee}">
    <label class="row" style="margin:12px 0"><input type="checkbox" id="sO" style="width:auto" ${s.open !== false ? 'checked' : ''}> المطعم مفتوح لاستقبال الطلبات</label>
    <p class="err" id="sErr"></p><button class="btn" id="sSave">حفظ</button></div>`;
  $('#sSave').onclick = async () => {
    try { await api('admin/settings', 'PUT', { name: $('#sN').value, phone: $('#sP').value, deliveryFee: +$('#sF').value, open: $('#sO').checked });
      await refresh(true); $('#sErr').style.color = 'var(--ok)'; $('#sErr').textContent = '✓ تم الحفظ'; } catch (e) { $('#sErr').textContent = e; }
  };
}

if (token) start().catch(logout);
