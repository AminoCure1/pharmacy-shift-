
// ===== casebuilder.js: إضافة حالات (OTC وروشتات) =====
(function () {
  const LS = 'pl_custom';
  const FACES = ['👨🏾', '👩🏾', '🧕🏾', '👴🏾', '👵🏾', '🧑🏾', '👦🏾', '👧🏾', '👶🏾', '🤰🏾'];
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const SK = d => d.strength || d.str || '';

  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(LS)) || [];
  } catch (e) {}

  const blobs = {};

  const persist = () => {
    try {
      localStorage.setItem(LS, JSON.stringify(list));
      return true;
    } catch (e) {
      toast('الذاكرة ممتلئة: جرّب صورة أصغر');
      return false;
    }
  };

  // صورة الروشتة تتحفظ مضغوطة
  function imgUrl(r) {
    if (!r.rxImg) return '';
    if (blobs[r.cid]) return blobs[r.cid];

    try {
      const p = r.rxImg.split(',');
      const mime = /:(.*?);/.exec(p[0])[1];
      const bin = atob(p[1]);
      const u = new Uint8Array(bin.length);

      for (let i = 0; i < bin.length; i++) {
        u[i] = bin.charCodeAt(i);
      }

      return (blobs[r.cid] = URL.createObjectURL(
        new Blob([u], { type: mime })
      ));
    } catch (e) {
      return r.rxImg;
    }
  }

  function readImg(file, cb) {
    const fr = new FileReader();

    fr.onload = () => {
      const im = new Image();

      im.onload = () => {
        const k = Math.min(1, 1100 / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');

        cv.width = Math.round(im.width * k);
        cv.height = Math.round(im.height * k);

        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.8));
      };

      im.src = fr.result;
    };

    fr.readAsDataURL(file);
  }

  // ---- تحويل الحالة المحفوظة لحالة تفهمها اللعبة ----
  function toCase(r) {
    const danger = {};

    (r.danger || []).forEach(id => {
      danger[id] = r.dmsg || 'غير مناسب لهذه الحالة.';
    });

    const c = {
      name: r.name,
      age: r.age,
      weight: Number(r.weight) > 0 ? Number(r.weight) : 0,
      face: r.face,
      title: r.title,
      urg: r.urg,
      opening: r.opening,

      questions: r.qs.map(q => ({
        ask: q.ask,
        reply: q.reply,
        key: !!q.key
      })),

      correct: r.refer
        ? 'refer'
        : (r.correct.length === 1 ? r.correct[0] : r.correct.slice()),

      danger,

      counsel: r.cn.map(x => ({
        q: x.q,
        options: [x.ok, x.w1, x.w2].filter(Boolean),
        answer: 0
      })),

      explain: r.explain || '',
      source: 'حالة مضافة',
      custom: r.cid
    };

    if (r.type === 'rx') {
      c.rx = {
        img: imgUrl(r),
        fix: r.rxFix || [],
        why: {},
        doctor: r.doctor || ''
      };

      (Array.isArray(c.correct) ? c.correct : [c.correct]).forEach(id => {
        if (id !== 'refer') c.rx.why[id] = 'مكتوب في الروشتة.';
      });
    }

    return c;
  }

  const addPool = r => {
    const c = toCase(r);
    bag.push(pool.push(c) - 1);
    return c;
  };

  list.forEach(addPool);
  bag.sort(() => Math.random() - 0.5);

  // ---- التنسيق ----
  document.head.insertAdjacentHTML('beforeend', '<style>' +

    '.cb{direction:rtl;background:#f1edfc}' +
    '.cb-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;box-shadow:0 2px 8px #4c2a9218}' +
    '.cb-top button{width:auto;padding:4px 12px}' +

    '.cb-body{flex:1;overflow:auto;padding:10px 12px;width:100%;max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:10px}' +

    '.cb-sec{background:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 2px 8px #4c2a9214}' +
    '.cb-sec h4{color:#4c2a92;font-size:14px;margin-bottom:6px}' +
    '.cb-sec label{display:block;font-size:12px;color:#6f64a0;margin:8px 0 2px}' +
    '.cb-sec summary{font-weight:bold;color:#b45309;font-size:13px;cursor:pointer}' +

    '.cb textarea{width:100%;padding:8px;border:1px solid #c9b8f2;border-radius:12px;direction:rtl;font:inherit;min-height:60px;resize:vertical}' +

    '.cb-row2{display:grid;grid-template-columns:2fr 1fr;gap:8px}' +

    '.cb-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;background:#e3dcf8;border-radius:12px;padding:3px}' +
    '.cb-seg button{background:transparent;color:#5b34ad;box-shadow:none;font-size:12px;padding:6px 2px;min-height:34px;line-height:1.2}' +
    '.cb-seg button.on{background:linear-gradient(135deg,#7650cf,#4c2a92);color:#fff}' +

    '.cb-faces{display:flex;flex-wrap:wrap;gap:6px}' +
    '.cb-faces button{width:42px;min-height:42px;height:42px;padding:0;font-size:22px;background:#fff;border:2px solid #e3dbfa;border-radius:12px}' +
    '.cb-faces button.on{border-color:#7650cf;background:#ede7ff}' +

    '.cb-q{border:1px dashed #d9cff7;border-radius:12px;padding:8px;margin-bottom:8px}' +
    '.cb-act{display:flex;gap:6px;margin-top:6px}' +
    '.cb-act button{width:auto;flex:1;font-size:12px;min-height:32px;padding:4px}' +

    '.cb-chips{display:flex;flex-wrap:wrap;gap:5px;max-height:160px;overflow:auto;padding:6px 0}' +
    '.cb-chips button{width:auto;min-height:30px;padding:4px 10px;font-size:12px;font-weight:normal;background:#fff;color:#4c2a92;border:1.5px solid #d9cff7;border-radius:14px}' +
    '.cb-chips button.on{background:#7650cf;color:#fff;border-color:#7650cf}' +
    '.cb-chips.dn button.on{background:#e11d48;border-color:#e11d48}' +

    '.cb-prev{width:100%;max-height:220px;object-fit:contain;border-radius:10px;border:1px solid #e0d8f5;margin-top:6px}' +
    '.cb-h{font-size:12px;color:#6f64a0;margin-top:6px}' +

    '.cb-menu{display:flex;flex-direction:column;gap:8px;width:100%;min-width:0}' +

    '#dlg .dl-card{width:min(92vw,420px);max-width:420px;max-height:88dvh;overflow-y:auto;box-sizing:border-box;padding:clamp(14px,3vw,22px)}' +
    '#dlg .cb-menu button{width:100%;min-height:clamp(42px,7vh,54px);padding:10px 12px;font-size:clamp(13px,3.5vw,16px);white-space:normal;line-height:1.4;box-sizing:border-box}' +

    '@media(max-width:360px){#dlg .dl-card{width:94vw;padding:12px}#dlg .cb-menu{gap:6px}}' +
    '@media(min-width:700px){#dlg .dl-card{width:min(80vw,440px)}}' +

    // تصميم اختيار الرفوف
    '.cb-shelf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}' +
    '.cb-shelf-card{width:100%;min-height:76px;padding:12px 8px;border:1.5px solid #ded4f7;border-radius:16px;background:#fff;color:#4c2a92;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:14px;white-space:normal;line-height:1.4}' +
    '.cb-shelf-card:active{background:#eee7ff;border-color:#7650cf}' +
    '.cb-shelf-icon{font-size:25px}' +
    '.cb-shelf-count{font-size:11px;color:#8175a8}' +

    // شاشة الأدوية داخل الرف
    '.cb-medicine-list{display:flex;flex-direction:column;gap:8px;max-height:none;overflow:visible;padding:8px 0}' +
    '.cb-med{width:100%!important;min-height:48px!important;text-align:right!important;padding:10px 14px!important;border-radius:12px!important;font-size:14px!important}' +
    '.cb-med.on{background:#7650cf!important;color:#fff!important;border-color:#7650cf!important}' +
    '.cb-shelf-actions{display:flex;flex-direction:column;gap:8px;margin-top:12px}' +
    '.cb-shelf-actions button{width:100%}' +
    '.cb-pick-count{background:#eee8fc;border-radius:12px;padding:10px;text-align:center;color:#4c2a92;font-size:13px;margin-top:8px}' +

    '</style>');

  // ---- المسودة والشاشة ----
  const blank = () => ({
    type: 'otc',
    name: '',
    age: '',
    face: FACES[0],
    title: '',
    urg: 1,
    opening: '',
weight: '',
    qs: [
      { ask: '', reply: '', key: true },
      { ask: '', reply: '', key: false }
    ],

    refer: false,
    correct: [],
    danger: [],
    dmsg: '',

    cn: [
      { q: '', ok: '', w1: '', w2: '' },
      { q: '', ok: '', w1: '', w2: '' }
    ],

    explain: '',
    rxImg: '',
    rxFix: '',
    doctor: ''
  });

  const CB = window.CB = { d: null };

  // ---- قراءة الرفوف بشكل متوافق مع النظام الجديد ----
  function getShelves() {
    if (typeof SHELVES === 'undefined' || !Array.isArray(SHELVES)) {
      return [];
    }

    return SHELVES.map(s => {
      // دعم الشكل القديم إذا وُجد
      if (Array.isArray(s)) {
        return {
          id: s[0],
          icon: s[1] || '📦',
          name: s[2] || s[1] || 'رف',
          ids: s[3] || []
        };
      }

      return s;
    }).filter(s => s && s.id);
  }

  function shelfName(s) {
    return s.name || s.label || s.id || 'رف غير مسمى';
  }

  function shelfIcon(s) {
    return s.icon || '📦';
  }

  function shelfOfDrug(d) {
    if (d.fridge || d.cat === 'fridge') {
      return 'fridge';
    }

    const shelves = getShelves();

    if (d.cat && shelves.some(s => s.id === d.cat)) {
      return d.cat;
    }

    const old = shelves.find(s =>
      Array.isArray(s.ids) && s.ids.includes(d.id)
    );

    return old ? old.id : 'other';
  }

  // ---- زر اختيار الأدوية داخل الحالة ----
  function chips(k) {
    const count = CB.d[k].length;

    const title = k === 'danger'
      ? 'اختيار الأدوية الخطرة'
      : 'اختيار الدواء الصحيح';

    return '<div class="cb-shelf-entry">' +
      '<button type="button" class="rs-next" onclick="CB.openShelves(\'' + k + '\')">' +
      '🗄️ فتح رفوف الأدوية' +
      '</button>' +
      '<div class="cb-pick-count" id="cbMainPickCount">' +
      'تم اختيار ' + count + ' دواء' +
      '</div>' +
      '<p class="cb-h">' + title + '</p>' +
      '</div>';
  }

  function screen() {
    const d = CB.d;
    const old = document.querySelector('.cb-body');
    const st = old ? old.scrollTop : 0;

    const qs = d.qs.map((q, i) =>
      '<div class="cb-q">' +
      '<label>السؤال ' + (i + 1) + '</label>' +
      '<input value="' + E(q.ask) + '" oninput="CB.q(' + i + ',\'ask\',this.value)" placeholder="مثال: الوجع بدا متين؟">' +
      '<label>رد المريض</label>' +
      '<input value="' + E(q.reply) + '" oninput="CB.q(' + i + ',\'reply\',this.value)">' +
      '<div class="cb-act">' +
      '<button class="' + (q.key ? '' : 'alt') + '" onclick="CB.key(' + i + ')">' +
      (q.key ? '⭐ سؤال مهم' : '☆ سؤال عادي') +
      '</button>' +
      '<button class="alt" onclick="CB.delQ(' + i + ')">🗑 حذف</button>' +
      '</div></div>'
    ).join('');

    const cn = d.cn.map((x, i) =>
      '<div class="cb-q">' +
      '<label>سؤال الإرشاد ' + (i + 1) + (i ? ' (اختياري)' : ' (مطلوب)') + '</label>' +
      '<input value="' + E(x.q) + '" oninput="CB.c(' + i + ',\'q\',this.value)" placeholder="مثال: الجرعة؟">' +
      '<label>✅ الإجابة الصحيحة</label>' +
      '<input value="' + E(x.ok) + '" oninput="CB.c(' + i + ',\'ok\',this.value)">' +
      '<label>❌ إجابة خاطئة 1</label>' +
      '<input value="' + E(x.w1) + '" oninput="CB.c(' + i + ',\'w1\',this.value)">' +
      '<label>❌ إجابة خاطئة 2 (اختياري)</label>' +
      '<input value="' + E(x.w2) + '" oninput="CB.c(' + i + ',\'w2\',this.value)">' +
      '</div>'
    ).join('');

    const rx = d.type === 'rx'
      ? '<div class="cb-sec"><h4>📄 الروشتة</h4>' +
        '<input type="file" accept="image/*" onchange="CB.img(this)">' +
        (d.rxImg
          ? '<img class="cb-prev" src="' + d.rxImg + '" alt="">'
          : '<p class="cb-h">ارفع صورة الروشتة (من الاستوديو أو الكاميرا).</p>') +
        '<label>الروشتة بعد القراءة (سطر لكل دواء، اختياري)</label>' +
        '<textarea oninput="CB.set(\'rxFix\',this.value)">' + E(d.rxFix) + '</textarea>' +
        '</div>'
      : '';

    const ans = d.refer
      ? (d.type === 'rx'
          ? '<label>سبب سؤال الدكتور (مثلاً: جرعة غير معقولة)</label>' +
            '<input value="' + E(d.doctor) + '" oninput="CB.set(\'doctor\',this.value)">'
          : '<p class="cb-h">اللاعب لازم يحوّل المريض للطبيب، وما محتاج تختار دواء.</p>')
      : '<label>اختر الدواء أو الأدوية الصحيحة' +
        (d.type === 'rx' ? ' (كل أصناف الروشتة)' : '') +
        '</label>' + chips('correct');

    show(
      '<div class="screen cb">' +
      '<div class="cb-top"><button class="alt" onclick="home()">‹</button><b>➕ إضافة حالة</b></div>' +

      '<div class="cb-body">' +

      '<div class="cb-sec">' +
      '<div class="cb-seg">' +
      '<button class="' + (d.type === 'otc' ? 'on' : '') + '" onclick="CB.type(\'otc\')">💊 بدون وصفة (OTC)</button>' +
      '<button class="' + (d.type === 'rx' ? 'on' : '') + '" onclick="CB.type(\'rx\')">📄 روشتة</button>' +
      '</div></div>' +

      '<div class="cb-sec"><h4>👤 المريض</h4>' +
      '<div class="cb-row2">' +
      '<div><label>الاسم</label><input value="' + E(d.name) + '" oninput="CB.set(\'name\',this.value)"></div>' +
      '<div><label>العمر</label><input type="number" inputmode="numeric" value="' + E(d.age) + '" oninput="CB.set(\'age\',this.value)"></div>' +
      '</div>' +
      '<div><label>⚖️ وزن المريض (كجم)</label>' +
'<input type="number" inputmode="decimal" min="0.1" max="300" step="0.1" value="' + E(d.weight || '') + '" oninput="CB.set(\'weight\',this.value)" placeholder="مثال: 18.1"></div>' +

      '<label>الشكل</label>' +
      '<div class="cb-faces">' +
      FACES.map(f =>
        '<button class="' + (f === d.face ? 'on' : '') + '" onclick="CB.face(\'' + f + '\')">' + f + '</button>'
      ).join('') +
      '</div>' +

      '<label>الشكوى (عنوان قصير)</label>' +
      '<input value="' + E(d.title) + '" oninput="CB.set(\'title\',this.value)" placeholder="مثال: كحة جافة">' +

      '<label>كلام المريض لما يدخل</label>' +
      '<textarea oninput="CB.set(\'opening\',this.value)">' + E(d.opening) + '</textarea>' +

      '<label>الاستعجال</label>' +
      '<div class="cb-seg">' +
      [1, 2, 3].map(n =>
        '<button class="' + (d.urg === n ? 'on' : '') + '" onclick="CB.urg(' + n + ')">' +
        ['', '🟢 عادي', '🟠 متوسط', '🔴 عاجل'][n] +
        '</button>'
      ).join('') +
      '</div></div>' +

      rx +

      '<div class="cb-sec"><h4>💬 أسئلة المقابلة</h4>' +
      qs +
      '<button class="alt" onclick="CB.addQ()">＋ إضافة سؤال</button>' +
      '</div>' +

      '<div class="cb-sec"><h4>✅ القرار الصحيح</h4>' +
      '<div class="cb-seg">' +
      '<button class="' + (!d.refer ? 'on' : '') + '" onclick="CB.refer(false)">💊 صرف دواء</button>' +
      '<button class="' + (d.refer ? 'on' : '') + '" onclick="CB.refer(true)">🏥 تحويل للطبيب</button>' +
      '</div>' +
      ans +
      '</div>' +

      (d.refer ? '' :
        '<div class="cb-sec">' +
        '<details ' + (d.dopen ? 'open' : '') + ' ontoggle="CB.d.dopen=this.open">' +
        '<summary>⚠️ أدوية خطرة لهذه الحالة (اختياري)</summary>' +
        chips('danger') +
        '<label>سبب الخطر (يظهر للاعب)</label>' +
        '<input value="' + E(d.dmsg) + '" oninput="CB.set(\'dmsg\',this.value)" placeholder="مثال: يرفع الضغط">' +
        '</details></div>'
      ) +

      '<div class="cb-sec"><h4>🧑‍⚕️ أسئلة الإرشاد</h4>' +
      cn +
      '</div>' +

      '<div class="cb-sec"><h4>💡 التفسير (يظهر في النتيجة)</h4>' +
      '<textarea oninput="CB.set(\'explain\',this.value)">' + E(d.explain) + '</textarea>' +
      '</div>' +

      '</div>' +

      '<div class="rs-foot"><button class="rs-next" onclick="CB.save()">💾 حفظ الحالة</button></div>' +
      '</div>'
    );

    const nb = document.querySelector('.cb-body');
    if (nb) nb.scrollTop = st;
  }

  // ---- التحكم في الحالة ----
  const closeDlg = () => {
    const x = document.getElementById('dlg');
    if (x) x.remove();
  };

  CB.screen = screen;

  CB.set = (k, v) => {
    CB.d[k] = v;
  };

  CB.q = (i, k, v) => {
    CB.d.qs[i][k] = v;
  };

  CB.c = (i, k, v) => {
    CB.d.cn[i][k] = v;
  };

  CB.key = i => {
    CB.d.qs[i].key = !CB.d.qs[i].key;
    screen();
  };

  CB.addQ = () => {
    CB.d.qs.push({ ask: '', reply: '', key: false });
    screen();
  };

  CB.delQ = i => {
    if (CB.d.qs.length > 1) CB.d.qs.splice(i, 1);
    screen();
  };

  CB.type = t => {
    CB.d.type = t;
    screen();
  };

  CB.urg = n => {
    CB.d.urg = n;
    screen();
  };

  CB.face = f => {
    CB.d.face = f;
    screen();
  };

  CB.refer = v => {
    CB.d.refer = v;
    screen();
  };

  // =====================================================
  // اختيار الأدوية: رفوف أولاً، ثم الأدوية داخل الرف فقط
  // =====================================================

  CB.openShelves = k => {
    CB.activeKey = k;
    CB.showShelves(k);
  };

  // شاشة الأقسام فقط
  CB.showShelves = k => {
    const title = k === 'danger'
      ? '⚠️ اختر رف الأدوية الخطرة'
      : '💊 اختر رف الدواء الصحيح';

    const shelves = getShelves();

    show(
      '<div class="screen cb">' +

      '<div class="cb-top">' +
      '<button class="alt" onclick="CB.screen()">‹</button>' +
      '<b>' + title + '</b>' +
      '</div>' +

      '<div class="cb-body">' +

      '<div class="cb-sec">' +
      '<p class="cb-h">اختر القسم الذي يوجد فيه الدواء. الأدوية لن تظهر إلا بعد فتح الرف.</p>' +

      '<div class="cb-shelf-grid">' +

      (shelves.length
        ? shelves.map(s => {
            const count = drugs.filter(d => shelfOfDrug(d) === s.id).length;

            return (
              '<button type="button" class="cb-shelf-card" onclick="CB.openShelf(\'' +
              E(k) + '\',\'' + E(s.id) + '\')">' +

              '<span class="cb-shelf-icon">' + E(shelfIcon(s)) + '</span>' +
              '<b>' + E(shelfName(s)) + '</b>' +
              '<span class="cb-shelf-count">' + count + ' دواء</span>' +

              '</button>'
            );
          }).join('')
        : '<p class="cb-h">لا توجد رفوف مضافة حالياً.</p>'
      ) +

      '</div></div>' +

      '<button class="alt" onclick="CB.screen()">رجوع للحالة</button>' +

      '</div></div>'
    );
  };

  // فتح رف محدد
  CB.openShelf = (k, shelfId) => {
    CB.activeKey = k;
    CB.activeShelf = shelfId;
    CB.showShelf(k, shelfId);
  };

  // شاشة الأدوية الموجودة داخل الرف المحدد فقط
  CB.showShelf = (k, shelfId) => {
    const shelf = getShelves().find(s => s.id === shelfId);

    const items = drugs.filter(d => shelfOfDrug(d) === shelfId);

    const title = shelf
      ? shelfIcon(shelf) + ' ' + shelfName(shelf)
      : 'الأدوية';

    show(
      '<div class="screen cb">' +

      '<div class="cb-top">' +
      '<button class="alt" onclick="CB.showShelves(\'' + E(k) + '\')">‹</button>' +
      '<b>' + E(title) + '</b>' +
      '</div>' +

      '<div class="cb-body">' +

      '<div class="cb-sec">' +

      '<p class="cb-h">الأدوية الموجودة في هذا الرف فقط. اضغط على الدواء لاختياره أو إلغاء اختياره.</p>' +

      '<input placeholder="🔍 ابحث داخل هذا الرف..." oninput="CB.filterShelf(this)">' +

      '<div class="cb-medicine-list">' +

      (items.length
        ? items.map(d => {
            const selected = CB.d[k].includes(d.id);

            return (
              '<button type="button" class="cb-med ' +
              (selected ? 'on' : '') +
              '" data-t="' +
              E((d.name + ' ' + SK(d)).toLowerCase()) +
              '" onclick="CB.pick(\'' +
              E(k) + '\',\'' + E(d.id) + '\',this)">' +

              (selected ? '✓ ' : '＋ ') +
              E(d.name + ' ' + SK(d)) +

              '</button>'
            );
          }).join('')
        : '<p class="cb-h">لا توجد أدوية في هذا الرف حالياً.</p>'
      ) +

      '</div>' +

      '<div class="cb-pick-count" id="cbPickCount">' +
      'تم اختيار ' + CB.d[k].length + ' دواء' +
      '</div>' +

      '<div class="cb-shelf-actions">' +

      '<button class="alt" onclick="CB.showShelves(\'' + E(k) + '\')">🗄️ رجوع للأرفف</button>' +

      '<button class="rs-next" onclick="CB.screen()">✅ تأكيد الاختيار والرجوع للحالة</button>' +

      '</div>' +

      '</div></div></div>'
    );
  };

  // البحث داخل الرف المفتوح فقط
  CB.filterShelf = inp => {
    const q = inp.value.trim().toLowerCase();
    const box = inp.parentElement.querySelector('.cb-medicine-list');

    if (!box) return;

    box.querySelectorAll('.cb-med').forEach(b => {
      b.style.display = b.dataset.t.includes(q) ? '' : 'none';
    });
  };

  // اختيار أو إلغاء اختيار دواء
  CB.pick = (k, id, el) => {
    const a = CB.d[k];
    const i = a.indexOf(id);

    if (i < 0) {
      a.push(id);
    } else {
      a.splice(i, 1);
    }

    const selected = a.includes(id);

    if (el) {
      el.classList.toggle('on', selected);

      const original = el.textContent.replace(/^[✓＋]\s*/, '');
      el.textContent = (selected ? '✓ ' : '＋ ') + original;
    }

    const count = document.getElementById('cbPickCount');
    if (count) {
      count.textContent = 'تم اختيار ' + a.length + ' دواء';
    }
  };

  CB.img = inp => {
    const f = inp.files[0];

    if (f) {
      readImg(f, u => {
        CB.d.rxImg = u;
        screen();
      });
    }
  };

  CB.new = () => {
    closeDlg();
    CB.d = blank();
    screen();
  };

  // ---- حفظ الحالة ----
  CB.save = () => {
    const d = CB.d;
    const miss = [];

    const qs = d.qs.filter(q => q.ask.trim() && q.reply.trim());
    const cn = d.cn.filter(x => x.q.trim() && x.ok.trim() && x.w1.trim());

    if (!d.name.trim()) miss.push('اسم المريض');
    if (!d.title.trim()) miss.push('الشكوى');
    if (!d.opening.trim()) miss.push('كلام المريض');
    if (d.type === 'rx' && !d.rxImg) miss.push('صورة الروشتة');
    if (!qs.length) miss.push('سؤال واحد على الأقل مع رده');
    if (!d.refer && !d.correct.length) miss.push('الدواء الصحيح');
    if (!cn.length) miss.push('سؤال إرشاد (صحيحة + خاطئة)');

    if (miss.length) {
      return toast('ناقص: ' + miss.join('، '));
    }

    const r = {
      cid: Date.now(),
      type: d.type,
      name: d.name.trim(),
      age: +d.age || 30,
      cid: Date.now(),
type: d.type,
name: d.name.trim(),
age: +d.age || 30,
weight: Number(d.weight) > 0 ? Number(d.weight) : 0,
face: d.face,
title: d.title.trim(),
      face: d.face,
      title: d.title.trim(),
      urg: d.urg,
      opening: d.opening.trim(),

      qs: qs.map(q => ({
        ask: q.ask.trim(),
        reply: q.reply.trim(),
        key: !!q.key
      })),

      refer: d.refer,
      correct: d.refer ? [] : d.correct.slice(),
      danger: d.refer
        ? []
        : d.danger.filter(x => !d.correct.includes(x)),

      dmsg: d.dmsg.trim(),

      cn: cn.map(x => ({
        q: x.q.trim(),
        ok: x.ok.trim(),
        w1: x.w1.trim(),
        w2: x.w2.trim()
      })),

      explain: d.explain.trim(),
      rxImg: d.type === 'rx' ? d.rxImg : '',
      rxFix: d.type === 'rx'
        ? d.rxFix.split('\n').map(x => x.trim()).filter(Boolean)
        : [],
      doctor: d.doctor.trim()
    };

    list.push(r);

    if (!persist()) {
      list.pop();
      return;
    }

    addPool(r);

    show(
      '<div class="screen rs">' +
      '<div class="rs-body">' +

      '<div class="rs-hero ok">' +
      '<div class="rs-ic">✅</div>' +
      '<h2>اتحفظت الحالة</h2>' +
      '<div class="rs-pt">' + r.face + ' ' + E(r.name) + ' • ' + E(r.title) + '</div>' +
      '<div class="rs-chips">' +
      '<span>' + (r.type === 'rx' ? '📄 روشتة' : '💊 OTC') + '</span>' +
      '<span>بتظهر مع المنتظرين</span>' +
      '</div></div>' +

      '<button onclick="CB.now(' + r.cid + ')">👥 أضفها للمنتظرين الآن</button>' +
      '<button class="alt" onclick="CB.new()">➕ حالة تانية</button>' +
      '<button class="alt" onclick="CB.list()">📋 حالاتي المضافة</button>' +

      '</div>' +

      '<div class="rs-foot"><button class="rs-next" onclick="home()">🏠 رجوع للصيدلية</button></div>' +
      '</div>'
    );
  };

  // ---- إضافة الحالة للمنتظرين ----
  CB.now = cid => {
    const t = pool.find(x => x.custom === cid);
    if (!t) return;

    const p = JSON.parse(JSON.stringify(t));

    p.tpl = pool.indexOf(t);
    p.id = ++uid;
    p.pat = 100;
    p.urg = p.urg || 1;

    cases.push(p);

    toast('👥 دخلت قائمة المنتظرين');
    home();
  };

  // ---- قائمة الحالات المضافة ----
  CB.list = () => {
    closeDlg();

    show(
      '<div class="screen cb">' +

      '<div class="cb-top">' +
      '<button class="alt" onclick="home()">‹</button>' +
      '<b>📋 حالاتي المضافة (' + list.length + ')</b>' +
      '</div>' +

      '<div class="cb-body">' +

      (list.length
        ? list.map(r =>
            '<div class="cb-sec" style="display:flex;align-items:center;gap:8px">' +

            '<span style="font-size:28px">' + r.face + '</span>' +

            '<div style="flex:1;min-width:0">' +
            '<b>' + E(r.name) + '</b>' +
            '<small style="display:block;color:#6f64a0">' +
            E(r.title) + ' • ' +
            (r.type === 'rx' ? '📄 روشتة' : '💊 OTC') +
            '</small></div>' +

            '<button class="alt" style="width:auto;padding:6px 10px;font-size:12px" onclick="CB.now(' + r.cid + ')">👥 جرّبها</button>' +

            '<button style="width:auto;padding:6px 10px;font-size:12px;background:#fee2e2;color:#be123c" onclick="CB.del(' + r.cid + ')">🗑</button>' +

            '</div>'
          ).join('')
        : '<div class="cb-sec">لسه ما أضفت حالات.</div>'
      ) +

      '<button onclick="CB.new()">➕ إضافة حالة</button>' +

      '</div></div>'
    );
  };

  CB.del = cid => ask2(
    '🗑',
    'حذف الحالة',
    'الحالة بتتمسح نهائياً من لعبتك.',
    () => {
      list = list.filter(r => r.cid !== cid);
      persist();

      const i = pool.findIndex(x => x.custom === cid);

      if (i >= 0) {
        pool.splice(i, 1);
        bag = pool.map((_, k) => k).sort(() => Math.random() - 0.5);
      }

      CB.list();
    },
    'نعم، احذف'
  );

  // ---- الإعدادات ----
  const _settings = settings;

  settings = () => {
    closeDlg();

    const d = document.createElement('div');
    d.id = 'dlg';

    d.innerHTML =
      '<div class="dl-card">' +
      '<div class="dl-ic">⚙️</div>' +
      '<h3>الإعدادات</h3>' +

      '<div class="cb-menu">' +

      '<button onclick="CB.new()">➕ إضافة حالة جديدة</button>' +
      '<button class="alt" onclick="CB.list()">📋 حالاتي المضافة (' + list.length + ')</button>' +
      '<button class="alt" onclick="CB.reset()">🔄 بداية جديدة</button>' +
      '<button class="alt" onclick="document.getElementById(\'dlg\').remove()">إغلاق</button>' +

      '</div></div>';

    app.appendChild(d);

    d.onclick = e => {
      if (e.target === d) d.remove();
    };
  };

  CB.reset = () => {
    closeDlg();
    _settings();
  };

})();
