// sw.js — يخزّن اللعبة على الجهاز لتعمل بدون إنترنت
const V = 'pl-v2';   // غيّر الرقم (v3, v4...) كلما أضفت ملفات جديدة للقائمة

const FILES = [
  './', 'index.html', 'manifest.json',
  'style.css', 'home.css', 'responsive.css',
  'drugs.js', 'drugs2.js', 'cases.js', 'game.js', 'shop.js', 'app.js', 'ui.js',
  'home.js', 'tutorial.js', 'reps.js', 'cart.js', 'shelves.js', 'pics.js',
  'p1.jpg', 'p2.jpg', 'p3.jpg',
  'r1.jpg', 'r2.jpg', 'r3.jpg', 'r4.jpg', 'r5.jpg', 'r6.jpg', 'r7.jpg',
  'bg.jpg', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.allSettled(FILES.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// يعرض النسخة المخزّنة فوراً، ويحدّثها من الشبكة في الخلفية
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(V).then(c =>
      c.match(r, { ignoreSearch: true }).then(hit => {
        const net = fetch(r).then(res => {
          if (res && res.ok) c.put(r, res.clone());
          return res;
        }).catch(() => hit || (r.mode === 'navigate' ? c.match('index.html') : undefined));
        return hit || net;
      })
    )
  );
});
