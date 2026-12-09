
// ===== rx.js: نظام الروشتات =====
(function () {
  const one = x => Array.isArray(x) ? x : [x];
  const SK = () => window.STR_KEY || 'strength';
  const nm = id => {
    const d = findDrug(id);
    return d ? d.name + ' ' + (d[SK()] || d.strength || d.str || '') : id;
  };
  const esc = t => String(t).replace(/[&<>"]/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[m]));

  // مطابقة الأدوية المطلوبة في الروشتة
  const sameSet = (a, b) =>
    a.length === b.length && a.every(id => b.includes(id));

  const rightMatch = (c, ids) =>
    !!c && c.correct !== 'refer' && sameSet(one(c.correct), ids);

  // 1) إضافة الأدوية والحالات
  (window.RX_DRUGS || []).forEach(x => {
    if (findDrug(x.id)) return;

    const d = Object.assign({}, x);
    d[SK()] = x.str;
    if (SK() !== 'str') delete d.str;

    let st = d.stock;
    try {
      if (G && G.stock && G.stock[d.id] != null) st = G.stock[d.id];
    } catch (e) {}

    d.stock = st;
    drugs.push(d);
  });

  (window.RX_CASES || []).forEach(x => {
    const i = pool.push(x) - 1;
    bag.push(i, i);
  });

  // 2) نافذة عرض الروشتة
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '#rxv{position:fixed;inset:0;z-index:200;background:#000d;display:flex;flex-direction:column;direction:rtl}' +
    '#rxv .rxt{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;color:#fff;font-size:14px}' +
    '#rxv .rxt button{background:#fff2;color:#fff;border:0;border-radius:10px;padding:6px 12px;font-size:14px}' +
    '#rxv .rxb{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;text-align:center}' +
    '#rxv img{width:100%;max-width:none;height:auto;display:block;margin:auto;transition:width .15s}' +
    '#rxv img.z{width:230%}' +
    '.rx-th{display:block;width:100%;max-width:170px;border-radius:8px;border:1px solid #d9d0f0;margin:4px 0;background:#fff}' +
    '.rx-btn{border:0;border-radius:10px;background:#4c2a92;color:#fff;padding:5px 10px;font-size:13px}' +
    'html .rx-hd{display:inline-flex;gap:6px;align-items:center;flex:none;margin:0 6px}' +
    'html #inv .rx-hd{margin-inline-start:auto}' +
    'html .rx-hd .rx-i{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;font-size:17px;line-height:1;display:flex;align-items:center;justify-content:center;background:#ede7ff;color:#4c2a92;border:1.5px solid #c9b8f2;box-shadow:none}' +
    'html .rx-hd .rx-i.d{background:linear-gradient(135deg,#7650cf,#4c2a92);border-color:transparent;color:#fff}' +
    '.rx-rev{background:#fff;border-radius:16px;padding:12px;box-shadow:0 2px 8px #4c2a9222;font-size:13px;line-height:1.7;text-align:right}' +
    '.rx-rev h4{margin:8px 0 4px;color:#4c2a92;font-size:14px}.rx-rev h4:first-child{margin-top:0}' +
    '.rx-rev img{width:100%;border-radius:10px;border:1px solid #e0d8f5}' +
    '.rx-rev ul{margin:0;padding:0 18px 0 0}.rx-rev .bad{color:#b3261e}.rx-rev .ok{color:#1b7a5a}' +
    '</style>');

  window.rxView = function (src) {
    const old = document.getElementById('rxv');
    if (old) old.remove();

    const v = document.createElement('div');
    v.id = 'rxv';

    v.innerHTML =
      '<div class="rxt"><b>📄 الروشتة</b><span>' +
      '<button id="rxz">🔍 تكبير</button> ' +
      '<button id="rxx">✕ إغلاق</button></span></div>' +
      '<div class="rxb"><img src="' + esc(src) +
      '" alt="الروشتة" onerror="this.outerHTML=\'<p style=color:#fff;padding:30px>لم أجد صورة الروشتة</p>\'"></div>';

    document.body.appendChild(v);

    const im = v.querySelector('img');
    v.querySelector('#rxx').onclick = () => v.remove();
    v.querySelector('#rxz').onclick = () => im.classList.toggle('z');
    im.onclick = () => im.classList.toggle('z');
  };

  // 3) الروشتة داخل المحادثة
  const prevInterview = interview;

  interview = function () {
    prevInterview();

    if (!c || !c.rx) return;

    const chat = document.getElementById('chat');
    if (!chat) return;

    const first = chat.querySelector('.msg');

    const html =
      '<div class="msg"><p>📄 <b>الروشتة</b>' +
      '<img class="rx-th" src="' + esc(c.rx.img) +
      '" alt="" onerror="this.style.display=\'none\'">' +
      '<button class="rx-btn" onclick="rxView(\'' +
      esc(c.rx.img) + '\')">🔍 عرض الروشتة</button></p>' +
      '<span class="face">' +
      (typeof avatar === 'function' ? avatar(c) : c.face) +
      '</span></div>';

    if (first) first.insertAdjacentHTML('afterend', html);
    else chat.insertAdjacentHTML('afterbegin', html);

    chat.scrollTop = chat.scrollHeight;

    [...app.querySelectorAll('button')].forEach(b => {
      if (/تحويل للطبيب/.test(b.textContent))
        b.innerHTML = '📞 أوقف واسأل الدكتور';
    });
  };

  // 4) أيقونات الروشتة
  const rxIcon = (cls, ic, tt, fn) => {
    const b = document.createElement('button');
    b.className = 'rx-i ' + cls;
    b.title = tt;
    b.setAttribute('aria-label', tt);
    b.textContent = ic;
    b.onclick = fn;
    return b;
  };

  setInterval(() => {
    const old = document.getElementById('rxf');
    if (old) old.remove();

    const on = typeof s !== 'undefined' && s &&
      typeof c !== 'undefined' && c && c.rx &&
      !app.querySelector('.h-home') &&
      !app.querySelector('.rs');

    if (!on) return;

    const box = document.getElementById('inv');
    const top = box
      ? box.querySelector('.iv-top')
      : (document.getElementById('chat')
        ? app.querySelector('.bar')
        : null);

    if (!top || top.querySelector('.rx-hd')) return;

    const g = document.createElement('span');
    g.className = 'rx-hd';

    g.appendChild(rxIcon('', '📄', 'الروشتة',
      () => rxView(c.rx.img)));

    if (box) {
      g.appendChild(rxIcon('d', '📞', 'أوقف واسأل الدكتور', () => {
        box.remove();
        refer();
      }));
    }

    const first = top.querySelector('button');

    if (box) top.insertBefore(g, first);
    else top.insertBefore(g, top.lastElementChild);

  }, 300);

  // 5) الصرف: 3 محاولات
  const prevDispense = dispense;

  dispense = function () {
    if (!c || !c.rx) return prevDispense();

    const ids = Object.keys(s.cart);

    s.referred = false;
    s.step = 0;
    s.answers = [];

    if (rightMatch(c, ids)) return prevDispense();

    s.tries = (s.tries || 0) + 1;

    const n = c.correct === 'refer'
      ? 0
      : one(c.correct).length;

    if (s.tries < 3) {
      ask2(
        '📄',
        'لا يطابق الروشتة',
        'راجع الروشتة وقارنها بالسلة (محاولة ' +
        s.tries + ' من 3).' +
        (s.tries === 2 && n
          ? '<br>عدد أصناف الروشتة: ' + n +
            ' (وأنت اخترت ' + ids.length + ')'
          : '') +
        '<br>وإن شككت في الروشتة نفسها: اضغط 📞 واسأل الدكتور.',
        () => shelves(),
        'رجوع للأرفف'
      );
      return;
    }

    ask2(
      '📄',
      'انتهت المحاولات',
      'سنعرض لك الروشتة الأصلية والمصححة وأخطاءك.',
      () => result(),
      'اعرض المراجعة'
    );
  };

  // 6) النتيجة والمراجعة
  const prevResult = result;

  result = function (change) {
    const cc = c;
    const ss = s;

    if (!cc || !cc.rx) return prevResult(change);

    const ids = Object.keys(ss.cart);
    const tries = ss.tries || 0;

    const allowed = new Set(
      cc.correct === 'refer' ? [] : one(cc.correct)
    );

    // أدوية الوصفة المطلوبة ليست أدوية خطرة
    const flip = [...allowed]
      .map(findDrug)
      .filter(d => d && d.rx);

    flip.forEach(d => {
      d.rx = 0;
      d.__rx = 1;
    });

    try {
      prevResult(change);
    } finally {
      flip.forEach(d => {
        d.rx = 1;
        delete d.__rx;
      });
    }

    const referCase = cc.correct === 'refer';
    const exp = referCase ? [] : one(cc.correct);

    const miss = exp.filter(id => !ids.includes(id));
    const extra = ids.filter(id => !allowed.has(id));

    const why = cc.rx.why || {};
    let bad = '';

    if (referCase && !ss.referred) {
      bad += '<li class="bad">كان يجب إيقاف الصرف والاتصال بالطبيب: ' +
        esc(cc.rx.doctor || 'الروشتة تحتاج توضيحاً') +
        '</li>';
    }

    if (!referCase && ss.referred) {
      bad += '<li class="bad">الروشتة سليمة وكان يمكن صرفها؛ لم يكن التحويل لازماً.</li>';
    }

    if (!ss.referred) {
      miss.forEach(id => {
        bad += '<li class="bad">نسيت ' + esc(nm(id)) +
          ' — ' + esc(why[id] || 'مكتوب في الروشتة') +
          '</li>';
      });

      extra.forEach(id => {
        bad += '<li class="bad">صرفت ' + esc(nm(id)) +
          ' — ' + esc(cc.danger[id] || 'ليس في الروشتة') +
          '</li>';
      });
    }

    const fix = (cc.rx.fix || [])
      .map(t => '<li>' + esc(t) + '</li>')
      .join('');

    const blk =
      '<div class="rx-rev">' +
      '<h4>📄 الروشتة الأصلية (اضغط للتكبير)</h4>' +
      '<img src="' + esc(cc.rx.img) +
      '" alt="" onclick="rxView(\'' + esc(cc.rx.img) +
      '\')" onerror="this.style.display=\'none\'">' +

      (fix
        ? '<h4>✅ الروشتة بعد القراءة/التصحيح</h4>' +
          '<ul class="ok">' + fix + '</ul>'
        : '') +

      '<h4>' +
      (bad ? '❌ الأخطاء وأسبابها' : '👏 لا أخطاء في الصرف') +
      '</h4>' +

      (bad ? '<ul>' + bad + '</ul>' : '') +

      '<p><small>محاولاتك الخاطئة: ' +
      tries + ' من 3</small></p>' +
      '</div>';

    const body = app.querySelector('.rs-body');

    if (body) body.insertAdjacentHTML('beforeend', blk);
  };

})();
