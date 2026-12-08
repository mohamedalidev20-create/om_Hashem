// سيرفر مطعم أم هاشم - بدون أي مكتبات خارجية (Node 18+)
// تشغيل:  ADMIN_PASSWORD=كلمة_سر_قوية node server.js
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');

const PORT = process.env.PORT || 3000;
const PASS = process.env.ADMIN_PASSWORD || 'admin123';   // ⚠️ غيّرها قبل النشر
const PUB = path.join(__dirname, 'public'), DBF = path.join(__dirname, 'db.json');
const MIME = { '.html': 'text/html;charset=utf-8', '.css': 'text/css;charset=utf-8', '.js': 'text/javascript;charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

// ---------- قاعدة البيانات (ملف db.json) ----------
let db;
if (fs.existsSync(DBF)) db = JSON.parse(fs.readFileSync(DBF, 'utf8'));
else {
  const m = vm.runInNewContext(fs.readFileSync(path.join(PUB, 'data.js'), 'utf8') + ';MENU_DATA');
  db = { settings: { name: m.restaurant.name, phone: m.restaurant.phone, deliveryFee: 0, open: true },
    categories: m.categories, dishes: m.dishes.map(d => ({ ...d, available: true })), orders: [], nextId: 1, nextDish: 1000 };
  save();
}
function save() { fs.writeFileSync(DBF, JSON.stringify(db, null, 1)); }

// ---------- أدوات ----------
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const readBody = req => new Promise((ok, no) => { let s = ''; req.on('data', c => { s += c; if (s.length > 1e6) { req.destroy(); no(); } });
  req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch { no(); } }); });
const str = (v, n = 200) => String(v ?? '').trim().slice(0, n);
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
const sessions = new Map(), tries = new Map();
const authed = req => { const t = (req.headers.authorization || '').slice(7), e = sessions.get(t);
  if (e && e > Date.now()) return true; sessions.delete(t); return false; };

function cleanDish(b) {
  const d = { name: str(b.name), nameEn: str(b.nameEn), desc: str(b.desc, 300), category: str(b.category, 30),
    image: str(b.image, 500), available: b.available !== false };
  if (!d.name) throw 'اسم الصنف مطلوب';
  if (Array.isArray(b.variants) && b.variants.length)
    d.variants = b.variants.slice(0, 10).map(v => ({ label: str(v.label, 40), price: Math.max(0, +v.price || 0) }));
  else d.price = Math.max(0, +b.price || 0);
  if (Array.isArray(b.includes) && b.includes.length) d.includes = b.includes.map(x => str(x, 40)).filter(Boolean).slice(0, 12);
  return d;
}

// الأسعار بتتحسب هنا في السيرفر (مش من المتصفح) عشان محدش يلعب فيها
function newOrder(b) {
  if (!db.settings.open) throw 'المطعم مغلق حالياً';
  const type = b.type === 'pickup' ? 'pickup' : 'delivery';
  const name = str(b.name, 60), phone = str(b.phone, 20).replace(/\D/g, '');
  const address = str(b.address, 250);
  if (!name || phone.length < 10) throw 'بيانات ناقصة';
  if (type === 'delivery' && !address) throw 'العنوان مطلوب';
  const items = [];
  for (const it of (Array.isArray(b.items) ? b.items : []).slice(0, 60)) {
    const d = db.dishes.find(x => x.id === +it.id);
    if (!d || !d.available) throw 'صنف غير متاح حالياً';
    let price = d.price, label = null;
    if (d.variants) { const v = d.variants.find(v => v.label === it.variant); if (!v) throw 'صنف غير صحيح'; price = v.price; label = v.label; }
    items.push({ id: d.id, name: label ? `${d.name} (${label})` : d.name, price, qty: Math.min(99, Math.max(1, parseInt(it.qty) || 1)) });
  }
  if (!items.length) throw 'السلة فارغة';
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const fee = type === 'delivery' ? Math.max(0, +db.settings.deliveryFee || 0) : 0;
  const o = { id: db.nextId++, createdAt: new Date().toISOString(), status: 'new', type, name, phone, address: type === 'delivery' ? address : '',
    pickupTime: type === 'pickup' ? str(b.pickupTime, 30) : '', note: str(b.note, 200), items, subtotal, fee, total: subtotal + fee };
  db.orders.push(o); save(); return o;
}

