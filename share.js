
/* ===== Pharmacy Legends: Share & Import v2 ===== */
(function () {
  'use strict';

  const KEYS = {
    drugs: 'pl_drugs',
    reps: 'pl_reps',
    cases: 'pl_custom'
  };

  const LABELS = {
    drugs: '💊 الأدوية',
    reps: '💼 المناديب',
    cases: '📋 الحالات والروشتات'
  };

  const TYPES = ['drugs', 'reps', 'cases'];
  const APP = 'Pharmacy Legends';
  const FORMAT = 1;

  const read = key => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (e) {
      return [];
    }
  };

  const clone = value => JSON.parse(JSON.stringify(value));

  const write = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));

  const uid = () =>
    'shared_' + Date.now().toString(36) +
    '_' + Math.random().toString(36).slice(2, 9);

  const numericId = used => {
    let id;
    do {
      id = Date.now() + Math.floor(Math.random() * 1000000);
    } while (used.has(id));
    used.add(id);
    return id;
  };

  const same = (a, b) =>
    JSON.stringify(a) === JSON.stringify(b);

  const safeObject = value =>
    value && typeof value === 'object' && !Array.isArray(value);

  let pending = null;

  // ---------- التصميم ----------
  function addStyle() {
    if (document.getElementById('pls-style')) return;

    const style = document.createElement('style');
    style.id = 'pls-style';

    style.textContent = `
      #pl-share, #pl-share-preview {
        position:fixed; inset:0; z-index:100000;
        background:#160d2ddd; display:flex;
        align-items:center; justify-content:center;
        padding:14px; direction:rtl;
      }
      .pls-card {
        width:min(430px,100%); max-height:90dvh;
        overflow:auto; box-sizing:border-box;
        background:#fff; color:#35215e;
        border-radius:22px; padding:20px;
        box-shadow:0 12px 45px #0004;
      }
      .pls-card h3 {font-size:20px;margin:0 0 10px}
      .pls-card p {font-size:13px;color:#756b91;line-height:1.7}
      .pls-options {display:grid;gap:9px;margin:16px 0;text-align:right}
      .pls-options label {
        display:flex;align-items:center;gap:9px;
        flex-wrap:wrap;border:1px solid #ded5f1;
        border-radius:12px;padding:12px;font-weight:bold;
      }
      .pls-options input {width:19px;height:19px;accent-color:#673ab7}
      .pls-options small {margin-right:auto;color:#85799f;font-weight:normal}
      .pls-card button {
        display:block;width:100%;min-height:46px;
        margin-top:9px;border:0;border-radius:12px;
        background:linear-gradient(135deg,#8051d0,#4c2a92);
        color:white;font-size:15px;font-weight:bold;
      }
      .pls-card button.pls-alt {
        background:#f1edfa;color:#4c2a92;
        border:1px solid #d8cbed;
      }
      .pls-card button:disabled {opacity:.5}
      #pls-status {min-height:20px;overflow-wrap:anywhere}
      .pls-summary {
        background:#f4f0fb;border-radius:12px;
        padding:12px;margin:12px 0;text-align:right;
      }
      .pls-summary div {
        display:flex;justify-content:space-between;
        gap:10px;padding:7px 0;border-bottom:1px solid #e4dcf2;
      }
      .pls-summary div:last-child {border:0}
      .pls-warning {
        background:#fff7e6;border:1px solid #f3d99c;
        border-radius:10px;padding:10px;color:#805b16;
        font-size:12px;line-height:1.7;
      }
    `;

    document.head.appendChild(style);
  }

  const modal = (id, html) => {
    document.getElementById(id)?.remove();
    const d = document.createElement('div');
    d.id = id;
    d.innerHTML = html;
    document.body.appendChild(d);
    return d;
  };

  const selected = d =>
    [...d.querySelectorAll('[name="pls-type"]:checked')]
      .map(x => x.value);

  // ---------- النافذة الرئيسية ----------
  function open() {
    addStyle();

    const d = modal('pl-share', `
      <div class="pls-card">
        <h3>📤 مشاركة محتوى اللعبة</h3>
        <p>حدد الأقسام التي تريد إرسالها أو استيرادها.</p>

        <div class="pls-options">
          ${TYPES.map(type => `
            <label>
              <input type="checkbox" name="pls-type"
                value="${type}" checked>
              ${LABELS[type]}
              <small>${read(KEYS[type]).length} عنصر</small>
            </label>
          `).join('')}
        </div>

        <button id="pls-all" class="pls-alt">☑️ إلغاء تحديد الكل</button>
        <button id="pls-export">📤 تصدير ومشاركة ملف</button>
        <button id="pls-import" class="pls-alt">📥 استيراد ملف من لاعب آخر</button>
        <button id="pls-close" class="pls-alt">إغلاق</button>

        <p id="pls-status"></p>
        <input id="pls-file" type="file"
          accept=".json,application/json" hidden>
      </div>
    `);

    const status = msg => {
      d.querySelector('#pls-status').textContent = msg;
    };

    d.querySelector('#pls-close').onclick = () => d.remove();

    d.onclick = e => {
      if (e.target === d) d.remove();
    };

    d.querySelector('#pls-all').onclick = () => {
      const boxes = [...d.querySelectorAll('[name="pls-type"]')];
      const all = boxes.every(x => x.checked);
      boxes.forEach(x => x.checked = !all);
      d.querySelector('#pls-all').textContent =
        all ? '☑️ تحديد الكل' : '☑️ إلغاء تحديد الكل';
    };

    d.querySelector('#pls-export').onclick = () => exportFile(d, status);

    d.querySelector('#pls-import').onclick = () => {
      if (!selected(d).length) {
        status('حدد قسماً واحداً على الأقل.');
        return;
      }
      d.querySelector('#pls-file').click();
    };

    d.querySelector('#pls-file').onchange = async e => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
        if (file.size > 100 * 1024 * 1024) {
          throw new Error('حجم الملف أكبر من 100 ميجابايت.');
        }

        const data = JSON.parse(await file.text());
        const content = data.content || data.contents;

        if (
          data.app !== APP ||
          data.format !== FORMAT ||
          !safeObject(content)
        ) {
          throw new Error('الملف غير متوافق مع اللعبة.');
        }

        for (const type of TYPES) {
          if (content[type] !== undefined &&
              !Array.isArray(content[type])) {
            throw new Error('بيانات غير صحيحة في قسم ' + LABELS[type]);
          }
        }

        pending = {
          content,
          types: selected(d),
          fileName: file.name
        };

        showPreview();
      } catch (err) {
        status('❌ ' + err.message);
      }

      e.target.value = '';
    };
  }

  // ---------- التصدير ----------
  async function exportFile(d, status) {
    const types = selected(d);

    if (!types.length) {
      status('حدد قسماً واحداً على الأقل.');
      return;
    }

    const content = {};

    types.forEach(type => {
      content[type] = read(KEYS[type]);
    });

    const total = types.reduce(
      (sum, type) => sum + content[type].length, 0
    );

    if (!total) {
      status('الأقسام المحددة لا تحتوي على بيانات.');
      return;
    }

    const data = {
      app: APP,
      format: FORMAT,
      createdAt: new Date().toISOString(),
      content
    };

    const blob = new Blob(
      [JSON.stringify(data)],
      { type: 'application/json' }
    );

    const file = new File(
      [blob],
      'Pharmacy-Legends-Share.json',
      { type: 'application/json' }
    );

    try {
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: 'مشاركة شفت الصيدلية',
          text: 'محتويات من لعبة Pharmacy Legends',
          files: [file]
        });
        status('تم فتح خيارات المشاركة.');
        return;
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
    }

    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();

      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status('تم تجهيز الملف. أرسله لصاحبك من التنزيلات.');
    } catch (err) {
      status('تعذر تجهيز الملف: ' + err.message);
    }
  }

  // ---------- معاينة قبل الاستيراد ----------
  function showPreview() {
    if (!pending) return;

    const { content, types, fileName } = pending;

    const d = modal('pl-share-preview', `
      <div class="pls-card">
        <h3>📥 معاينة ملف المشاركة</h3>
        <p>${escapeText(fileName)}</p>

        <div class="pls-summary">
          ${types.map(type => `
            <div>
              <span>${LABELS[type]}</span>
              <b>${(content[type] || []).length}</b>
            </div>
          `).join('')}
        </div>

        <div class="pls-warning">
          سيتم دمج المحتويات المحددة مع بيانات لعبتك الحالية.
          لن يتم حذف محتوياتك الموجودة.
          صور الروشتات المحفوظة داخل الحالة تنتقل مع ملف المشاركة.
        </div>

        <button id="pls-confirm">✅ تأكيد الاستيراد</button>
        <button id="pls-cancel" class="pls-alt">إلغاء</button>
        <p id="pls-preview-status"></p>
      </div>
    `);

    d.querySelector('#pls-cancel').onclick = () => {
      pending = null;
      d.remove();
    };

    d.querySelector('#pls-confirm').onclick = () => {
      const btn = d.querySelector('#pls-confirm');
      btn.disabled = true;
      btn.textContent = 'جارٍ الاستيراد...';

      try {
        const result = mergeAndSave(pending);
        pending = null;

        d.querySelector('#pls-preview-status').textContent =
          '✅ تمت إضافة البيانات. سيتم تحديث اللعبة الآن.';

        setTimeout(() => location.reload(), 1200);

      } catch (err) {
        btn.disabled = false;
        btn.textContent = 'إعادة المحاولة';
        d.querySelector('#pls-preview-status').textContent =
          '❌ ' + err.message;
      }
    };
  }

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]);
  }

  // ---------- الدمج ومعالجة المعرفات ----------
  function mergeAndSave(pkg) {
    const incoming = pkg.content;
    const types = pkg.types;

    const current = {
      drugs: read(KEYS.drugs),
      reps: read(KEYS.reps),
      cases: read(KEYS.cases)
    };

    const next = clone(current);
    const drugIdMap = new Map();

    // الأدوية أولاً
    if (types.includes('drugs')) {
      const used = new Set(next.drugs.map(x => String(x.id)));

      (incoming.drugs || []).forEach(source => {
        if (!safeObject(source)) throw new Error('سجل دواء غير صالح.');

        const item = clone(source);
        const oldId = item.id;
        const existing = next.drugs.find(
          x => oldId != null && String(x.id) === String(oldId)
        );

        if (existing && same(existing, item)) {
          drugIdMap.set(String(oldId), existing.id);
          return;
        }

        if (oldId == null || existing || used.has(String(oldId))) {
          item.id = uid();
        }

        used.add(String(item.id));

        if (oldId != null) {
          drugIdMap.set(String(oldId), item.id);
        }

        next.drugs.push(item);
      });
    }

    // المناديب
    if (types.includes('reps')) {
      const used = new Set(next.reps.map(x => String(x.cid)));

      (incoming.reps || []).forEach(source => {
        if (!safeObject(source)) throw new Error('سجل مندوب غير صالح.');

        const item = clone(source);

        // إعادة ربط الدواء إذا تم استيراد قسم الأدوية معه
        if (item.id != null && drugIdMap.has(String(item.id))) {
          item.id = drugIdMap.get(String(item.id));
        }

        const existing = next.reps.find(
          x => item.cid != null && String(x.cid) === String(item.cid)
        );

        if (existing && same(existing, item)) return;

        if (item.cid == null || existing || used.has(String(item.cid))) {
          item.cid = numericId(used);
        } else {
          used.add(String(item.cid));
        }

        next.reps.push(item);
      });
    }

    // الحالات والروشتات
    if (types.includes('cases')) {
      const used = new Set(next.cases.map(x => String(x.cid)));

      (incoming.cases || []).forEach(source => {
        if (!safeObject(source)) throw new Error('سجل حالة غير صالح.');

        const item = clone(source);

        const existing = next.cases.find(
          x => item.cid != null && String(x.cid) === String(item.cid)
        );

        if (existing && same(existing, item)) return;

        if (item.cid == null || existing || used.has(String(item.cid))) {
          item.cid = numericId(used);
        } else {
          used.add(String(item.cid));
        }

        // rxImg يظل داخل الحالة كما هو، بما في ذلك صورة الروشتة
        next.cases.push(item);
      });
    }

    // الاحتفاظ بنسخ احتياطية قبل الكتابة
    const backup = {};

    types.forEach(type => {
      backup[type] = localStorage.getItem(KEYS[type]);
    });

    try {
      types.forEach(type => {
        write(KEYS[type], next[type]);
      });
    } catch (err) {
      // محاولة إعادة كل قسم إلى حالته السابقة
      types.forEach(type => {
        try {
          if (backup[type] === null) {
            localStorage.removeItem(KEYS[type]);
          } else {
            localStorage.setItem(KEYS[type], backup[type]);
          }
        } catch (_) {}
      });

      throw new Error('مساحة التخزين غير كافية. لم يكتمل الاستيراد.');
    }

    return true;
  }

  // ---------- الربط بالإعدادات ----------
  function installButton() {
    const oldSettings = window.settings;

    if (typeof oldSettings !== 'function' ||
        oldSettings.__plShareWrapped) return;

    const wrapped = function () {
      oldSettings.apply(this, arguments);

      const menu = document.querySelector('#dlg .cb-menu');
      if (!menu || menu.querySelector('.pls-open')) return;

      const btn = document.createElement('button');
      btn.className = 'alt pls-open';
      btn.textContent = '📤 مشاركة واستيراد المحتوى';
      btn.onclick = open;
      menu.appendChild(btn);
    };

    wrapped.__plShareWrapped = true;
    window.settings = wrapped;
  }

  window.PLShare = { open };

  installButton();

})();
