const app = document.getElementById('app');
const card = (t, k = '') => `<div class="card ${k}">${t}</div>`;
const btn = (t, f, k = '') => `<button class="${k}" onclick="${f}">${t}</button>`;
const show = h => { app.innerHTML = h; window.scrollTo(0, 0); };
const head = t => `<div class="top"><span>${t}</span><a onclick="home()">🏠</a></div>`;
const newDay = () => ({ sales: 0, profit: 0, scores: [] });
let G = { coins: 4250, xp: 0, idx: 0, stock: {}, day: newDay(), log: [] };

try { Object.assign(G, JSON.parse(localStorage.getItem('pl2'))); } catch (e) {}
drugs.forEach(d => { if (d.id in G.stock) d.stock = G.stock[d.id]; });

function save() {
  G.stock = Object.fromEntries(drugs.map(d => [d.id, d.stock]));
  try { localStorage.setItem('pl2', JSON.stringify(G)); } catch (e) {}
}


function home() {
  const p = cases[G.idx];
  const waiting = Math.max(0, cases.length - G.idx - 1);
  show('<div class="home">' +
    '<h1>Amino Cure Pharmacy</h1>' +
    (p ? `<div class="card hero">
        <div class="avatar">${p.face}</div>
        <h2>${p.name}</h2>
        <small>${p.age} سنة</small>
        <p>"${p.opening}"</p>
        ${btn('خدمة المريض', 'start()')}
      </div>
      <div class="note">في الانتظار: ${waiting}</div>`
      : `<div class="card hero"><div class="avatar">👏</div><h2>خلصت مرضى اليوم</h2>
        ${btn('نهاية اليوم', 'report()')}</div>`) +
    '<div class="bottom">' +
    btn('💊 الصيدلية', 'shelves()', 'alt') +
    btn('📈 التقارير', 'report()', 'alt') + '</div>' +
    `<div class="note">⭐ مستوى ${Math.floor(G.xp / 200) + 1} &nbsp; 🪙 ${G.coins}</div></div>`);
}
function report() {
  const a = G.day.scores;
  const rate = a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  const row = (k, v) => `<div class="row"><span>${k}</span><b>${v}</b></div>`;
  show(head(G.idx >= cases.length ? 'نهاية اليوم' : 'تقرير الأداء') +
    card(`<h2 style="text-align:center">🏆<br>${G.xp} XP</h2>`) +
    card(row('👥 مرضى تمت خدمتهم', a.length) + row('💰 المبيعات', G.day.sales + ' ج.س') +
      row('📊 ربح المبيعات', G.day.profit + ' ج.س') + row('⭐ متوسط الأداء', rate + '%')) +
    (G.idx >= cases.length ? btn('بدء يوم جديد', 'nextDay()') : '') +
    btn('العودة للصيدلية', 'home()', 'alt'));
}

function nextDay() {
  G.idx = 0;
  G.day = newDay();
  save();
  home();
}

home();
