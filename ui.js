function fit() {
  if (document.activeElement.tagName === 'INPUT') return;
  const W = innerWidth, H = innerHeight, turn = H > W;
  const sw = turn ? H : W, sh = turn ? W : H;
  const k = Math.min(sw / 880, sh / 520);
  app.style.width = sw / k + 'px';
  app.style.height = sh / k + 'px';
  app.style.transform = `translate(-50%,-50%) rotate(${turn ? 90 : 0}deg) scale(${k})`;
}
addEventListener('resize', fit);
new MutationObserver(() => app.scrollTop = 0).observe(app, { childList: true });

const docSVG = `<svg class="doc" viewBox="0 0 120 130">
<path d="M10 130Q12 82 42 76H78Q108 82 110 130Z" fill="#fff" stroke="#cfc6e8"/>
<path d="M45 76L60 108L75 76Z" fill="#bfe3f5"/><path d="M57 82H63L66 106L60 114L54 106Z" fill="#4c2a92"/>
<rect x="51" y="60" width="18" height="20" rx="7" fill="#8d5a3b"/>
<ellipse cx="60" cy="42" rx="25" ry="28" fill="#9c6644"/>
<path d="M34 40Q30 8 62 10Q92 10 86 42Q80 24 64 25Q42 24 34 40Z" fill="#211815"/>
<path d="M38 50Q42 73 60 72Q78 73 82 50Q74 62 60 60Q46 62 38 50Z" fill="#2c1f1a"/>
<path d="M52 61Q60 67 68 61" fill="none" stroke="#fff" stroke-width="2.5"/>
<circle cx="50" cy="42" r="2.5"/><circle cx="70" cy="42" r="2.5"/>
<g fill="none" stroke="#333" stroke-width="1.5"><circle cx="50" cy="42" r="8"/><circle cx="70" cy="42" r="8"/><path d="M58 42H62"/></g>
<path d="M84 98H89V93H95V98H100V104H95V109H89V104H84Z" fill="#7652cf"/></svg>`;

const screenBar = (title, extra = '') => `<div class="bar ltr">${btn('‹', 'home()', 'alt')}
  <h2>${title}</h2><div class="grow"></div>${extra}</div>`;
const lowStock = () => drugs.filter(d => d.stock <= 5);

function settings() {
  if (!confirm('تبدأ اللعبة من جديد؟')) return;
  try { localStorage.removeItem('pl2'); } catch (e) {}
  location.reload();
}

function home() {
  const p = cases[G.idx], wait = cases.slice(G.idx + 1);
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  show(`<div class="screen">
  <div class="bar ltr"><h2>💊 Pharmacy Legends</h2><div class="grow"></div>
    <span class="pill dark">⭐ Lv.${Math.floor(G.xp / 200) + 1}</span><span class="pill">🪙 ${G.coins}</span>
    ${btn('⚙️', 'settings()', 'alt')}${btn('🔔 ' + lowStock().length, 'alerts()', 'alt')}</div>
  <div class="scene ltr"><div class="sign">✚ Amino Cure Pharmacy</div>${docSVG}
    <img class="doc" src="doctor.png" alt="" onload="this.previousElementSibling.style.display='none'" onerror="this.remove()">
    <div class="float clock">🕙 ${time}</div>
    <div class="float queue"><b>👥 المرضى المنتظرون (${wait.length})</b>
      ${wait.map(x => `<div class="row"><span>${x.name}</span><span>${x.title}</span></div>`).join('') || '<div>لا أحد</div>'}</div>
    <div class="float now">${p ? `🟢 المريض الحالي<h3>${p.name} - ${p.age} سنة</h3><p>"${p.opening}"</p>${btn('👤 خدمة المريض', 'start()')}`
      : 'خلصت مرضى اليوم 👏' + btn('نهاية اليوم', 'report()')}</div>
  </div>
  <div class="tiles">
    ${btn(`<i>👥</i>${p ? 'المريض التالي' : 'نهاية اليوم'}`, 'start()', 'soft')}
    ${btn('<i>💊</i>الأدوية والأرفف', 'shelves()', 'orange')}
    ${btn('<i>📦</i>إدارة الصيدلية', 'shelves()', 'green')}
    ${btn('<i>📈</i>التقارير والأداء', 'report()')}
  </div></div>`);
}