// ---------- السيرفر ----------
http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  try {
    if (p.startsWith('/api/')) {
      const M = req.method;
      if (p === '/api/menu' && M === 'GET') { const { settings: s, categories, dishes } = db;
        return json(res, 200, { settings: { name: s.name, phone: s.phone, deliveryFee: s.deliveryFee, open: s.open }, categories, dishes }); }
      if (p === '/api/orders' && M === 'POST') return json(res, 201, newOrder(await readBody(req)));
      if (p === '/api/login' && M === 'POST') {
        const ip = req.socket.remoteAddress, t = tries.get(ip) || { n: 0, at: Date.now() };
        if (Date.now() - t.at > 6e5) { t.n = 0; t.at = Date.now(); }
        if (t.n >= 5) return json(res, 429, { error: 'محاولات كتير، جرّب بعد شوية' });
        const b = await readBody(req);
        if (!crypto.timingSafeEqual(hash(b.password), hash(PASS))) { t.n++; tries.set(ip, t); return json(res, 401, { error: 'كلمة السر غلط' }); }
        tries.delete(ip);
        const tk = crypto.randomBytes(24).toString('hex'); sessions.set(tk, Date.now() + 12 * 36e5);
        return json(res, 200, { token: tk });
      }
      if (!authed(req)) return json(res, 401, { error: 'unauthorized' });

      if (p === '/api/admin/orders' && M === 'GET') return json(res, 200, db.orders.slice().reverse());
      if (p === '/api/admin/settings' && M === 'PUT') { const b = await readBody(req);
        db.settings = { name: str(b.name, 60) || db.settings.name, phone: str(b.phone, 20).replace(/\D/g, '') || db.settings.phone,
          deliveryFee: Math.max(0, +b.deliveryFee || 0), open: !!b.open };
        save(); return json(res, 200, db.settings); }
      if (p === '/api/admin/dishes' && M === 'POST') { const d = { id: db.nextDish++, ...cleanDish(await readBody(req)) };
        db.dishes.push(d); save(); return json(res, 201, d); }
      const m = p.match(/^\/api\/admin\/(orders|dishes)\/(\d+)$/);
      if (m) {
        const id = +m[2];
        if (m[1] === 'orders' && M === 'PATCH') { const o = db.orders.find(x => x.id === id); if (!o) throw 'not found';
          const st = (await readBody(req)).status;
          if (!['new', 'preparing', 'ready', 'done', 'cancelled'].includes(st)) throw 'bad status';
          o.status = st; save(); return json(res, 200, o); }
        if (m[1] === 'dishes') {
          const i = db.dishes.findIndex(x => x.id === id); if (i < 0) throw 'not found';
          if (M === 'PUT') { db.dishes[i] = { id, ...cleanDish(await readBody(req)) }; save(); return json(res, 200, db.dishes[i]); }
          if (M === 'DELETE') { db.dishes.splice(i, 1); save(); return json(res, 200, { ok: true }); }
        }
      }
      return json(res, 404, { error: 'not found' });
    }

    // ملفات الموقع
    const f = p === '/' ? '/index.html' : p === '/admin' ? '/admin.html' : p;
    const fp = path.normalize(path.join(PUB, f));
    if (!fp.startsWith(PUB) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(fp).pipe(res);
  } catch (e) { json(res, 400, { error: typeof e === 'string' ? e : 'طلب غير صحيح' }); }
}).listen(PORT, () => console.log(`🍽️  الموقع: http://localhost:${PORT}   |   لوحة التحكم: http://localhost:${PORT}/admin`));
