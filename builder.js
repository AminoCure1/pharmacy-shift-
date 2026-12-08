// ===== builder.js: إضافة أدوية ومناديب من داخل اللعبة (⚙️ الإعدادات). يُحمّل بعد pics.js =====
(function () {
  const LD = 'pl_drugs', LR = 'pl_reps';
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const SK = () => window.STR_KEY || 'strength';
  const load = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('الذاكرة ممتلئة: جرّب صورة أصغر'); return false; } };
  let dl = load(LD), rl = load(LR);
  const FORMS = ['أقراص', 'كبسولات', 'شراب', 'معلق', 'نقط', 'حقن', 'كريم', 'مرهم', 'بخاخ', 'تحاميل', 'أكياس', 'غسول'];
  const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#be185d', '#64748b'];
  const PGS = [['', 'غير محدد'], ['s', '🤰 آمن'], ['c', '🤰 بحذر'], ['a', '🤰 تجنّب']];
  const RFACES = ['🧑🏾‍💼', '👩🏽‍💼', '👨🏿‍💼', '🧔🏾‍♂️', '👩🏾‍💼', '🧑🏽‍💼'];
  const closeDlg = () => { const x = document.getElementById('dlg'); if (x) x.remove(); };

  function readImg(file, max, cb) {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.82));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  const chip = (arr, cur, fn) => '<div class="cb-chips" style="max-height:none">' + arr.map(x => {
    const v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x;
    return '<button class="' + (cur === v ? 'on' : '') + '" onclick="' + fn + '(\'' + v + '\')">' + E(t) + '</button>';
  }).join('') + '</div>';
  const seg2 = (a, b, on, fn) => '<div class="cb-seg"><button class="' + (on ? 'on' : '') + '" onclick="' + fn + '(true)">' + a + '</button><button class="' + (on ? '' : 'on') + '" onclick="' + fn + '(false)">' + b + '</button></div>';
  const bar = (t, back) => '<div class="cb-top"><button class="alt" onclick="' + (back || 'home()') + '">‹</button><b>' + t + '</b></div>';
  const num = (id, label, v, fn) => '<div><label>' + label + '</label><input type="number" inputmode="numeric" value="' + E(v) + '" oninput="' + fn + '(\'' + id + '\',this.value)"></div>';

  // ================= الأدوية =================
  function toDrug(r) {
    const d = {
      id: r.id, name: r.name, use: r.use + (r.dose ? ' • الجرعة: ' + r.dose : ''), form: r.form,
      price: r.price, cost: r.cost, stock: r.stock, color: r.color,
      cat: r.fridge ? 'fridge' : r.cat, fridge: !!r.fridge, rx: r.rx ? true : undefined,
      co: r.co || undefined, pg: r.pg || undefined, kid: r.kid || undefined, dose: r.dose, barcode: r.barcode || '', photo: r.photo || '', custom: 1
    };
    d[SK()] = r.str;
    d.img = d.photo || (typeof boxImg === 'function' ? boxImg(d) : '');
    return d;
  }
  dl.forEach(r => {
    if (findDrug(r.id)) return;
    const d = toDrug(r);
    if (G.stock && r.id in G.stock) d.stock = G.stock[r.id];
    drugs.push(d);
  });

  const DB = window.DB = { d: null };
  const blankD = () => ({ name: '', str: '', barcode: '', form: 'أقراص', use: '', dose: '', co: '', cat: 'pain', fridge: false, rx: false, pg: '', kid: '', price: '', cost: '', stock: 10, color: COLORS[0], photo: '' });
  const prevSrc = d => d.photo || (window.drugArt ? window.drugArt(Object.assign({ name: d.name || 'اسم الدواء', form: d.form, color: d.color }, { [SK()]: d.str })) : '');

  function dform() {
    const d = DB.d, old = document.querySelector('.cb-body'), st = old ? old.scrollTop : 0;
    const shelves = SHELVES
  .filter(x => x.id !== 'fridge')
  .map(x => [x.id, x.icon + ' ' + x.name]);
    show('<div class="screen cb">' + bar(d.eid ? '✏️ تعديل دواء' : '💊 إضافة دواء') + '<div class="cb-body">' +
      '<div class="cb-sec"><h4>📦 العلبة</h4><div style="display:flex;gap:10px;align-items:center"><img id="dbp" alt="" style="width:92px;height:92px;object-fit:contain;border-radius:12px;border:1.5px solid #e0d8f5;background:#f6f3fd" src="' + prevSrc(d) + '">' +
      '<div style="flex:1"><input type="file" accept="image/*" onchange="DB.img(this)"><p class="cb-h">صورة العلبة (اختيارية). بدونها تُرسم علبة تلقائياً حسب الشكل واللون.</p>' +
      (d.photo ? '<button class="alt" style="margin-top:4px;min-height:30px;padding:3px" onclick="DB.set(\'photo\',\'\',1)">🗑 حذف الصورة</button>' : '') + '</div></div>' +
      '<label>اللون (للعلبة المرسومة)</label><div style="display:flex;gap:8px;flex-wrap:wrap">' + COLORS.map(c => '<button onclick="DB.set(\'color\',\'' + c + '\',1)" style="width:34px;min-height:34px;height:34px;padding:0;border-radius:50%;background:' + c + ';border:3px solid ' + (d.color === c ? '#24184a' : '#fff') + ';box-shadow:0 1px 4px #0003"></button>').join('') + '</div></div>' +
      '<div class="cb-sec"><h4>💊 البيانات الصيدلانية</h4>' +
      '<label>الاسم (تجاري أو علمي)</label><input dir="ltr" style="text-align:right" value="' + E(d.name) + '" oninput="DB.set(\'name\',this.value)" placeholder="مثال: Cefixime">' +
      '<label>التركيز / الجرعة الصيدلانية</label><input dir="ltr" style="text-align:right" value="' + E(d.str) + '" oninput="DB.set(\'str\',this.value)" placeholder="مثال: 400 mg أو 125 mg/5 ml">' +
'<label>الباركود (اختياري)</label><div style="display:flex;gap:7px;align-items:center">' +
'<input id="dbBarcode" dir="ltr" style="text-align:left;flex:1;min-width:0" value="' + E(d.barcode || '') + '" oninput="DB.set(\'barcode\',this.value)" placeholder="امسح أو أدخل الرقم">' +
'<button type="button" class="alt" style="width:auto;min-width:48px;padding:8px" onclick="DB.scan()">📷</button></div>' +
'<p class="cb-h">امسح الباركود بالكاميرا أو أدخل رقمه يدوياً.</p>' +
      '<label>الشكل الصيدلاني</label>' + chip(FORMS, d.form, 'DB.form') +
      '<label>دواعي الاستعمال</label><input value="' + E(d.use) + '" oninput="DB.set(\'use\',this.value)" placeholder="مثال: مضاد حيوي">' +
      '<label>الجرعة المعتادة (اختياري)</label><input value="' + E(d.dose) + '" oninput="DB.set(\'dose\',this.value)" placeholder="مثال: قرص كل 12 ساعة">' +
      '<label>الشركة المصنّعة (اختياري)</label><input value="' + E(d.co) + '" oninput="DB.set(\'co\',this.value)"></div>' +
      '<div class="cb-sec"><h4>🗄️ المكان والتصنيف</h4><label>الرف</label>' +
chip(shelves, d.cat, 'DB.cat').replace(
  'class="cb-chips"',
  'class="cb-chips cb-shelf-grid"'
) +
      '<label>طريقة الصرف</label>' + seg2('📄 بوصفة طبية', '💊 بدون وصفة', d.rx, 'DB.rx') +
      '<label>التخزين</label>' + seg2('❄️ ثلاجة (2–8°م)', '🌡️ درجة حرارة الغرفة', d.fridge, 'DB.fr') + '</div>' +
      '<div class="cb-sec"><h4>🤰👶 الحمل والأطفال (اختياري)</h4>' + chip(PGS, d.pg, 'DB.pg') +
      '<label>الأطفال</label><input value="' + E(d.kid) + '" oninput="DB.set(\'kid\',this.value)" placeholder="مثال: +6 شهور، أو: ليس للأطفال"></div>' +
      '<div class="cb-sec"><h4>🪙 السعر والمخزون</h4><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' +
      num('price', 'سعر البيع', d.price, 'DB.set') + num('cost', 'سعر الشراء', d.cost, 'DB.set') + num('stock', 'المخزون', d.stock, 'DB.set') + '</div></div>' +
      '</div><div class="rs-foot"><button class="rs-next" onclick="DB.save()">💾 حفظ الدواء</button></div></div>');
    const nb = document.querySelector('.cb-body'); if (nb) nb.scrollTop = st;
  }
  DB.set = (k, v, redraw) => { DB.d[k] = v; if (redraw) dform(); else { const p = document.getElementById('dbp'); if (p && (k === 'name' || k === 'str')) p.src = prevSrc(DB.d); } };
  DB.form = v => { DB.d.form = v; dform(); };
  DB.cat = v => { DB.d.cat = v; dform(); };
  DB.pg = v => { DB.d.pg = v; dform(); };
  DB.rx = v => { DB.d.rx = v; dform(); };
  DB.fr = v => { DB.d.fridge = v; dform(); };
  DB.img = inp => { const f = inp.files[0]; if (f) readImg(f, 420, u => { DB.d.photo = u; dform(); }); };
  // ===== قارئ الباركود بالكاميرا =====
