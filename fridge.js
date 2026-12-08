// ===== fridge.js: ثلاجة الأدوية ❄️ + ميزان المريض ⚖️. يُحمّل بعد builder.js (آخر الملفات) =====
(function () {
  const SK = () => window.STR_KEY || 'strength';
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  // ---------- 1) أدوية الثلاجة (بيانات تجريبية: راجعها) ----------
  [
    { id: 'insreg', name: 'Insulin Regular', str: '100 IU/ml', form: 'حقن', use: 'إنسولين قصير المفعول (فيال 10 مل)', price: 6000, cost: 4800, stock: 6, color: '#0ea5e9', rx: true },
    { id: 'insnph', name: 'Insulin NPH', str: '100 IU/ml', form: 'حقن', use: 'إنسولين متوسط المفعول (فيال 10 مل)', price: 6000, cost: 4800, stock: 6, color: '#6366f1', rx: true },
    { id: 'lata', name: 'Latanoprost', str: '0.005%', form: 'نقط', use: 'قطرة عين لضغط العين (قبل الفتح بالثلاجة)', price: 7000, cost: 5600, stock: 4, color: '#14b8a6', rx: true },
    { id: 'cmeye', name: 'Chloramphenicol', str: '0.5%', form: 'نقط', use: 'قطرة عين مضاد حيوي (بالثلاجة)', price: 1500, cost: 1000, stock: 8, color: '#f43f5e', rx: true }
  ].forEach(n => {
    n[SK()] = n.str; n.cat = 'fridge'; n.fridge = true;
    if (findDrug(n.id)) return;
    if (G.stock && n.id in G.stock) n.stock = G.stock[n.id];
    if (typeof boxImg === 'function') n.img = boxImg(n);
    drugs.push(n);
  });
  // إزالة الرفوف الوهمية وغير الصالحة
for (let i = SHELVES.length - 1; i >= 0; i--) {
  const x = SHELVES[i];

  if (!x || !x.id || !x.name) {
    SHELVES.splice(i, 1);
  }
}

// إضافة رف الثلاجة بالنظام الجديد إذا لم يكن موجوداً
if (!SHELVES.some(x => x.id === 'fridge')) {
  SHELVES.push({
    id: 'fridge',
    icon: '❄️',
    name: 'الثلاجة (2–8°م)',
    ids: []
  });
}

// حفظ التعديلات
localStorage.setItem('pl_shelves', JSON.stringify(SHELVES));

  // ---------- 2) الثلاجة ----------
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.fr-box{order:2;flex:none;background:linear-gradient(#eef4fb,#dbe6f2);border-radius:16px;padding:8px;margin-bottom:8px;box-shadow:0 2px 10px #4c2a9222}' +
    '.fr-box svg{width:100%;height:auto;display:block;max-height:50vh}' +
    '.fr-info{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;font-size:11px}.fr-info span{background:#fff;border-radius:10px;padding:3px 9px;color:#25507a;font-weight:bold;box-shadow:0 1px 4px #0001}' +
    '.fr-tip{margin-top:6px;font-size:11.5px;line-height:1.6;color:#3b4a5c}' +
    'html.wide #inv>.fr-box{flex:0 0 100%;width:100%}' +
    '@keyframes frb{50%{opacity:.35}}#frLed{animation:frb 1.6s infinite}' +
    'html .h-nav button{font-size:10px}'+
    '#scl{position:fixed;inset:0;z-index:150;overflow:auto;direction:rtl;background:linear-gradient(#e9efff,#cbd8f2);-webkit-overflow-scrolling:touch}' +
    '.scl-in{max-width:520px;margin:0 auto;padding:10px 12px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px}' +
    '.scl-top{display:flex;align-items:center;gap:8px}.scl-top b{flex:1;font-size:16px;color:#24184a}.scl-top button{width:auto;padding:5px 14px}' +
    '.scl-who{background:#fff;border-radius:14px;padding:8px 12px;display:flex;align-items:center;gap:10px;box-shadow:0 2px 8px #4c2a9218}' +
    '.scl-who .ph{width:46px;height:46px;border-radius:12px}.scl-who small{display:block;color:#6f64a0}' +
    '#scl svg{width:100%;max-width:340px;height:auto;display:block;margin:0 auto}' +
    '.scl-dose{background:#fff;border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.7;box-shadow:0 2px 8px #4c2a9218}' +
    '.scl-dose h4{color:#4c2a92;margin-bottom:4px}.scl-dose .r{border-top:1px solid #eee8fb;padding:6px 0}.scl-dose .no{color:#b3261e}.scl-dose small{color:#6f64a0}' +
    '</style>');

// ===== تحسين الميزان للشاشات الكبيرة والصغيرة =====
document.head.insertAdjacentHTML('beforeend', `<style>
#scl {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  min-height: 100dvh;
  overflow: auto;
  box-sizing: border-box;
  padding: 12px;
}

#scl .scl-in {
  width: 100%;
  max-width: 1100px;
  min-height: 100dvh;
  margin: auto;
  padding: clamp(10px, 2.5vw, 28px);
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: center;
  gap: clamp(10px, 2vw, 20px);
}

#scl .scl-top,
#scl .scl-who {
  width: 100%;
  grid-column: 1 / -1;
  box-sizing: border-box;
}

#scl svg {
  width: min(100%, 340px);
  height: auto;
  margin: auto;
  display: block;
}

#scl .scl-dose {
  width: 100%;
  max-width: none;
  box-sizing: border-box;
  font-size: clamp(12px, 1.5vw, 16px);
}

@media (min-width: 760px) and (min-height: 500px) {
  #scl .scl-in {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    grid-template-rows: auto auto 1fr;
  }

  #scl .scl-in > svg {
    grid-column: 1;
    grid-row: 3;
    width: min(100%, 460px);
    align-self: center;
  }

  #scl .scl-in > .scl-dose {
    grid-column: 2;
    grid-row: 3;
    align-self: center;
  }
}

@media (max-width: 380px) {
  #scl {
    padding: 5px;
  }

  #scl .scl-in {
    padding: 7px;
    gap: 8px;
  }

  #scl svg {
    width: min(85%, 260px);
  }
}
</style>`);

  const FR = d => d.cat === 'fridge' || d.fridge;
  const fr = { t: 4.2 };
  const src = d => d.photo || (window.drugArt ? window.drugArt(d) : d.img || '');

  function fridgeSVG() {
    const list = drugs.filter(FR), ys = [118, 182, 246], per = 4, W = 48, GAP = 72;
    let items = '';
    list.slice(0, ys.length * per).forEach((d, i) => {
      const row = Math.floor(i / per), k = i % per, x = 52 + k * GAP, y = ys[row] - 52, out = !d.stock;
      items += '<g opacity="' + (out ? 0.3 : 1) + '"><ellipse cx="' + (x + W / 2) + '" cy="' + (ys[row] - 1) + '" rx="' + (W / 2 + 2) + '" ry="3.5" fill="#0003"/>' +
        '<image href="' + E(src(d)) + '" x="' + x + '" y="' + y + '" width="' + W + '" height="' + W + '" preserveAspectRatio="xMidYMid meet"/>' +
        '<text x="' + (x + W / 2) + '" y="' + (ys[row] + 11) + '" font-size="6.5" text-anchor="middle" fill="#40566d">' + E(d.name.slice(0, 14)) + '</text></g>';
    });
    const shelves = ys.map(y => '<rect x="34" y="' + y + '" width="292" height="5" fill="#cfe9f7" opacity=".75"/><rect x="34" y="' + y + '" width="292" height="1.5" fill="#fff"/><rect x="34" y="' + (y + 5) + '" width="292" height="4" fill="#9db9cc" opacity=".25"/>').join('');
    let frost = ''; for (let i = 0; i < 9; i++) frost += '<path d="M' + (44 + i * 33) + ' 62l10 -8M' + (50 + i * 33) + ' 100l8 -6" stroke="#fff" stroke-width="1.2" opacity=".35" fill="none"/>';
    return '<svg style="direction:ltr" viewBox="0 0 360 306" role="img" aria-label="ثلاجة الأدوية"><defs>' +
      '<linearGradient id="frSt" x1="0" x2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#c3cbd6"/><stop offset="1" stop-color="#e2e7ee"/></linearGradient>' +
      '<linearGradient id="frCv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fdff"/><stop offset="1" stop-color="#d3e8f4"/></linearGradient>' +
      '<linearGradient id="frLt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c2"/><stop offset="1" stop-color="#fff7c200"/></linearGradient></defs>' +
      '<ellipse cx="180" cy="299" rx="150" ry="6" fill="#0003"/>' +
      '<rect x="20" y="4" width="320" height="288" rx="18" fill="url(#frSt)" stroke="#9aa6b5" stroke-width="1.5"/>' +
      '<rect x="34" y="20" width="292" height="244" rx="8" fill="url(#frCv)" stroke="#a9bccb"/>' +
      '<rect x="34" y="20" width="292" height="40" rx="8" fill="url(#frLt)"/>' + frost + shelves + items +
      '<rect x="226" y="26" width="92" height="30" rx="6" fill="#0f172a" stroke="#475569"/>' +
      '<circle id="frLed" cx="237" cy="37" r="3.2" fill="#4ade80"/><text id="frT" x="312" y="42" text-anchor="end" font-family="Courier New,monospace" font-weight="700" font-size="17" fill="#4ade80">' + fr.t.toFixed(1) + '°C</text>' +
      '<text x="272" y="52" text-anchor="middle" font-size="6.5" fill="#94a3b8">2 – 8 °C • PHARMA COLD</text>' +
      '<rect x="40" y="266" width="280" height="18" rx="4" fill="#8f9bab"/><path d="M52 270h256M52 275h256M52 280h256" stroke="#6b7787" stroke-width="1.4"/>' +
      '<text x="180" y="17" text-anchor="middle" font-size="8" letter-spacing="2" fill="#5b6778">AMINO CURE • MEDICAL REFRIGERATOR</text>' +
      '<rect x="24" y="30" width="5" height="230" rx="2.5" fill="#dfe5ec"/><rect x="331" y="30" width="5" height="230" rx="2.5" fill="#dfe5ec"/></svg>';
  }
  function fridgeBox() {
    const box = document.getElementById('inv'); if (!box) return;
    const old = box.querySelector('.fr-box'); if (old) old.remove();
    if (window.shCat !== 'fridge') return;
    const bar = box.querySelector('.sh-bar'); if (!bar) return;
    const n = drugs.filter(FR).length;
    bar.insertAdjacentHTML('afterend', '<div class="fr-box" onclick="frCheck()">' + fridgeSVG() +
      '<div class="fr-info"><span>🌡️ المسموح 2–8°م</span><span>🚫 لا تُجمَّد</span><span>📦 ' + n + ' صنف</span></div>' +
      '<div class="fr-tip">❄️ تُحفظ بعيداً عن الفريزر والجدار الخلفي، ولا تُترك خارج الثلاجة. إنسولين: غير المفتوح بالثلاجة. (اضغط على الثلاجة لقراءة الحرارة)</div></div>');
  }
  window.frCheck = () => toast('🌡️ حرارة الثلاجة ' + fr.t.toFixed(1) + '°م — ضمن المسموح ✅');
  window.openFridge = () => {
  window.shCat = 'fridge';
  inv('stock');
};
  setInterval(() => {
    fr.t = Math.max(3.2, Math.min(5.8, fr.t + (Math.random() - 0.5) * 0.5));
    const t = document.getElementById('frT'); if (t) t.textContent = fr.t.toFixed(1) + '°C';
  }, 2500);

  const _inv = inv;
  inv = function (t) { _inv(t); fridgeBox(); };

  // زر الثلاجة في الشاشة الرئيسية
  

  // ---------- 3) الميزان ----------
  // وزن تقديري لحالات الأطفال (العنوان : [كجم، وصف، عمر بالشهور])
  const WT = {
    'حمى طفل': [14, 'ياسر (3 سنوات)', 36], 'إسهال': [18, 'أحمد (5 سنوات)', 60], 'قمل عند طفلة': [26, 'الطفلة (8 سنوات)', 96],
    'التهاب حفاضات': [8.2, 'الرضيع (8 شهور)', 8], 'زكام رضيع': [6.4, 'الرضيع (4 شهور)', 4], 'حكّة شرجية عند طفل': [20, 'الطفل (6 سنوات)', 72]
  };
  function weightOf(p) {
    if (p.weight) return { kg: p.weight, who: p.name + ' (' + p.age + ' سنة)', mo: p.age * 12 };
    const w = WT[p.title]; if (w) return { kg: w[0], who: w[1], mo: w[2] };
    if (p.age <= 12) return { kg: 2 * p.age + 8, who: p.name + ' (' + p.age + ' سنة)', mo: p.age * 12 };
    let h = 0; for (const ch of p.name) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return { kg: Math.round((58 + h % 30 + (/🤰/.test(p.face) ? 10 : 0) + (h % 10) / 10) * 10) / 10, who: p.name + ' (' + p.age + ' سنة)', mo: p.age * 12 };
  }
  const conc = d => { const m = /(\d+(?:\.\d+)?)\s*mg\s*\/\s*(\d+(?:\.\d+)?)\s*ml/i.exec(d[SK()] || ''); return m ? m[1] / m[2] : 0; };
  const f1 = x => (Math.round(x * 10) / 10).toString();

  function doseHTML(w) {
    if (w.kg > 40) return '<div class="scl-dose"><h4>💊 الجرعة</h4>الكبار جرعتهم ثابتة وليست بالوزن (مثال: باراسيتامول 500–1000 مجم كل 4–6 ساعات، وأقصى 4 جرام في اليوم).<br><small>تقدير تعليمي: راجعه قبل الاعتماد.</small></div>';
    const rows = [['parasyr', 'باراسيتامول', 10, 15, 'كل 4–6 ساعات', 'أقصى 4–5 جرعات في اليوم'], ['ibusyr', 'إيبوبروفين', 5, 10, 'كل 6–8 ساعات', 'من عمر 6 شهور فقط']];
    const out = rows.map(r => {
      const d = findDrug(r[0]); if (!d) return '';
      const c = conc(d); if (!c) return '';
      if (r[0] === 'ibusyr' && w.mo < 6) return '<div class="r no">❌ <b>' + r[1] + '</b>: لا يُعطى تحت عمر 6 شهور.</div>';
      const lo = r[2] * w.kg, hi = r[3] * w.kg;
      return '<div class="r">💧 <b>' + r[1] + '</b> (' + E(d.name) + ' ' + E(d[SK()]) + ')<br>' + r[2] + '–' + r[3] + ' مجم/كجم = <b>' + f1(lo) + '–' + f1(hi) + ' مجم</b> = <b>' + f1(lo / c) + '–' + f1(hi / c) + ' مل</b> ' + r[4] + '<br><small>' + r[5] + '</small></div>';
    }).join('');
    return '<div class="scl-dose"><h4>🧮 حاسبة الجرعة بالوزن (' + f1(w.kg) + ' كجم)</h4>' + (out || 'لا توجد شرابات متوفرة للحساب.') + '<small>تقدير تعليمي: راجع الجرعات قبل الاعتماد.</small></div>';
  }

  function scaleSVG() {
    return '<svg style="direction:ltr" viewBox="0 0 320 250" role="img" aria-label="ميزان"><defs>' +
      '<linearGradient id="scB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4558"/><stop offset="1" stop-color="#0f1624"/></linearGradient>' +
      '<linearGradient id="scG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f8fc"/><stop offset="1" stop-color="#b9c8d9"/></linearGradient>' +
      '<linearGradient id="scL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4cdae"/><stop offset="1" stop-color="#8fae8a"/></linearGradient></defs>' +
      '<ellipse cx="160" cy="236" rx="132" ry="9" fill="#0003"/>' +
      '<rect x="26" y="14" width="268" height="214" rx="30" fill="url(#scB)"/>' +
      '<rect x="36" y="24" width="248" height="194" rx="24" fill="url(#scG)"/>' +
      '<path d="M48 40Q120 28 200 36L132 214H60Q40 214 40 196Z" fill="#fff" opacity=".35"/>' +
      [[54, 44], [266, 44], [54, 202], [266, 202]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#8b99ab" stroke="#5d6a7c"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#cbd5e1"/>').join('') +
      '<rect x="96" y="40" width="128" height="58" rx="9" fill="#0b1220" stroke="#475569" stroke-width="1.5"/><rect x="102" y="46" width="116" height="46" rx="6" fill="url(#scL)"/>' +
      '<text id="sclV" x="196" y="82" text-anchor="end" font-family="Courier New,monospace" font-weight="700" font-size="34" fill="#14301c">0.0</text><text x="200" y="82" font-size="12" font-weight="700" fill="#14301c">kg</text>' +
      '<text x="160" y="114" text-anchor="middle" font-size="9" letter-spacing="3" fill="#6a7a8f">AMINO CURE</text>' +
      '<g fill="#a9b9cb"><ellipse cx="126" cy="170" rx="19" ry="30"/><ellipse cx="194" cy="170" rx="19" ry="30"/><ellipse cx="126" cy="132" rx="14" ry="10"/><ellipse cx="194" cy="132" rx="14" ry="10"/></g></svg>';
  }
  function anim(kg) {
    const el = document.getElementById('sclV'); if (!el) return;
    const t0 = performance.now(), over = kg * 1.05;
    (function step(t) {
      const e = document.getElementById('sclV'); if (!e) return;
      const p = Math.min(1, (t - t0) / 1400);
      const v = p < 0.65 ? over * (1 - Math.pow(1 - p / 0.65, 3)) : over + (kg - over) * ((p - 0.65) / 0.35);
      e.textContent = (p >= 1 ? kg : v).toFixed(1);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  window.openScale = () => {
    if (!s || !c) return;
    const w = weightOf(c); s.weighed = 1;
    const old = document.getElementById('scl'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'scl';
    d.innerHTML = '<div class="scl-in"><div class="scl-top"><b>⚖️ ميزان الصيدلية</b><button class="alt" onclick="document.getElementById(\'scl\').remove()">✕ إغلاق</button></div>' +
      '<div class="scl-who">' + (typeof avatar === 'function' ? avatar(c) : '<span style="font-size:28px">' + c.face + '</span>') + '<div><b>' + E(w.who) + '</b><small>الوزن مهم لحساب جرعة الأطفال</small></div></div>' +
      scaleSVG() + doseHTML(w) + '</div>';
    document.body.appendChild(d);
    anim(w.kg);
  };

  // زر "وزّن المريض" في شاشة المقابلة
  const _iv = interview;
interview = function () {
  _iv();

  const side = app.querySelector('.body .side');

  if (side && !side.querySelector('.scl-b')) {
    side.insertAdjacentHTML(
      'beforeend',
      '<button class="alt scl-b" onclick="openScale()">⚖️<span>وزّن المريض</span></button>'
    );
  }
}})();