function interview() {
  const line = (face, text, me = '') => `<div class="msg ${me}"><p>${text}</p><span class="face">${face}</span></div>`;
  show(`<div class="screen">${screenBar('مقابلة المريض', '<span class="face">👥</span>')}
  <div class="body ltr">
    <div class="panel side"><div class="face">${c.face}</div><h3>${c.name}</h3>العمر: ${c.age} سنة
      <div class="tag">${c.title}</div><hr><b>معلومات المقابلة</b>
      <div>سألت ${s.asked.length} من ${c.questions.length}</div></div>
    <div class="main">
      <div class="panel chat" id="chat">${line(c.face, c.opening)}
        ${s.asked.map(i => line('👨🏾‍⚕️', c.questions[i].ask, 'me') + line(c.face, c.questions[i].reply)).join('')}</div>
      <b>خيارات سريعة (اسحب للمزيد):</b>
      <div class="chips">${c.questions.map((q, i) => s.asked.includes(i) ? '' : btn(q.ask, `ask(${i})`, 'alt')).join('')}</div>
      <div class="actions">${btn('💊 الأدوية والأرفف', 'shelves()', 'orange')}${btn('🏥 تحويل للطبيب', 'refer()')}</div>
    </div></div></div>`);
  const chat = document.getElementById('chat');
  chat.scrollTop = chat.scrollHeight;
}

function alerts() { selected = null; tab = 'alert'; manage(); }

function manage() {
  const on = t => tab === t ? '' : 'alt';
  const tabs = [['sup','الموردون'],['sales','المبيعات'],['buy','المشتريات'],['stock','المخزون']]
    .map(t => btn(t[1], `openTab('${t[0]}')`, on(t[0]))).join('');
  const shelf = ['stock', 'buy', 'alert'].includes(tab);
  if (!selected && shelf) selected = (tab === 'alert' ? lowStock()[0] : drugs[0])?.id;
  const text = tab === 'sup' ? 'قسم الموردين قريباً'
    : G.log.slice(-20).reverse().map(x => `<div class="row"><span>${x.text}</span><b>${x.total} ج.س</b></div>`).join('') || 'لا توجد مبيعات';
  show(`<div class="screen">${screenBar(s ? 'صرف العلاج' : 'إدارة الصيدلية', tabs)}
  <div class="body ltr">
    <div class="menu">${btn('💊 الأدوية', "openTab('stock')", on('stock'))}
      ${btn('📦 الشراء', "openTab('buy')", on('buy'))}
      ${btn(`🔔 تنبيهات (${lowStock().length})`, 'alerts()', on('alert'))}
      ${btn('📈 التقرير', 'report()', 'alt')}
      ${s ? btn('👤 رجوع للمريض', 'interview()', 'green') : ''}</div>
    ${shelf ? `<div class="main"><input placeholder="🔍 ابحث عن دواء..." oninput="showDrugs(this.value)">
      <div class="panel chat"><div id="shelf" class="grid"></div></div></div>
      <div class="panel detail" id="detail"></div>` : `<div class="panel main">${text}</div>`}
  </div></div>`);
  if (shelf) { showDrugs(''); showDetail(); }
}

function showDrugs(text) {
  const list = tab === 'alert' ? lowStock() : drugs;
  document.getElementById('shelf').innerHTML = list
    .filter(d => d.name.toLowerCase().includes(text.trim().toLowerCase()))
    .map(d => `<div class="card item" onclick="pick('${d.id}')">${picture(d)}<b>${d.name}</b><div>${d.strength}</div>
      <div>${d.stock} شريط/علبة</div><div class="${d.stock > 5 ? 'good' : d.stock ? 'warn' : 'bad'}">${d.stock > 5 ? '✅ متوفر' : d.stock ? '⚠️ منخفض' : '⛔ نفد'}</div></div>`)
    .join('') || 'لا توجد نتائج';
}

function showDetail() {
  const box = document.getElementById('detail');
  if (!selected) { box.innerHTML = 'لا توجد تنبيهات 👍'; return; }
  const d = findDrug(selected);
  let h = `${picture(d)}<h3>${d.name} ${d.strength}</h3><div>${d.use}${d.rx ? ' (بوصفة)' : ''}</div>
    <div>${d.price} ج.س - المتوفر: ${d.stock}</div>`;
  if (tab === 'buy' || (tab === 'alert' && !s)) h += btn(`شراء 5 بـ ${d.cost * 5} ج.س`, 'buy()', 'green');
  else if (s && d.stock) h += `<div class="qty">${btn('+', 'changeQty(1)', 'alt')}${btn(qty, '', 'alt')}${btn('−', 'changeQty(-1)', 'alt')}</div>${btn('🛒 إضافة للسلة', 'addCart()')}`;
  if (s) {
    const ids = Object.keys(s.cart);
    h += '<hr><b>السلة</b>' + ids.map(id => `<div class="row"><span>${findDrug(id).name} × ${s.cart[id]}</span><span onclick="removeItem('${id}')">❌</span></div>`).join('') +
      (ids.length ? btn('صرف العلاج', 'dispense()', 'green') : '<div>فارغة</div>');
  }
  box.innerHTML = h;
}