let barcodeStream = null;
let barcodeFrame = null;
let barcodeBusy = false;

DB.stopScan = () => {
  if (barcodeFrame) cancelAnimationFrame(barcodeFrame);
  barcodeFrame = null;
  if (barcodeStream) {
    barcodeStream.getTracks().forEach(t => t.stop());
    barcodeStream = null;
  }
  const box = document.getElementById('barcodeScanner');
  if (box) box.remove();
  barcodeBusy = false;
};

DB.scan = async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return toast('الكاميرا تحتاج اتصال HTTPS أو localhost');
  }

  if (!('BarcodeDetector' in window)) {
    return toast('المتصفح لا يدعم قراءة الباركود. أدخل الرقم يدوياً.');
  }

  DB.stopScan();

  let detector;
  try {
    detector = new BarcodeDetector({
      formats: [
        'ean_13', 'ean_8', 'upc_a', 'upc_e',
        'code_128', 'code_39', 'itf', 'codabar'
      ]
    });
  } catch (e) {
    return toast('نوع قارئ الباركود غير مدعوم في هذا المتصفح');
  }

  const box = document.createElement('div');
  box.id = 'barcodeScanner';
  box.style.cssText =
    'position:fixed;inset:0;z-index:99999;background:#160d2b' +
    ';display:flex;flex-direction:column;align-items:center' +
    ';justify-content:center;padding:18px;color:white;gap:12px';

  box.innerHTML =
    '<h3 style="margin:0">📷 امسح باركود الدواء</h3>' +
    '<p style="font-size:13px;text-align:center">وجّه الكاميرا نحو خطوط الباركود</p>' +
    '<video id="barcodeVideo" autoplay muted playsinline ' +
    'style="width:100%;max-width:440px;max-height:55vh;' +
    'object-fit:contain;border:2px solid #b99cff;border-radius:14px"></video>' +
    '<p id="barcodeStatus" style="font-size:13px">جارٍ تشغيل الكاميرا...</p>' +
    '<button type="button" id="barcodeClose" ' +
    'style="padding:12px 24px;border:0;border-radius:12px;' +
    'background:#6d45bd;color:white;font-weight:bold">إغلاق الكاميرا</button>';

  document.body.appendChild(box);
  document.getElementById('barcodeClose').onclick = DB.stopScan;

  const video = document.getElementById('barcodeVideo');
  const status = document.getElementById('barcodeStatus');

  try {
    barcodeStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' } }
    });

    if (!document.getElementById('barcodeScanner')) {
      barcodeStream.getTracks().forEach(t => t.stop());
      barcodeStream = null;
      return;
    }

    video.srcObject = barcodeStream;
    await video.play();

    const scanFrame = async () => {
      if (!document.getElementById('barcodeScanner') ||
          !barcodeStream || barcodeBusy) return;

      if (video.readyState >= 2) {
        try {
          const codes = await detector.detect(video);
          if (codes.length && codes[0].rawValue) {
            const value = codes[0].rawValue;
            DB.d.barcode = value;
            DB.stopScan();
            dform();
            toast('تمت قراءة الباركود: ' + value);
            return;
          }
        } catch (e) {
          status.textContent = 'وجّه الكاميرا نحو الباركود بوضوح';
        }
      }

      barcodeFrame = requestAnimationFrame(scanFrame);
    };

    scanFrame();
  } catch (e) {
    DB.stopScan();
    toast('تعذّر تشغيل الكاميرا. تأكد من السماح باستخدامها.');
  }
};
  DB.new = () => { closeDlg(); DB.d = blankD(); dform(); };
  DB.edit = id => { const r = dl.find(x => x.id === id); if (!r) return; closeDlg(); DB.d = Object.assign({ barcode: '' }, r, { eid: id }); dform(); };
  DB.save = () => {
    const d = DB.d, miss = [];
    if (!d.name.trim()) miss.push('الاسم');
    if (!d.str.trim()) miss.push('التركيز');
    if (!(+d.price > 0)) miss.push('سعر البيع');
    if (d.cost === '' || +d.cost < 0) miss.push('سعر الشراء');
    if (miss.length) return toast('ناقص: ' + miss.join('، '));
    const r = {
      id: d.eid || 'c' + Date.now().toString(36), name: d.name.trim(), str: d.str.trim(), barcode: (d.barcode || '').trim(), form: d.form, use: d.use.trim() || 'دواء مضاف', dose: d.dose.trim(),
      co: d.co.trim(), cat: d.cat, fridge: !!d.fridge, rx: !!d.rx, pg: d.pg, kid: d.kid.trim(), price: Math.round(+d.price), cost: Math.round(+d.cost),
      stock: Math.max(0, Math.round(+d.stock || 0)), color: d.color, photo: d.photo
    };
    const i = dl.findIndex(x => x.id === r.id);
    const prev = dl.slice(); i >= 0 ? dl[i] = r : dl.push(r);
    if (!store(LD, dl)) { dl = prev; return; }
    const nd = toDrug(r), ex = findDrug(r.id);
    if (ex) Object.assign(ex, nd); else drugs.push(nd);
    save();
    show('<div class="screen rs"><div class="rs-body"><div class="rs-hero ok"><div class="rs-ic">✅</div><h2>اتحفظ الدواء</h2>' +
      '<div class="rs-pt">' + E(r.name) + ' ' + E(r.str) + '</div><div class="rs-chips"><span>' + (r.fridge ? '❄️ الثلاجة' : 'في رف الأدوية') + '</span><span>' + r.stock + ' علبة</span></div></div>' +
      '<button onclick="' + (r.fridge ? 'openFridge()' : 'shelves()') + '">💊 شوفه في الأرفف</button><button class="alt" onclick="DB.new()">➕ دواء تاني</button><button class="alt" onclick="DB.list()">📋 أدويتي المضافة</button></div>' +
      '<div class="rs-foot"><button class="rs-next" onclick="home()">🏠 رجوع للصيدلية</button></div></div>');
  };

  DB.list = () => {
    closeDlg();
    show('<div class="screen cb">' + bar('📋 أدويتي المضافة (' + dl.length + ')') + '<div class="cb-body">' +
      (dl.length ? dl.map(r => { const d = findDrug(r.id) || r; return '<div class="cb-sec" style="display:flex;align-items:center;gap:8px"><img alt="" src="' + E(r.photo || (window.drugArt ? window.drugArt(Object.assign({ name: r.name, form: r.form, color: r.color }, { [SK()]: r.str })) : '')) + '" style="width:46px;height:46px;object-fit:contain;border-radius:10px;background:#f6f3fd">' +
        '<div style="flex:1;min-width:0"><b>' + E(r.name) + ' ' + E(r.str) + '</b><small style="display:block;color:#6f64a0">' + E(r.form) + (r.fridge ? ' • ❄️' : '') + (r.rx ? ' • 📄' : '') + ' • ' + d.stock + ' علبة</small></div>' +
        '<button class="alt" style="width:auto;padding:6px 10px;font-size:12px" onclick="DB.edit(\'' + r.id + '\')">✏️</button>' +
        '<button style="width:auto;padding:6px 10px;font-size:12px;background:#fee2e2;color:#be123c" onclick="DB.del(\'' + r.id + '\')">🗑</button></div>'; }).join('')
        : '<div class="cb-sec">لسه ما أضفت أدوية.</div>') +
      '<button onclick="DB.new()">➕ إضافة دواء</button></div></div>');
  };
  DB.del = id => ask2('🗑', 'حذف الدواء', 'بيتمسح من الأرفف نهائياً.', () => {
    dl = dl.filter(r => r.id !== id); store(LD, dl);
    const i = drugs.findIndex(d => d.id === id); if (i >= 0) drugs.splice(i, 1);
    if (s && s.cart) delete s.cart[id];
    if (G.stock) delete G.stock[id];
    save(); DB.list();
  }, 'نعم، احذف');

  // ================= المناديب =================
  
  // ================= المناديب =================
  const verdict = r => {
    const d = findDrug(r.id);
    if (!r.reg) return 'bad';
    if (r.exp < 8) return 'risky';
    if (d && r.cost < d.cost * 0.95 && r.exp >= 12) return 'good';
    if (d && r.cost > d.cost * 1.1) return 'risky';
    return 'ok';
  };

  const autoWhy = r => {
    const d = findDrug(r.id);
    if (!r.reg) return 'الدواء غير مسجل رسمياً: خطر على المرضى ومخالف للقانون، وسعره الرخيص هو الطعم.';
    if (r.exp < 8) return 'الصلاحية ' + r.exp + ' شهور فقط: الكمية الكبيرة ممكن تتلف قبل ما تتباع.';
    const v = verdict(r);
    if (v === 'good') return 'السعر أقل من تكلفتك الحالية (' + d.cost + ' ج.س) والدواء مسجل وصلاحيته طويلة' + (r.bonusAt ? ' وعليه عرض كمية' : '') + ': صفقة جيدة.';
    if (v === 'risky') return 'السعر أعلى من تكلفتك الحالية (' + (d ? d.cost : '؟') + ' ج.س) بدون ميزة واضحة: الأحسن ترفض أو تفاوض.';
    return 'سعر عرض المندوب والدواء مسجل: صفقة عادية، مقبولة أو مرفوضة.';
  };

  const toRep = r => ({
    who: r.who,
    co: r.co,
    face: r.face,
    id: r.id,
    cost: r.cost,
    bonusAt: r.bonusAt,
    bonus: r.bonus,
    exp: r.exp,
    reg: r.reg,
    v: verdict(r),
    why: r.why || autoWhy(r),
    custom: r.cid,
    photo: r.photo || '',
    dn: r.drugName || (findDrug(r.id) || {}).name || '',
    st: '',
    price: r.cost,
    nw: {
      name: r.drugName || (findDrug(r.id) || {}).name || '',
      strength: '',
      use: 'دواء معروض من مندوب',
      price: r.cost,
      color: '#6d4bc4'
    }
  });

  rl.forEach(r => REPT.push(toRep(r)));

  const RB = window.RB = { d: null };

  const blankR = () => ({
    who: '',
    co: '',
    face: RFACES[0],
    photo: '',
    drugName: '',
    cost: '',
    bonusAt: 0,
    bonus: 0,
    exp: 18,
    reg: true,
    why: ''
  });

  function rform() {
    const d = RB.d;
    const old = document.querySelector('.cb-body');
    const st = old ? old.scrollTop : 0;

    show(
      '<div class="screen cb">' +
      bar('💼 إضافة مندوب') +

      '<div class="cb-body">' +

      '<div class="cb-sec"><h4>👤 المندوب</h4>' +
      '<label>الاسم</label>' +
      '<input value="' + E(d.who) + '" oninput="RB.set(\'who\',this.value)">' +

      '<label>الشركة</label>' +
      '<input value="' + E(d.co) + '" oninput="RB.set(\'co\',this.value)" placeholder="مثال: شركة النيل للأدوية">' +

      '<label>الشكل</label>' +
      '<div class="cb-faces">' +
      RFACES.map(f =>
        '<button class="' + (f === d.face ? 'on' : '') +
        '" onclick="RB.set(\'face\',\'' + f + '\',1)">' + f + '</button>'
      ).join('') +
      '</div>' +

      '<label>صورة (اختيارية)</label>' +
      '<input type="file" accept="image/*" onchange="RB.img(this)">' +
      (d.photo
        ? '<img class="cb-prev" style="max-height:120px;width:auto" src="' + d.photo + '" alt="">'
        : '') +
      '</div>' +

      '<div class="cb-sec"><h4>💊 الدواء المعروض</h4>' +
      '<label>اكتب اسم الدواء</label>' +
      '<input value="' + E(d.drugName) +
      '" oninput="RB.set(\'drugName\',this.value)" placeholder="مثال: Panadol Extra">' +
      '<p class="cb-h">.</p>' +
      '</div>' +

      '<div class="cb-sec"><h4>🤝 تفاصيل العرض</h4>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      num('cost', 'سعر الجملة للعلبة', d.cost, 'RB.set') +
      num('exp', 'الصلاحية (شهور)', d.exp, 'RB.set') +
      num('bonusAt', 'عرض: كل كم علبة', d.bonusAt, 'RB.set') +
      num('bonus', 'تُعطى مجاناً', d.bonus, 'RB.set') +
      '</div>' +

      '<label>التسجيل الرسمي</label>' +
      seg2('✅ مسجل', '⛔ غير مسجل', d.reg, 'RB.reg') +

      '<label>تعليق يظهر للاعب بعد القرار (اختياري، وإلا يُكتب تلقائياً)</label>' +
      '<textarea oninput="RB.set(\'why\',this.value)">' + E(d.why) + '</textarea>' +
      '</div>' +

      '</div>' +

      '<div class="rs-foot">' +
      '<button class="rs-next" onclick="RB.save()">💾 حفظ المندوب</button>' +
      '</div></div>'
    );

    const nb = document.querySelector('.cb-body');
    if (nb) nb.scrollTop = st;
  }

  RB.set = (k, v, redraw) => {
    RB.d[k] = v;
    if (redraw) rform();
  };

  RB.reg = v => {
    RB.d.reg = v;
    rform();
  };

  RB.img = inp => {
    const f = inp.files[0];
    if (f) readImg(f, 300, u => {
      RB.d.photo = u;
      rform();
    });
  };

  RB.new = () => {
    closeDlg();
    RB.d = blankR();
    rform();
  };

  RB.save = () => {
    const d = RB.d;
    const miss = [];

    if (!d.who.trim()) miss.push('الاسم');
    if (!d.co.trim()) miss.push('الشركة');
    if (!d.drugName.trim()) miss.push('اسم الدواء');
    if (!(+d.cost > 0)) miss.push('سعر الجملة');

    if (miss.length) {
      return toast('ناقص: ' + miss.join('، '));
    }

    const r = {
      cid: Date.now(),
      who: d.who.trim(),
      co: d.co.trim(),
      face: d.face,
      photo: d.photo,
      id: 'repdrug_' + Date.now().toString(36),
      drugName: d.drugName.trim(),
      cost: Math.round(+d.cost),
      bonusAt: Math.max(0, Math.round(+d.bonusAt || 0)),
      bonus: Math.max(0, Math.round(+d.bonus || 0)),
      exp: Math.max(1, Math.round(+d.exp || 12)),
      reg: !!d.reg,
      why: d.why.trim()
    };

    rl.push(r);

    if (!store(LR, rl)) {
      rl.pop();
      return;
    }

    const t = toRep(r);
    REPT.push(t);

    const tag = {
      good: ['🟢', 'صفقة جيدة'],
      ok: ['🟡', 'صفقة عادية'],
      risky: ['🟠', 'فيها مخاطرة'],
      bad: ['🔴', 'صفقة خطرة']
    }[t.v];

    show(
      '<div class="screen rs"><div class="rs-body">' +
      '<div class="rs-hero ok">' +
      '<div class="rs-ic">✅</div><h2>اتحفظ المندوب</h2>' +
      '<div class="rs-pt">' + r.face + ' ' + E(r.who) + ' • ' + E(r.co) + '</div>' +
      '<div class="rs-chips"><span>' + tag[0] +
      ' تقييم اللعبة: ' + tag[1] + '</span></div></div>' +
      '<div class="rs-why">💊 الدواء المعروض: ' + E(r.drugName) + '</div>' +
      '<button onclick="RB.now(' + r.cid + ')">👥 أدخله لقائمة المنتظرين الآن</button>' +
      '<button class="alt" onclick="RB.new()">➕ مندوب تاني</button>' +
      '<button class="alt" onclick="RB.list()">📋 مناديبي</button>' +
      '</div>' +
      '<div class="rs-foot"><button class="rs-next" onclick="home()">🏠 رجوع للصيدلية</button></div></div>'
    );
  };

  RB.now = cid => {
    const ti = REPT.findIndex(t => t.custom === cid);
    if (ti < 0) return;

    const t = REPT[ti];
    const drugId = t.id;
    const d = findDrug(drugId);

    rpStat().seen++;

    reps.push(Object.assign({}, t, {
      did: drugId,
      id: ++rid,
      ti,
      name: 'أ. ' + t.who,
      pat: 100,
      later: 0,
      price: t.cost,
      cur: d ? d.cost : 0,
      dn: t.dn,
      st: '',
      nw: t.nw || {
        name: t.dn,
        strength: '',
        use: 'دواء معروض من مندوب',
        price: t.cost,
        color: '#6d4bc4'
      },
      open: 'السلام عليكم يا دكتور، أنا ' + t.who +
        ' من ' + t.co + '. عندنا ' + t.dn +
        '، وجيت أعرض عليك عرض لصيدليتك.'
    }));

    toast('💼 دخل المندوب لقائمة المنتظرين');
    home();
  };

  RB.list = () => {
    closeDlg();

    show(
      '<div class="screen cb">' +
      bar('💼 مناديبي (' + rl.length + ')') +
      '<div class="cb-body">' +

      (rl.length
        ? rl.map(r =>
          '<div class="cb-sec" style="display:flex;align-items:center;gap:8px">' +
          '<span style="font-size:28px">' + r.face + '</span>' +
          '<div style="flex:1;min-width:0">' +
          '<b>' + E(r.who) + '</b>' +
          '<small style="display:block;color:#6f64a0">' +
          E(r.co) + ' • 💊 ' + E(r.drugName || (findDrug(r.id) || {}).name || '؟') +
          '</small></div>' +
          '<button class="alt" style="width:auto;padding:6px 10px;font-size:12px" onclick="RB.now(' + r.cid + ')">👥 جرّبه</button>' +
          '<button style="width:auto;padding:6px 10px;font-size:12px;background:#fee2e2;color:#be123c" onclick="RB.del(' + r.cid + ')">🗑</button>' +
          '</div>'
        ).join('')
        : '<div class="cb-sec">لسه ما أضفت مناديب.</div>'
      ) +

      '<button onclick="RB.new()">➕ إضافة مندوب</button>' +
      '</div></div>'
    );
  };

  RB.del = cid => ask2(
    '🗑',
    'حذف المندوب',
    'بيتمسح من لعبتك نهائياً.',
    () => {
      rl = rl.filter(r => r.cid !== cid);
      store(LR, rl);
      const i = REPT.findIndex(t => t.custom === cid);
      if (i >= 0) REPT.splice(i, 1);
      rpUsed = [];
      RB.list();
    },
    'نعم، احذف'
  );

  // ---- صور الأدوية والمناديب المرفوعة ----
  const paint = () => {
    document.querySelectorAll('.pxt img[data-id]').forEach(i => { const d = findDrug(i.dataset.id); if (d && d.photo && i.getAttribute('src') !== d.photo) i.src = d.photo; });
    const ph = (el, r) => { if (!r || !r.photo || el.dataset.pp) return; el.dataset.pp = 1; el.style.background = 'url(' + r.photo + ') center/cover'; const f = el.querySelector(':scope>span'); if (f) f.style.visibility = 'hidden'; };
    document.querySelectorAll('.h-rep').forEach(el => { const m = /repOpen\((\d+)\)/.exec(el.getAttribute('onclick') || ''), p = el.querySelector('.ph'); if (m && p) ph(p, reps.find(x => x.id === +m[1])); });
    document.querySelectorAll('.rp-who .ph').forEach(p => ph(p, rpCur));
  };
  new MutationObserver(() => requestAnimationFrame(paint)).observe(document.body, { childList: true, subtree: true });

  // ---- ⚙️ الإعدادات: أزرار الإضافة ----
  
const _set = settings;
settings = () => {
  _set();

  const m = document.querySelector('#dlg .cb-menu');
  if (!m) return;

  m.insertAdjacentHTML('afterbegin',
    '<button onclick="DB.new()">💊 إضافة دواء جديد</button>' +
    '<button onclick="RB.new()">💼 إضافة مندوب جديد</button>' +
    '<button class="alt" onclick="DB.list()">📋 أدويتي (' + dl.length + ')</button>' +
    '<button class="alt" onclick="RB.list()">📋 مناديبي (' + rl.length + ')</button>'
  );

  const buttons = [...m.querySelectorAll('button')];
  const drug = buttons.find(b => b.getAttribute('onclick')?.includes('DB.new'));
  const rep = buttons.find(b => b.getAttribute('onclick')?.includes('RB.new'));
  const customCase = buttons.find(b => b.getAttribute('onclick')?.includes('CB.new'));

  if (drug) m.insertBefore(drug, m.firstChild);
  if (rep) m.insertBefore(rep, drug ? drug.nextSibling : m.firstChild);
  if (customCase) m.insertBefore(customCase, rep ? rep.nextSibling : m.firstChild);
};
})();
