// ===== drugedit.js: تعديل وحذف أي دواء في الصيدلية (الأصلي والمضاف): الاسم، التركيز، الصورة، الأسعار، المخزون. يُحمّل بعد builder.js =====
(function () {
  const KE = 'pl_dedit', KD = 'pl_ddel';
  const SK = () => window.STR_KEY || 'strength';
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const ld = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } };
  const st = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('الذاكرة ممتلئة: جرّب صورة أصغر'); return false; } };
  let ED = ld(KE, {}), DEL = ld(KD, {});
  const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#f59e0b', '#7c3aed', '#0891b2', '#be185d', '#64748b', '#ea580c', '#ca8a04'];
  const FORMS = ['أقراص', 'كبسولات', 'شراب', 'معلق', 'نقط', 'حقن', 'كريم', 'مرهم', 'بخاخ', 'تحاميل', 'أكياس', 'غسول'];
  const isCustom = id => { try { return (JSON.parse(localStorage.getItem('pl_drugs')) || []).some(r => r.id === id); } catch (e) { return false; } };
  const art = d => d.photo || (typeof boxImg === 'function' ? boxImg(d) : (window.drugArt ? window.drugArt(d) : ''));
  const strOf = d => d[SK()] != null ? d[SK()] : (d.str || '');
  const refresh = () => { if (document.getElementById('inv')) inv(); };

  // ---------- تطبيق التعديلات المحفوظة عند التشغيل ----------
  function applyEdit(d, o) {
    if (!o) return;
    ['name', 'use', 'form', 'price', 'cost', 'color', 'photo'].forEach(k => { if (o[k] !== undefined && o[k] !== '') d[k] = o[k]; });
    if (o.str !== undefined) { d[SK()] = o.str; if (SK() !== 'str' && 'str' in d) d.str = o.str; }
    if (o.photo === '') delete d.photo;
    d.img = art(d);
  }
  for (let i = drugs.length - 1; i >= 0; i--) if (DEL[drugs[i].id]) drugs.splice(i, 1);
  drugs.forEach(d => { if (ED[d.id]) applyEdit(d, ED[d.id]); });

  // ---------- صورة ----------
  function readImg(file, cb) {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 420 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/jpeg', 0.82));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  // ---------- نافذة التعديل ----------
  let F = null;
  const DE = window.DE = {};
  DE.edit = id => {
    if (isCustom(id) && window.DB && DB.edit) { const x = document.getElementById('dlg'); if (x) x.remove(); return DB.edit(id); }
    const d = findDrug(id); if (!d) return;
    F = { id, name: d.name, str: strOf(d), use: d.use || '', form: d.form || '', price: d.price, cost: d.cost, stock: d.stock, color: d.color || COLORS[0], photo: d.photo || '' };
    form();
  };
  function form() {
    let x = document.getElementById('dlg'); if (x) x.remove();
    x = document.createElement('div'); x.id = 'dlg';
    const prev = art({ name: F.name || 'اسم الدواء', form: F.form, color: F.color, [SK()]: F.str, photo: F.photo, id: F.id });
    x.innerHTML = '<div class="dl-card" style="max-height:92dvh;overflow:auto;text-align:right"><h3 style="text-align:center">✏️ تعديل الدواء</h3>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><img alt="" src="' + E(prev) + '" style="width:64px;height:64px;object-fit:contain;border-radius:12px;background:#f6f3fd">' +
      '<div style="flex:1"><input type="file" accept="image/*" onchange="DE.img(this)">' + (F.photo ? '<button class="alt" style="padding:4px 10px;font-size:12px;margin-top:4px" onclick="DE.noimg()">🗑 شيل الصورة</button>' : '') + '</div></div>' +
      fld('الاسم', 'name', F.name) + fld('التركيز (مثلاً 500 mg)', 'str', F.str) + fld('الاستعمال', 'use', F.use) +
      '<label>الشكل الصيدلاني</label><div class="cb-chips" style="max-height:none">' + FORMS.map(f => '<button class="' + (F.form === f ? 'on' : '') + '" onclick="DE.set(\'form\',\'' + f + '\',1)">' + f + '</button>').join('') + '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">' + fld('سعر البيع', 'price', F.price, 'number') + fld('سعر الشراء', 'cost', F.cost, 'number') + fld('المخزون', 'stock', F.stock, 'number') + '</div>' +
      '<label>لون الشريط</label><div style="display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 10px">' + COLORS.map(c => '<button onclick="DE.set(\'color\',\'' + c + '\',1)" style="width:30px;height:30px;min-height:0;padding:0;border-radius:50%;background:' + c + ';border:3px solid ' + (F.color === c ? '#222' : '#fff') + '"></button>').join('') + '</div>' +
      '<div class="dl-btns"><button class="alt" onclick="document.getElementById(\'dlg\').remove()">إلغاء</button><button onclick="DE.save()">💾 حفظ</button></div>' +
      (ED[F.id] ? '<button class="alt" style="margin-top:8px" onclick="DE.reset()">↩️ رجّع الأصلي</button>' : '') + '</div>';
    app.appendChild(x);
  }
  const fld = (l, k, v, t) => '<div><label>' + l + '</label><input type="' + (t || 'text') + '"' + (t === 'number' ? ' inputmode="numeric"' : '') + ' value="' + E(v) + '" oninput="DE.set(\'' + k + '\',this.value)"></div>';
  DE.set = (k, v, redraw) => { F[k] = v; if (redraw) form(); };
  DE.img = inp => { const f = inp.files[0]; if (f) readImg(f, u => { F.photo = u; form(); }); };
  DE.noimg = () => { F.photo = ''; form(); };
  DE.save = () => {
    const miss = [];
    if (!String(F.name).trim()) miss.push('الاسم');
    if (!String(F.str).trim()) miss.push('التركيز');
    if (!(+F.price > 0)) miss.push('سعر البيع');
    if (F.cost === '' || +F.cost < 0) miss.push('سعر الشراء');
    if (miss.length) return toast('ناقص: ' + miss.join('، '));
    const d = findDrug(F.id), prev = Object.assign({}, ED);
    const o = { name: F.name.trim(), str: String(F.str).trim(), use: String(F.use).trim(), form: F.form, price: Math.round(+F.price), cost: Math.round(+F.cost), color: F.color, photo: F.photo };
    ED[F.id] = o;
    if (!st(KE, ED)) { ED = prev; return; }
    d.photo = F.photo || ''; applyEdit(d, Object.assign({}, o, { photo: F.photo || '' }));
    if (!F.photo) delete d.photo;
    d.img = art(d);
    d.stock = Math.max(0, Math.round(+F.stock || 0)); if (G.stock) G.stock[F.id] = d.stock;
    save(); document.getElementById('dlg').remove(); toast('✅ اتحفظ التعديل'); refresh(); DE.list(lastQ);
  };
  DE.reset = () => ask2('↩️', 'رجوع للأصلي', 'بتتمسح تعديلاتك على الدواء ده وبيرجع زي ما كان (بعد إعادة فتح اللعبة).', () => {
    delete ED[F.id]; st(KE, ED); const x = document.getElementById('dlg'); if (x) x.remove(); toast('اتمسح التعديل، افتح اللعبة من جديد'); }, 'نعم، رجّع');

  // ---------- حذف ----------
  const casesUsing = id => { let n = 0; try { (typeof pool !== 'undefined' ? pool : cases).forEach(p => { const a = Array.isArray(p.correct) ? p.correct : [p.correct]; if (a.indexOf(id) >= 0) n++; }); } catch (e) { } return n; };
  DE.del = id => {
    if (isCustom(id) && window.DB && DB.del) return DB.del(id);
    const d = findDrug(id); if (!d) return;
    const n = casesUsing(id);
    ask2('🗑', 'حذف ' + d.name + ' ' + strOf(d), 'بيختفي من الأرفف والمخزون.' + (n ? ' ⚠️ ' + n + ' حالة جوابها الصحيح الدواء ده، فما ح تقدر تتحل لو اتحذف.' : '') + ' تقدر ترجّعه من «المحذوفة».', () => {
      const o = Object.assign({}, d); delete o.img; DEL[id] = o; st(KD, DEL);
      const i = drugs.findIndex(x => x.id === id); if (i >= 0) drugs.splice(i, 1);
      if (s && s.cart) delete s.cart[id];
      save(); refresh(); DE.list(lastQ);
    }, 'نعم، احذف');
  };
  DE.restore = id => {
    const o = DEL[id]; if (!o) return; delete DEL[id]; st(KD, DEL);
    if (!findDrug(id)) { if (G.stock && id in G.stock) o.stock = G.stock[id]; drugs.push(o); if (ED[id]) applyEdit(o, ED[id]); else o.img = art(o); }
    save(); toast('✅ رجع ' + o.name); DE.list(lastQ);
  };

  // ---------- شاشة إدارة الأدوية ----------
  let lastQ = '';
  const bar = t => '<div class="cb-top"><button class="alt" onclick="home()">‹</button><b>' + t + '</b></div>';
  DE.list = (q, keepFocus) => {
    lastQ = q = q || '';
    const x = document.getElementById('dlg'); if (x) x.remove();
    const inv0 = document.getElementById('inv'); if (inv0) inv0.remove();
    const qq = q.trim().toLowerCase();
    const arr = drugs.filter(d => !qq || (d.name + ' ' + strOf(d) + ' ' + (d.use || '')).toLowerCase().indexOf(qq) >= 0);
    const dels = Object.keys(DEL);
    show('<div class="screen cb">' + bar('✏️ إدارة الأدوية (' + drugs.length + ')') + '<div class="cb-body">' +
      '<input id="deq" type="search" placeholder="🔍 دوّر باسم الدواء أو الاستعمال" value="' + E(q) + '" oninput="DE.list(this.value,1)">' +
      (arr.map(d => '<div class="cb-sec" style="display:flex;align-items:center;gap:8px"><img alt="" src="' + E(art(d)) + '" style="width:46px;height:46px;object-fit:contain;border-radius:10px;background:#f6f3fd">' +
        '<div style="flex:1;min-width:0"><b>' + E(d.name) + ' ' + E(strOf(d)) + '</b><small style="display:block;color:#6f64a0">' + E(d.form || '') + (d.custom ? ' • مضاف' : '') + (ED[d.id] ? ' • معدّل' : '') + ' • ' + d.price + ' ج.س • ' + d.stock + ' علبة</small></div>' +
        '<button class="alt" style="width:auto;padding:6px 10px;font-size:12px" onclick="DE.edit(\'' + d.id + '\')">✏️</button>' +
        '<button style="width:auto;padding:6px 10px;font-size:12px;background:#fee2e2;color:#be123c" onclick="DE.del(\'' + d.id + '\')">🗑</button></div>').join('') || '<div class="cb-sec">ما في نتيجة.</div>') +
      (dels.length ? '<div class="cb-sec"><h4>🔄 المحذوفة (' + dels.length + ')</h4>' + dels.map(id => '<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="flex:1">' + E(DEL[id].name) + ' ' + E(strOf(DEL[id])) + '</span><button class="alt" style="width:auto;padding:6px 10px;font-size:12px" onclick="DE.restore(\'' + id + '\')">رجّعه</button></div>').join('') + '</div>' : '') +
      '<button onclick="DB.new()">➕ إضافة دواء جديد</button></div></div>');
    if (keepFocus) { const i = document.getElementById('deq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  };

  // ---------- أزرار الدخول: شاشة الأدوية + ⚙️ الإعدادات ----------
  const _inv = inv;
  inv = function () {
    _inv.apply(this, arguments);
    const top = document.querySelector('#inv .iv-top');
    if (top && !top.querySelector('.de-b')) {
      const b = document.createElement('button'); b.className = 'alt de-b'; b.textContent = '✏️ تعديل'; b.style.marginInlineStart = 'auto'; b.style.marginInlineEnd = '6px';
      b.onclick = () => DE.list('');
      top.insertBefore(b, top.lastElementChild);
    }
  };
  const _set = settings;
  settings = function () {
    _set.apply(this, arguments);
    const m = document.querySelector('#dlg .cb-menu'); if (!m || m.querySelector('.de-mb')) return;
    const b = document.createElement('button'); b.className = 'alt de-mb'; b.textContent = '✏️ تعديل وحذف الأدوية'; b.onclick = () => DE.list('');
    const t = [...m.children].find(x => /إضافة دواء|DB\.new/.test((x.getAttribute('onclick') || '') + x.textContent));
    t ? t.insertAdjacentElement('afterend', b) : m.insertBefore(b, m.firstChild);
  };
})();
