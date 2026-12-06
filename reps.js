// ===== reps.js: مندوبو شركات الأدوية (يُحمّل بعد home.js و tutorial.js) =====
document.head.insertAdjacentHTML('beforeend', '<style>.h-rep{background:#e4f4ee!important}.urg.ur{background:#2a7fb8}.rp{direction:rtl;background:#f1edfc}.rp-head{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;box-shadow:0 2px 8px #4c2a9218}.rp-head button{width:auto;padding:4px 12px}.rp-body{flex:1;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:6px;width:100%;max-width:560px;margin:0 auto}.rp-who{display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:8px 10px}.rp-who .ph{width:52px;height:52px;border-radius:14px;font-size:28px}.rp-who small{display:block;color:#6f64a0}.rb{max-width:86%;padding:8px 12px;border-radius:14px;font-size:13px;line-height:1.5}.rb.r{align-self:flex-start;background:#e6dcfb}.rb.m{align-self:flex-end;background:#fff;box-shadow:0 2px 8px #0001}.rp-foot{width:100%;max-width:560px;margin:0 auto;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px}.rp-q{display:flex;flex-wrap:wrap;gap:5px}.rp-q button{width:auto;flex:1 1 45%;font-size:12px;font-weight:normal;padding:6px 4px}.rp-dec{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:6px}.rp-dec button{font-size:12px;padding:8px 2px}.rp-sum{background:#fff;border-radius:14px;padding:6px 12px;font-size:13px}.rp-step{display:grid;grid-template-columns:56px 1fr 56px;gap:8px;align-items:center;margin:6px 0}.rp-step b{text-align:center;font-size:24px}.rp-warn{background:#fff4d6;border-radius:12px;padding:8px 10px;font-size:12.5px}.rp-bad{background:#fee2e2}</style>');

// صفقات المندوبين. v: good / ok / risky / bad
const REPT = [
  { who: 'سامر', co: 'شركة النيل للأدوية', face: '🧑🏾‍💼', id: 'para', cost: 300, bonusAt: 10, bonus: 2, exp: 24, reg: true, v: 'good',
    why: 'سعر أقل من تكلفتك الحالية، والدواء مسجل وصلاحيته طويلة وفيه عرض مجاني: صفقة ممتازة.' },
  { who: 'هالة', co: 'ابن سينا للأدوية', face: '👩🏽‍💼', id: 'cet', cost: 420, bonusAt: 10, bonus: 1, exp: 30, reg: true, v: 'good',
    why: 'سعر أقل من تكلفتك، ومسجل، وصلاحية طويلة، وعليه عرض كمية.' },
  { who: 'طارق', co: 'شركة الصفا', face: '👨🏿‍💼', id: 'ome', cost: 650, bonusAt: 0, bonus: 0, exp: 5, reg: true, v: 'risky',
    why: 'السعر مغري لكن الصلاحية قصيرة جداً. الكمية الكبيرة ممكن تتلف قبل ما تتباع.' },
  { who: 'ماجد', co: 'مؤسسة المدينة', face: '🧔🏾‍♂️', id: 'ors', cost: 120, bonusAt: 20, bonus: 5, exp: 18, reg: false, v: 'bad',
    why: 'الدواء غير مسجل رسمياً: خطر على المرضى ومخالف للقانون، وسعره الرخيص هو الطعم.' },
  { who: 'دينا', co: 'شركة الشرق', face: '👩🏾‍💼', id: 'ibu', cost: 640, bonusAt: 0, bonus: 0, exp: 20, reg: true, v: 'ok',
    why: 'سعر قريب من تكلفتك الحالية ومسجل، بدون عرض. صفقة عادية: مقبولة أو مرفوضة.' },
  { who: 'عادل', co: 'مصنع الأمل', face: '🧑🏽‍💼', id: 'amox', cost: 950, bonusAt: 10, bonus: 1, exp: 18, reg: true, v: 'good',
    why: 'أرخص من تكلفتك الحالية ومسجل، وعليه عرض. تذكّر إنه بوصفة طبية.' },
  { who: 'سلمى', co: 'شركة الحياة', face: '👩🏿‍💼', id: 'vitc', cost: 500, bonusAt: 10, bonus: 2, exp: 24, reg: true, v: 'ok',
    nw: { name: 'Vitamin C', strength: '1000 mg', use: 'فيتامين سي فوّار', price: 800, color: '#f59e0b', photo: 'vitc.jpg' },
    why: 'منتج جديد بهامش كويس ومسجل، لكن ما عندك حالات بتحتاجو هسه، فالكمية الصغيرة أنسب.' }
];
const RQ = [
  { ask: 'شنو سعر الجملة للعلبة؟', key: true,
    rep: r => `السعر ${r.cost} ج.س للعلبة، وتبيعها بـ ${r.price} ج.س، يعني هامشك ${r.price - r.cost} ج.س.${r.cur ? ` (سعر شرائك الحالي ${r.cur} ج.س)` : ''}` },
  { ask: 'الدواء مسجل رسمياً؟', key: true,
    rep: r => r.reg ? 'أكيد، مسجل في المجلس القومي للأدوية والسموم، ومعاي رقم التسجيل.' : 'والله لسه تحت التسجيل، لكن نفس الجودة وبديك عينة.' },
  { ask: 'الصلاحية كم؟', key: true,
    rep: r => r.exp >= 12 ? `باقي ${r.exp} شهر على الصلاحية.` : `باقي ${r.exp} شهور بس، عشان كده السعر رخيص.` },
  { ask: 'في عرض أو خصم كمية؟', key: false,
    rep: r => r.bonusAt ? `لو أخدت ${r.bonusAt} علب بتاخد ${r.bonus} مجاناً.` : 'ما في عرض كمية للأسف، السعر نهائي.' }
];

