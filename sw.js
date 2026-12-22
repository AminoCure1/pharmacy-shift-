// sw.js — يخزّن اللعبة على الجهاز لتعمل بدون إنترنت
const V = 'pl-v7';   // غيّر الرقم (v3, v4...) كلما أضفت ملفات جديدة للقائمة

const FILES = [
  './', 'index.html', 'manifest.json',
  'style.css', 'home.css', 'responsive.css',
  'drugs.js', 'drugs2.js', 'cases.js', 'game.js', 'shop.js', 'app.js', 'ui.js',
  'home.js', 'cases2.js', 'rules.js', 'rx-data.js', 'rx.js',
  'tutorial.js', 'reps.js', 'cart.js', 'shelves.js', 'pics.js','rxfab.js', 'casebuilder.js' ,'builder.js', 'fridge.js' ,'./share.js', 'layout.css',' drugedit.js',
  'p1.jpg', 'p2.jpg', 'p3.jpg', 'p4.jpg', 'p5.jpg', 'p6.jpg', 'p7.jpg', 'p8.jpg', 'p9.jpg', 'p10.jpg', 'p11.jpg',
  'pharmacy.jpg', 'rx1.jpg', 'vitc.jpg',
  'r1.jpg', 'r2.jpg', 'r3.jpg', 'r4.jpg', 'r5.jpg', 'r6.jpg', 'r7.jpg', 'p12.jpg' , 'p22.jpg',
  'bg.jpg',
  'd_para.jpg', 'd_ibu.jpg', 'd_diclo.jpg', 'd_asa.jpg', 'd_ome.jpg', 'd_amox.jpg', 'd_saline.jpg', 'd_pseudo.jpg', 'd_ors.jpg', 'd_lop.jpg', 'd_cet.jpg', 'd_parasyr.jpg', 'd_paradrop.jpg', 'd_ibusyr.jpg', 'd_amoxsyr.jpg', 'd_augsyr.jpg', 'd_augtab.jpg', 'd_cetsyr.jpg', 'd_lora.jpg', 'd_chlor.jpg', 'd_zincd.jpg', 'd_antacid.jpg', 'd_simet.jpg', 'd_salnose.jpg', 'd_nystd.jpg', 'd_albz.jpg', 'd_folic.jpg', 'd_iron.jpg', 'd_calc.jpg', 'd_vitd.jpg', 'd_mvsyr.jpg', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'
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
