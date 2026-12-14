
/* ===== Pharmacy Legends: Dynamic Shelves v3 ===== */
(function () {
  'use strict';

  const STORAGE = 'pl_shelves';
  const DRUGS_KEY = 'pl_drugs';

  const DEFAULT_SHELVES = [
    ['pain', '💊', 'مسكنات وحرارة', ['para', 'parasyr', 'paradrop', 'ibu', 'ibusyr', 'diclo', 'asa']],
    ['cold', '🤧', 'برد وحساسية', ['saline', 'salnose', 'pseudo', 'cet', 'cetsyr', 'lora', 'chlor', 'dex']],
    ['gut', '💧', 'معدة وإسهال', ['ome', 'antacid', 'ors', 'zincd', 'lop', 'simet', 'glyc', 'albz']],
    ['abx', '🦠', 'مضادات حيوية', ['amox', 'amoxsyr', 'augsyr', 'augtab']],
    ['skin', '🧴', 'جلدية وقمل', ['clot', 'hcort', 'zno', 'perm', 'nystd']],
    ['vit', '🍊', 'فيتامينات', ['vitc', 'vitd', 'mvsyr', 'folic', 'iron', 'calc']],

    ['heart', '❤️', 'القلب والضغط', []],
    ['diabetes', '🩸', 'السكري', []],
    ['antiallergy', '🌿', 'الحساسية', []],
    ['eye', '👁️', 'العيون', []],
    ['ear', '👂', 'الأذن', []],
    ['children', '🧸', 'أدوية الأطفال', []],
    ['women', '🌸', 'النساء والتوليد', []],
    ['nerves', '🧠', 'الأعصاب والنفسية', []],
    ['chest', '🫁', 'الصدر والربو', []],
    ['injections', '💉', 'الحقن والمحاليل', []],
    ['urinary', '🩺', 'المسالك البولية', []],
    ['bones', '🦴', 'العظام والمفاصل', []],
    ['mouth', '🦷', 'الفم والأسنان', []],
    ['medical', '🩹', 'المستلزمات الطبية', []],
    ['other', '📦', 'أخرى', []]
  ];

  function loadShelves() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE));
      if (Array.isArray(saved)) {
        return saved.filter(x =>
          x && typeof x.id === 'string' &&
          typeof x.name === 'string'
        ).map(x => ({
          id: x.id,
          icon: x.icon || '📦',
          name: x.name,
          ids: Array.isArray(x.ids) ? x.ids : []
        }));
      }
    } catch (e) {}

    return DEFAULT_SHELVES.map(x => ({
      id: x[0],
      icon: x[1],
      name: x[2],
      ids: x[3] || []
    }));
  }

  let SHELVES = loadShelves();
  let shCat = 'all';
  let shScrollLeft = 0;

  function saveShelves() {
    localStorage.setItem(STORAGE, JSON.stringify(SHELVES));
  }

  function getDrugs() {
    try {
      if (typeof drugs !== 'undefined' && Array.isArray(drugs)) {
        return drugs;
      }
    } catch (e) {}

    try {
      const data = JSON.parse(localStorage.getItem(DRUGS_KEY) || '[]');
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function saveDrugs() {
    const list = getDrugs();
    localStorage.setItem(DRUGS_KEY, JSON.stringify(list));
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]);
  }

  function getShelf(id) {
    return SHELVES.find(x => x.id === id);
  }

  function catOf(drug) {
  if (!drug) return 'other';

  // الأدوية المبردة تظهر دائماً في رف الثلاجة
  if (drug.fridge || drug.cat === 'fridge') {
    return 'fridge';
  }

  if (drug.cat && getShelf(drug.cat)) {
    return drug.cat;
  }

  const old = SHELVES.find(x =>
    Array.isArray(x.ids) && x.ids.includes(drug.id)
  );

  return old ? old.id : 'other';
}
  function cardDrug(card) {
    const match = /(?:addC|buyN)\('([^']+)'\)/.exec(card.innerHTML);

    if (match && typeof findDrug === 'function') {
      return findDrug(match[1]);
    }

    const title = ((card.querySelector('b') || {}).textContent || '').trim();

    return getDrugs().find(d =>
      d.name && title.startsWith(d.name)
    );
  }

  // ---------- التصميم ----------
  function addStyle() {
    if (document.getElementById('plshelf-style')) return;

    const style = document.createElement('style');
    style.id = 'plshelf-style';

    style.textContent = `
      .sh-bar {
        order:2;flex:none;display:flex;gap:6px;
        overflow-x:auto;overflow-y:hidden;
        padding:6px 2px 8px;margin-bottom:8px;
        border-bottom:6px solid #c9a27a;
        border-radius:0 0 3px 3px;
        scrollbar-width:none;
        overscroll-behavior-x:contain;
        -webkit-overflow-scrolling:touch;
      }
      .sh-bar::-webkit-scrollbar{display:none}

      html #inv .sh-bar button {
        flex:none;width:auto;min-width:70px;
        min-height:0;height:auto;padding:6px 8px;
        background:#fff;color:#4c2a92;
        border:1.5px solid #d9cff7;border-radius:12px;
        font-size:11px;line-height:1.25;
        display:flex;flex-direction:column;
        align-items:center;gap:1px;
      }
      .sh-bar i{font-style:normal;font-size:20px}
      .sh-bar small{color:#8a7fb5;font-size:10px;font-weight:normal}
      html #inv .sh-bar button.on {
        background:linear-gradient(135deg,#7650cf,#4c2a92);
        color:#fff;border-color:transparent;
        box-shadow:0 3px 8px #4c2a9244;
      }
      .sh-bar button.on small{color:#e6dcfb}
      /* رفوف نموذج إضافة الدواء */
.cb-shelf-grid {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px !important;
  max-height: 190px !important;
  overflow-y: auto;
  padding: 4px;
}

.cb-shelf-grid button {
  width: 100% !important;
  min-width: 0 !important;
  min-height: 42px !important;
  padding: 8px 5px !important;
  border-radius: 11px !important;
  font-size: 12px !important;
  line-height: 1.4 !important;
  white-space: normal;
}

.cb-shelf-grid button.on {
  background: #5b35a5 !important;
  color: white !important;
  border-color: #5b35a5 !important;
}
      html #inv .iv-d{order:3}
      html.wide #inv>.sh-bar{flex:0 0 100%;width:100%}

      .sh-manage-btn {
        background:#fff4df!important;
        color:#79501e!important;
        border-color:#e8c994!important;
      }

      #sh-manager {
        position:fixed;inset:0;z-index:100001;
        background:#160d2ddd;display:flex;
        align-items:center;justify-content:center;
        padding:12px;direction:rtl;
      }
      .sh-manager-card {
        width:min(460px,100%);max-height:90dvh;
        overflow:auto;background:#fff;color:#35215e;
        border-radius:20px;padding:17px;
        box-sizing:border-box;
        box-shadow:0 12px 45px #0004;
      }
      .sh-manager-card h3{margin:0 0 8px;font-size:19px}
      .sh-manager-card p{font-size:12px;color:#756b91;line-height:1.7}
      .sh-manager-card button {
        border:0;border-radius:10px;padding:10px 12px;
        font-weight:bold;font-size:13px;
      }
      .shm-add {
        width:100%;background:#4c2a92;color:#fff;
        min-height:44px;margin:8px 0 12px;
      }
      .shm-item {
        display:flex;align-items:center;gap:8px;
        padding:10px 0;border-bottom:1px solid #eee8f6;
      }
      .shm-info{flex:1;min-width:0}
      .shm-info b{display:block;font-size:13px}
      .shm-info small{color:#897da1;font-size:11px}
      .shm-actions{display:flex;gap:5px}
      .shm-actions button{background:#f1edfa;color:#4c2a92}
      .shm-actions .shm-delete{background:#fff0f0;color:#b52d38}
      .shm-close {
        width:100%;margin-top:12px;
        background:#eee9f6;color:#4c2a92;
        min-height:42px;
      }
    `;

    document.head.appendChild(style);
  }

  // ---------- شريط الرفوف ----------
  function shPick(key) {
    const old = document.querySelector('#inv .sh-bar');
    if (old) shScrollLeft = old.scrollLeft;

    shCat = key;
    if (typeof inv === 'function') inv();
  }

  function shelvesBar() {
    const box = document.getElementById('inv');
    const tabs = box && box.querySelector('.iv-tabs');
    if (!tabs) return;

    const old = box.querySelector('.sh-bar');
    if (old) {
      shScrollLeft = old.scrollLeft;
      old.remove();
    }

    const items = [...box.querySelectorAll('.iv-d')].map(card => {
      const drug = cardDrug(card);
      return {
        card,
        key: drug ? catOf(drug) : 'other'
      };
    });

    const counts = {};
    items.forEach(x => {
      counts[x.key] = (counts[x.key] || 0) + 1;
    });

    if (shCat !== 'all' && !getShelf(shCat)) shCat = 'all';

    const chip = (key, icon, name, count) => `
      <button class="${shCat === key ? 'on' : ''}"
        onclick="shPick('${key}')">
        <i>${escapeHTML(icon)}</i>
        <b>${escapeHTML(name)}</b>
        <small>${count || 0}</small>
      </button>`;

    const shelvesHTML = SHELVES.map(s =>
      chip(s.id, s.icon, s.name, counts[s.id] || 0)
    ).join('');

    tabs.insertAdjacentHTML('afterend', `
      <div class="sh-bar">
        ${chip('all', '🗂️', 'الكل', items.length)}
        ${shelvesHTML}
        <button class="sh-manage-btn" onclick="shManage()">
          <i>⚙️</i><b>إدارة الرفوف</b><small>إضافة وحذف</small>
        </button>
      </div>
    `);

    const bar = box.querySelector('.sh-bar');

    if (bar) {
      bar.scrollLeft = shScrollLeft;
      requestAnimationFrame(() => {
        bar.scrollLeft = shScrollLeft;
      });
    }

    items.forEach(x => {
      x.card.style.display =
        shCat === 'all' || x.key === shCat ? '' : 'none';
    });
  }
