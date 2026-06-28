const CACHE = 'meetwoyou-v10';
const ASSETS = ['./','./index.html','./dashboard.html','./privacy.html','./terms.html','./app.js','./styles.css','./manifest.json','./apple-touch-icon.png','./web-app-manifest-192x192.png','./web-app-manifest-512x512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(()=>{}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Network-first for HTML (so updates show fast), cache-first for assets
  if (req.mode === 'navigate' || (req.headers.get('accept')||'').includes('text/html')) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); return r; }).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { if (url.origin===location.origin){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); } return res; })));
  }
});
self.addEventListener('push', e => {
  let data = { title: 'Meetwoyou', body: 'You have a new notification' };
  try { if (e.data) data = e.data.json(); } catch(_){}
  e.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: './web-app-manifest-192x192.png', badge: './web-app-manifest-192x192.png' }));
});
