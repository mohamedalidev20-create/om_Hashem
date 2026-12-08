// Service Worker - يخلّي الموقع يشتغل بدون إنترنت
const V = 'omh-v1', SHELL = ['/', '/style.css', '/app.js', '/data.js', '/manifest.json', '/icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), same = u.origin === location.origin;
  if (r.method !== 'GET') return;
  if (same && (u.pathname.startsWith('/api/admin') || u.pathname.startsWith('/admin'))) return;
  // المنيو والصفحة: الشبكة أولاً ثم النسخة المحفوظة
  if (same && (u.pathname === '/api/menu' || r.mode === 'navigate')) {
    const key = r.mode === 'navigate' ? '/' : r;
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); } return res; })
      .catch(() => caches.match(key)));
    return;
  }
  // باقي الملفات والصور والخطوط: من الكاش وتتحدث في الخلفية
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