// إزالة الرفوف الوهمية التي لا تمتلك معرّفاً صحيحاً
for (let i = SHELVES.length - 1; i >= 0; i--) {
  const s = SHELVES[i];

  if (
    !s ||
    Array.isArray(s) ||
    !s.id ||
    String(s.id).trim() === 'undefined'
  ) {
    SHELVES.splice(i, 1);
  }
}

// حفظ القائمة النظيفة
try {
  localStorage.setItem('pl_shelves', JSON.stringify(SHELVES));
} catch (e) {}
  // ---------- إدارة الرفوف ----------
  function shManage() {
    addStyle();

    document.getElementById('sh-manager')?.remove();

    const modal = document.createElement('div');
    modal.id = 'sh-manager';

    modal.innerHTML = `
      <div class="sh-manager-card">
        <h3>⚙️ إدارة رفوف الصيدلية</h3>
        <p>أضف رفوفاً جديدة أو عدّل أسماء الرفوف واحذف الرفوف التي لا تحتاجها.</p>

        <button class="shm-add" id="shm-add">＋ إضافة رف جديد</button>

        <div id="shm-list">
          ${SHELVES.map(s => {
            const count = getDrugs().filter(d => catOf(d) === s.id).length;

            return `
              <div class="shm-item" data-id="${escapeHTML(s.id)}">
                <div class="shm-info">
                  <b>${escapeHTML(s.icon)} ${escapeHTML(s.name)}</b>
                  <small>${count} دواء</small>
                </div>
                <div class="shm-actions">
                  <button data-action="edit">✏️</button>
                  <button class="shm-delete" data-action="delete">🗑️</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <button class="shm-close" id="shm-close">إغلاق</button>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector('#shm-close').onclick = () => modal.remove();

    modal.onclick = e => {
      if (e.target === modal) modal.remove();
    };

    modal.querySelector('#shm-add').onclick = () => {
      const name = prompt('اكتب اسم الرف الجديد:');
      if (!name || !name.trim()) return;

      const icon = prompt('اختر رمزاً للرف (إيموجي):', '📦') || '📦';

      const id = 'custom_' + Date.now().toString(36);

      SHELVES.push({
        id,
        icon: icon.trim(),
        name: name.trim(),
        ids: []
      });

      saveShelves();
      refreshShelfUI();
      shManage();
    };

    modal.querySelector('#shm-list').onclick = e => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;

      const row = btn.closest('.shm-item');
      const id = row && row.dataset.id;
      const shelf = getShelf(id);

      if (!shelf) return;

      if (btn.dataset.action === 'edit') {
        const name = prompt('تعديل اسم الرف:', shelf.name);
        if (!name || !name.trim()) return;

        const icon = prompt('تعديل رمز الرف:', shelf.icon);
        shelf.name = name.trim();
        if (icon && icon.trim()) shelf.icon = icon.trim();

        saveShelves();
        refreshShelfUI();
        shManage();
      }

      if (btn.dataset.action === 'delete') {
        if (id === 'other') {
          alert('لا يمكن حذف رف أخرى.');
          return;
        }

        const count = getDrugs().filter(d => catOf(d) === id).length;

        if (!confirm(
          `هل تريد حذف رف "${shelf.name}"؟\n` +
          `سيتم نقل ${count} دواء إلى رف "أخرى"، ولن تُحذف الأدوية.`
        )) return;

        getDrugs().forEach(drug => {
          if (catOf(drug) === id) drug.cat = 'other';
        });

        SHELVES = SHELVES.filter(x => x.id !== id);

        if (shCat === id) shCat = 'all';

        saveShelves();
        saveDrugs();
        refreshShelfUI();
        shManage();
      }
    };
  }

  function refreshShelfUI() {
    if (typeof inv === 'function') {
      inv();
    } else {
      shelvesBar();
    }
  }

  // ---------- التهيئة ----------
  addStyle();

  if (!getShelf('other')) {
  SHELVES.push({
    id: 'other',
    icon: '📦',
    name: 'أخرى',
    ids: []
  });
}