const rpStat = () => (G.day.rp = G.day.rp || { seen: 0, acc: 0, rej: 0, spent: 0 });
let rid = 0, reps = [], rpBack = [], rpClock = 0, repSpawned = 0, rpUsed = [];
let repPlan = 3 + Math.round(Math.random()), nextRepAt = 40, rpCur = null, rpAsked = [], rpQty = 10;

// ---- علبة دواء مرسومة (SVG) لأي دواء ما عندو صورة، بنفس إطار الصور الباقية ----
const esc = t => String(t).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
function boxImg(d) {
  const nm = String(d.name), fs = Math.max(8, Math.min(13, Math.round(120 / (nm.length * 0.62))));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="14" fill="#fff"/>
<ellipse cx="62" cy="106" rx="40" ry="6" fill="#0002"/><rect x="22" y="20" width="76" height="82" rx="8" fill="${d.color || '#6d4bc4'}"/>
<rect x="22" y="20" width="76" height="20" rx="8" fill="#ffffff40"/><path d="M56 25h8v4h4v8h-4v4h-8v-4h-4v-8h4z" fill="#fff"/>
<rect x="29" y="48" width="62" height="34" rx="5" fill="#fff"/>
<text x="60" y="64" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${fs}" fill="#24184a">${esc(nm)}</text>
<text x="60" y="76" text-anchor="middle" font-family="Arial,sans-serif" font-size="8" fill="#6f64a0">${esc(d.strength || '')}</text>
<rect x="29" y="88" width="62" height="7" rx="3.5" fill="#00000026"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// ---- أدوية المنتجات الجديدة اللي اشتريتها قبل كده ----
(G.repDrugs || []).forEach(d => {
  if (!findDrug(d.id)) drugs.push(d);
  const x = findDrug(d.id);
  if (x && G.stock && d.id in G.stock) x.stock = G.stock[d.id];
});
drugs.forEach(d => { if (!d.img) d.img = boxImg(d); });

function rpSpawn() {
  let k = REPT.map((_, i) => i).filter(i => !rpUsed.includes(i));
  if (!k.length) { rpUsed = []; k = REPT.map((_, i) => i); }
  const ti = k[Math.floor(Math.random() * k.length)], t = REPT[ti], d = findDrug(t.id), nw = t.nw || {};
  rpUsed.push(ti); repSpawned++; rpStat().seen++;
  reps.push(Object.assign({}, t, {
    did: t.id, id: ++rid, ti, name: 'أ. ' + t.who, pat: 100, later: 0,
    price: d ? d.price : nw.price, cur: d ? d.cost : 0,
    dn: d ? d.name : nw.name, st: d ? d.strength : nw.strength,
    open: `السلام عليكم يا دكتور، أنا ${t.who} من ${t.co}. عندنا ${d ? d.name : nw.name} ${d ? d.strength : nw.strength}، وجيت أعرض عليك عرض لصيدليتك.`
  }));
}
const rpAv = r => `<span class="ph"><span>${r.face}</span><img src="r${r.ti + 1}.jpg" alt="" onerror="this.remove()"></span>`;

// ---- الوصول والصبر ----
setInterval(() => {
  if (document.getElementById('dlg')) return;
  rpClock++;
  let ch = false;
  if (repSpawned < repPlan && rpClock >= nextRepAt) { rpSpawn(); nextRepAt = rpClock + 50 + Math.floor(Math.random() * 40); ch = true; toast('💼 مندوب جديد وصل'); }
  rpBack = rpBack.filter(b => { if (rpClock >= b.at) { reps.push(b.r); ch = true; toast('💼 ' + b.r.name + ' رجع'); return false; } return true; });
  if (!G.train) for (let i = reps.length - 1; i >= 0; i--) {
    const r = reps[i];
    if (r === rpCur) continue;
    r.pat -= 100 / 150;
    if (r.pat <= 0) { reps.splice(i, 1); toast('💼 ' + r.name + ' مشى'); ch = true; }
  }
  if (!app.querySelector('.h-home') || document.getElementById('inv')) return;
  if (ch) home();
  else reps.forEach(r => { const e = app.querySelector('i[data-r="' + r.id + '"]'); if (e) e.style.width = r.pat + '%'; });
}, 1000);

// ---- عرض المندوبين داخل قائمة الانتظار ----
const _homeR = home;
home = function () {
  _homeR();
  const g = app.querySelector('.h-wgrid');
  if (!g || !reps.length) return;
  g.querySelectorAll(':scope>div:not(.h-wc)').forEach(x => x.remove());
  g.insertAdjacentHTML('beforeend', reps.map(r => `<div class="h-wc h-rep" onclick="repOpen(${r.id})">${rpAv(r)}<div><b>${r.name}</b><small>${r.co}</small>
    <span class="urg ur">💼 مندوب</span>${G.train ? '' : `<div class="h-pb"><i data-r="${r.id}" style="width:${r.pat}%"></i></div>`}</div></div>`).join(''));
  const wt = app.querySelector('.h-wt'); if (wt) wt.insertAdjacentHTML('beforeend', ' • 💼 ' + reps.length);
};
const _ndR = nextDay;
nextDay = function () { _ndR(); reps = []; rpBack = []; rpUsed = []; repSpawned = 0; repPlan = 3 + Math.round(Math.random()); nextRepAt = rpClock + 40; home(); };

// ---- الدردشة مع المندوب ----
function repOpen(id) {
  if (s) return toast('خلّص المريض الحالي أولاً');
  rpCur = reps.find(r => r.id === id); if (!rpCur) return;
  rpAsked = []; rpQty = 10;
  repScreen();
}
function repBack() { rpCur = null; rpAsked = []; home(); }
function repScreen() {
  const r = rpCur, b = (t, c) => `<div class="rb ${c}">${t}</div>`;
  const qs = RQ.map((q, i) => rpAsked.includes(i) ? '' : `<button class="alt" onclick="repAsk(${i})">${q.ask}</button>`).join('');
  show(`<div class="screen rp"><div class="rp-head"><button class="alt" onclick="repBack()">‹</button><b>💼 مقابلة مندوب</b></div>
    <div class="rp-body" id="rpb"><div class="rp-who">${rpAv(r)}<div><b>${r.name}</b><small>${r.co}</small><small>العرض: ${r.dn} ${r.st}</small></div></div>
      ${b(r.open, 'r')}${rpAsked.map(i => b(RQ[i].ask, 'm') + b(RQ[i].rep(r), 'r')).join('')}</div>
    <div class="rp-foot"><div class="rp-q">${qs}</div>
      <div class="rp-dec"><button class="green" onclick="repAccept()">✅ أقبل العرض</button>
        <button class="alt" onclick="repReject()">❌ أرفض</button><button class="alt" onclick="repLater()">⏳ وقت تاني</button></div></div></div>`);
  const el = document.getElementById('rpb'); el.scrollTop = el.scrollHeight;
}
function repAsk(i) { rpAsked.push(i); repScreen(); }
function repLater() {
  const r = rpCur;
  if (r.later >= 1) return toast('قال: ما بقدر أرجع تاني، قرر هسه');
  reps.splice(reps.indexOf(r), 1);
  r.later = 1; r.pat = 100;
  rpBack.push({ r, at: rpClock + 60 });
  rpCur = null; rpAsked = [];
  toast('⏳ ' + r.name + ' بيرجع بعد شوية');
  home();
}

// ---- اختيار الكمية ----
function repAccept() { repQtyScreen(); }
function repStep(n) { rpQty = Math.max(5, Math.min(50, rpQty + n)); repQtyScreen(); }
function repQtyScreen() {
  const r = rpCur, q = rpQty, total = q * r.cost;
  const free = r.bonusAt ? Math.floor(q / r.bonusAt) * r.bonus : 0, all = q + free, left = G.coins - total;
  const row = (k, v) => `<div class="row"><span>${k}</span><b>${v}</b></div>`;
  show(`<div class="screen rp"><div class="rp-head"><button class="alt" onclick="repScreen()">‹</button><b>🛒 اختيار الكمية</b></div>
    <div class="rp-body"><div class="rp-who">${rpAv(r)}<div><b>${r.dn} ${r.st}</b><small>${r.co}</small></div></div>
      <div class="rp-step"><button onclick="repStep(-5)">−</button><b>${q}</b><button onclick="repStep(5)">+</button></div>
      <div class="rp-sum">${row('💵 التكلفة الإجمالية', total + ' ج.س')}${row('🎁 علب مجانية', free)}${row('📦 إجمالي العلب', all)}
        ${row('🏷️ تكلفة العلبة الفعلية', Math.round(total / all) + ' ج.س')}${row('📈 هامشك للعلبة', (r.price - Math.round(total / all)) + ' ج.س')}
        ${row('🪙 رصيدك بعد الشراء', left + ' ج.س')}</div>
      ${left < 0 ? '<div class="rp-warn rp-bad">❌ الرصيد ما بكفي، قلل الكمية.</div>' : ''}
      ${r.exp < 8 && q > 10 ? '<div class="rp-warn">⚠️ الصلاحية قصيرة والكمية كبيرة، ممكن تتلف قبل ما تتباع.</div>' : ''}</div>
    <div class="rp-foot"><button class="green" onclick="repBuy()">✅ تأكيد الشراء</button></div></div>`);
}
function repBuy() {
  const r = rpCur, total = rpQty * r.cost;
  if (G.coins < total) return toast('الرصيد ما بكفي');
  repFinish(true, rpQty);
}
function repReject() { repFinish(false, 0); }

// ---- النتيجة ----
function repFinish(acc, qty) {
  const r = rpCur, keys = [0, 1, 2];
  const asked = keys.filter(k => rpAsked.includes(k)).length, missed = keys.filter(k => !rpAsked.includes(k));
  const dpt = acc ? { good: 40, ok: 30, risky: qty <= 10 ? 25 : 10, bad: 0 }[r.v] : { good: 10, ok: 20, risky: 35, bad: 40 }[r.v];
  const score = dpt + Math.round(30 * asked / 3);
  const free = acc && r.bonusAt ? Math.floor(qty / r.bonusAt) * r.bonus : 0, total = acc ? qty * r.cost : 0;
  if (acc) {
    G.coins -= total;
    let d = findDrug(r.did);
    if (d) { d.stock += qty + free; if (r.v !== 'bad') d.cost = r.cost; }
    else {
      d = { id: r.did, name: r.dn, strength: r.st, use: r.nw.use, price: r.price, cost: r.cost, stock: qty + free, color: r.nw.color, img: '' };
      d.img = boxImg(d);
      drugs.push(d); (G.repDrugs = G.repDrugs || []).push(d);
      if (r.nw.photo) { const im = new Image(); im.onload = () => { d.img = r.nw.photo; save(); }; im.src = r.nw.photo; }
    }
    if (r.v === 'bad') G.rep = Math.max(0, (G.rep == null ? 80 : G.rep) - 10);
  }
  const st = rpStat(); acc ? (st.acc++, st.spent += total) : st.rej++;
  G.xp += score;
  reps.splice(reps.indexOf(r), 1);
  rpCur = null; rpAsked = [];
  save();
  const [icon, title, tone] = acc
    ? { good: ['🤝', 'صفقة موفقة', 'ok'], ok: ['👍', 'صفقة مقبولة', 'ok'], risky: ['⚠️', 'صفقة فيها مخاطرة', 'mid'], bad: ['⛔', 'صفقة خطرة', 'bad'] }[r.v]
    : { good: ['😕', 'فرصة ضائعة', 'mid'], ok: ['🤷', 'رفض مقبول', 'mid'], risky: ['🛡️', 'قرار حكيم', 'ok'], bad: ['🛡️', 'رفض حكيم', 'ok'] }[r.v];
  show(`<div class="screen rs"><div class="rs-body">
    <div class="rs-hero ${tone}"><div class="rs-ic">${icon}</div><h2>${title}</h2>
      <div class="rs-pt">${rpAv(r)}<span>${r.name} • ${r.co}</span></div>
      <div class="rs-chips"><span>⭐ +${score} XP</span>${acc ? `<span>📦 +${qty + free} علبة</span><span>💵 −${total} ج.س</span>` : '<span>🚫 رفضت العرض</span>'}</div></div>
    ${acc && r.v === 'bad' ? '<div class="rs-warn">⚠️ اشتريت دواء غير مسجل: السمعة نزلت 10%.</div>' : ''}
    <div class="rs-why">💡 ${r.why}</div>
    ${missed.length ? `<details class="rs-det"><summary>📋 أسئلة مهمة فاتتك</summary>${missed.map(k => `<p>• ${RQ[k].ask}</p>`).join('')}</details>` : ''}
  </div><div class="rs-foot"><button class="rs-next" onclick="home()">👥 المنتظرون ›</button></div></div>`);
}

// ---- المندوبون في التقرير اليومي ----
const _reportR = report;
report = function () {
  _reportR();
  const st = G.day && G.day.rp;
  if (!st || !st.seen) return;
  const row = (k, v) => `<div class="row"><span>${k}</span><b>${v}</b></div>`;
  const html = `<div class="panel">${row('💼 مندوبون وصلوا', st.seen)}${row('✅ صفقات قبلتها', st.acc)}${row('❌ عروض رفضتها', st.rej)}${row('📦 مشتريات المندوبين', st.spent + ' ج.س')}</div>`;
  const p = app.querySelector('.report .panel:not(.big):not(.cup)');
  if (p) p.insertAdjacentHTML('afterend', html); else (app.querySelector('.report') || app).insertAdjacentHTML('beforeend', html);
};

// ---- المندوبون في جولة التوجيهات (قبل خطوة "جاهز؟") ----
if (typeof TUT !== 'undefined') TUT.splice(TUT.length - 1, 0,
  ['💼', 'مندوبو الشركات', 'خلال اليوم بيجيك 3 أو 4 مندوبين يعرضوا عليك أدوية. بيظهروا في قائمة المنتظرين بكرت أخضر 💼. اضغط عليهم وتكلم معاهم زي المرضى. لو مشغول خليهم يستنوا، أو قول <b>⏳ وقت تاني</b> (مرة واحدة).'],
  ['🤝', 'اقبل ولا ارفض؟', 'اسأل عن <b>السعر والتسجيل الرسمي والصلاحية</b> قبل ما تقرر. الدواء غير المسجل أو قصير الصلاحية <b>فخ</b>! لو قبلت بتختار الكمية، وبتشوف التكلفة والعلب المجانية وهامشك.']);
 