function report() {
  const a = G.day.scores, end = G.idx >= cases.length;
  const rate = a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  const row = (k, v) => `<div class="row"><span>${k}</span><b>${v}</b></div>`;
  show(`<div class="screen">${screenBar(end ? 'نهاية اليوم' : 'تقرير الأداء', `<h2>${rate >= 80 ? 'ممتاز! 🏆' : ''}</h2>`)}
  <div class="body report ltr">
    <div><div class="panel big">⭐ ${G.xp} XP<div class="progress"><div style="width:${G.xp % 200 / 2}%"></div></div></div>
      <div class="panel cup">🏆</div></div>
    <div><div class="panel">${row('👥 مرضى تمت خدمتهم', a.length)}${row('💰 المبيعات', G.day.sales + ' ج.س')}
      ${row('📊 ربح المبيعات', G.day.profit + ' ج.س')}${row('⭐ متوسط الأداء', rate + '%')}</div>
      <div class="card ${rate >= 80 ? 'good' : 'warn'}">${!a.length ? 'ابدأ بخدمة أول مريض' : rate >= 80 ? 'أداء رائع اليوم!' : 'راجع الأسئلة الأساسية والإرشاد.'}</div>
      ${end ? btn('بدء يوم جديد', 'nextDay()', 'green') : ''}${btn('🏠 العودة إلى الصيدلية', 'home()')}</div>
  </div></div>`);
}

fit();
home();
// شكل كل شكوى: التعبير، غطاء الرأس، الأيقونة
const looks = {
  'صداع': { mood: 'pain', head: 'hair', icon: '⚡' },
  'كحة': { mood: 'cough', head: 'hijab', icon: '💨' },
  'انسداد أنف': { mood: 'nose', head: 'turban', icon: '🤧' }
};

function avatar(p) {
  const l = looks[p.title] || { mood: 'calm', head: 'hair', icon: '💬' };
  const line = d => `<path d="${d}" fill="none" stroke="#2b1b16" stroke-width="2" stroke-linecap="round"/>`;
  const dots = '<circle cx="24" cy="29" r="2"/><circle cx="36" cy="29" r="2"/>';
  const face = {
    pain: line('M20 22L27 25M40 22L33 25M21 28L27 30M39 28L33 30M24 41Q30 36 36 41'),
    cough: line('M21 29Q24 32 27 29M33 29Q36 32 39 29') + '<ellipse cx="30" cy="40" rx="4" ry="5" fill="#5a2320"/>',
    nose: dots + line('M20 25H27M33 25H40M25 42H35') + '<circle cx="30" cy="35" r="3.5" fill="#e0564f"/>',
    calm: dots + line('M24 39Q30 44 36 39')
  }[l.mood];
  const skin = '<ellipse cx="30" cy="30" rx="15" ry="18" fill="#9c6644"/>';
  const head = {
    hair: skin + '<path d="M15 26Q13 8 30 10Q47 8 45 26Q39 16 30 18Q21 16 15 26Z" fill="#211815"/>',
    hijab: '<ellipse cx="30" cy="29" rx="22" ry="25" fill="#7c5cc4"/>' + skin,
    turban: skin + '<path d="M13 23Q10 4 30 4Q50 4 47 23Q30 13 13 23Z" fill="#fff" stroke="#bbb"/><path d="M16 34Q19 52 30 50Q41 52 44 34Q38 48 30 46Q22 48 16 34Z" fill="#ddd"/>'
  }[l.head];
  return `<span class="ava"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="#e9e1ff"/>
    <path d="M8 55Q15 43 30 44Q45 43 52 55Q30 66 8 55Z" fill="#3f8f7a"/>${head}${face}</svg><i>${l.icon}</i></span>`;
}

const oldHome = home;
home = function () {
  oldHome();
  const wait = cases.slice(G.idx + 1);
  app.querySelectorAll('.queue .row').forEach((row, i) => {
    row.className = 'qrow';
    row.innerHTML = `${avatar(wait[i])}<div><b>${wait[i].name}</b><small>${wait[i].title}</small></div>`;
  });
  const title = app.querySelector('.now h3');
  if (title) title.insertAdjacentHTML('beforebegin', `<div>${avatar(cases[G.idx])}</div>`);
};

const oldInterview = interview;
interview = function () {
  oldInterview();
  app.querySelectorAll('.side .face, .msg:not(.me) .face')
    .forEach(el => el.innerHTML = avatar(c));
  const chat = document.getElementById('chat');
  chat.scrollTop = chat.scrollHeight;
};

home(); 