// ضمان وجود رف الثلاجة حتى مع الرفوف المحفوظة سابقاً
if (!getShelf('fridge')) {
  SHELVES.push({
    id: 'fridge',
    icon: '❄️',
    name: 'الثلاجة (2–8°م)',
    ids: []
  });
}

saveShelves();

  window.SHELVES = SHELVES;
  window.shPick = shPick;
  window.shManage = shManage;

  if (typeof inv === 'function' && !inv.__dynamicShelves) {
    const oldInv = inv;

    const wrappedInv = function () {
      const oldBar = document.querySelector('#inv .sh-bar');
      if (oldBar) shScrollLeft = oldBar.scrollLeft;

      oldInv.apply(this, arguments);
      shelvesBar();
    };

    wrappedInv.__dynamicShelves = true;
    inv = wrappedInv;
  }

})();

/* ===== Desktop Mouse Drag for Pharmacy Shelves ===== */
(function () {
  if (window.__shelfMouseDragReady) return;
  window.__shelfMouseDragReady = true;

  let bar = null;
  let startX = 0;
  let startScroll = 0;
  let moved = false;
  let dragging = false;

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;

    const target = e.target.closest('.sh-bar');
    if (!target) return;

    bar = target;
    startX = e.clientX;
    startScroll = bar.scrollLeft;
    moved = false;
    dragging = true;

    bar.classList.add('mouse-dragging');
  });

  document.addEventListener('pointermove', function (e) {
    if (!dragging || !bar) return;

    const distance = e.clientX - startX;

    if (Math.abs(distance) > 4) {
      moved = true;
    }

    if (moved) {
      e.preventDefault();
      bar.scrollLeft = startScroll - distance;
    }
  }, { passive: false });

  function stopDrag() {
    if (!dragging) return;

    dragging = false;

    if (bar) {
      bar.classList.remove('mouse-dragging');

      if (moved) {
        bar.dataset.dragMoved = '1';
        setTimeout(function () {
          if (bar) delete bar.dataset.dragMoved;
        }, 100);
      }
    }

    bar = null;
  }

  document.addEventListener('pointerup', stopDrag);
  document.addEventListener('pointercancel', stopDrag);

  // منع فتح الرف عند انتهاء السحب
  document.addEventListener('click', function (e) {
    const target = e.target.closest('.sh-bar');
    if (target && target.dataset.dragMoved === '1') {
      e.preventDefault();
      e.stopPropagation();
      delete target.dataset.dragMoved;
    }
  }, true);

  // عجلة الماوس تحرك الرف أفقياً
  document.addEventListener('wheel', function (e) {
    const target = e.target.closest('.sh-bar');
    if (!target) return;

    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      target.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });

  // شكل مؤشر الماوس
  const style = document.createElement('style');
  style.textContent = `
    .sh-bar {
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: pan-x;
    }

    .sh-bar.mouse-dragging {
      cursor: grabbing !important;
      scroll-behavior: auto !important;
    }

    .sh-bar.mouse-dragging * {
      user-select: none !important;
      -webkit-user-select: none !important;
    }
  `;
  document.head.appendChild(style);
})();
