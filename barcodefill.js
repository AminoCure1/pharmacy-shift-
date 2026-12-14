// ===== barcode.js: مسح الباركود (كاميرا/صورة/كتابة) وتعبئة بيانات الدواء تلقائياً. يُحمّل بعد fridge.js =====
(function () {
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '#bcs{position:fixed;inset:0;z-index:200;background:#000;display:flex;flex-direction:column;direction:rtl}#bcs video{flex:1;min-height:0;width:100%;object-fit:cover}' +
    '#bcs .bt{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:10px 12px;color:#fff;background:#0008}#bcs .bt button{width:auto;padding:6px 14px}' +
    '#bcs .fr{position:absolute;left:10%;right:10%;top:38%;height:22%;border:3px solid #4ade80;border-radius:14px;box-shadow:0 0 0 999px #0005}' +
    '#bcs .ht{position:absolute;bottom:calc(20px + env(safe-area-inset-bottom,0px));left:0;right:0;text-align:center;color:#fff;font-size:13px;padding:0 16px}' +
    '.bc-tools{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;font-size:12px;align-items:center}.bc-tools button{width:auto;min-height:0;padding:4px 10px;font-size:12px}' +
    '</style>');

  const KEY = 'pl_bc', FORMS = ['أقراص', 'كبسولات', 'شراب', 'معلق', 'نقط', 'حقن', 'كريم', 'مرهم', 'بخاخ', 'تحاميل', 'أكياس', 'غسول'];
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  let map = ld(), last = '';
  const sv = () => { try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) { toast('الذاكرة ممتلئة'); } };
  const norm = c => {
    c = String(c || '').trim();
    let m = /^\(?01\)?(\d{14})/.exec(c.replace(/[^\d()]/g, '')) || (c.length >= 16 && /^01\d{14}/.test(c) ? [0, c.slice(2, 16)] : null);   // GS1 DataMatrix
    c = m ? m[1] : c.replace(/\D/g, '');
    if (c.length === 14 && c[0] === '0') c = c.slice(1);
    if (c.length === 12) c = '0' + c;
    return c;
  };

  function scan(cb) {
        if (window.BARCODE && BARCODE.open) return BARCODE.open(cb);
    const fail = () => toast('المتصفح لا يدعم قراءة الباركود: اكتب الرقم يدوياً');
    if (!('BarcodeDetector' in window)) return fail();
    const det = new BarcodeDetector();
    const photo = () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment');
      i.onchange = async () => { try { const bm = await createImageBitmap(i.files[0]); const r = await det.detect(bm); r.length ? cb(r[0].rawValue) : toast('لم أجد باركود في الصورة'); } catch (e) { toast('تعذّرت قراءة الصورة'); } };
      i.click();
    };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return photo();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } }).then(stream => {
      const o = document.createElement('div'); o.id = 'bcs';
      o.innerHTML = '<video playsinline muted></video><div class="fr"></div><div class="bt"><b>📷 وجّه الكاميرا للباركود</b><button class="alt">✕</button></div><div class="ht">ثبّت الباركود داخل الإطار الأخضر</div>';
      document.body.appendChild(o);
      const v = o.querySelector('video'); v.srcObject = stream; v.play();
      let on = true;
      const stop = () => { on = false; stream.getTracks().forEach(t => t.stop()); o.remove(); };
      o.querySelector('button').onclick = stop;
      (async function loop() {
        while (on) {
          try { const r = await det.detect(v); if (r.length) { const x = r[0].rawValue; stop(); cb(x); return; } } catch (e) { }
          await new Promise(r => setTimeout(r, 220));
        }
      })();
    }).catch(() => { toast('الكاميرا غير متاحة: التقط صورة للباركود'); photo(); });
  }

  function apply(raw, inp) {
    const code = norm(raw); if (!code) return;
    last = code; if (DB.d) DB.d.barcode = code; if (inp) inp.value = code;
    const r = map[code];
    if (!r || !DB.d) return toast('📝 باركود جديد: املأ البيانات مرة واحدة وسيُحفظ للمرات القادمة');
    ['name', 'str', 'use', 'dose', 'co', 'cat', 'pg', 'kid', 'price', 'cost', 'color'].forEach(k => { if (r[k] !== undefined && r[k] !== '') DB.d[k] = r[k]; });
    DB.d.rx = !!r.rx; DB.d.fridge = !!r.fridge;
    toast('✅ تعبئة تلقائية: ' + r.name);
    DB.form(FORMS.includes(r.form) ? r.form : DB.d.form);   // يعيد رسم النموذج
  }

  function attach() {
    const f = document.querySelector('.cb-body input[placeholder*="الرقم"]'); if (!f || f.dataset.bc) return; f.dataset.bc = 1;
    if (!f.value && last) f.value = last;
    let btn = f.parentElement.querySelector('button');
    if (btn) { const n = btn.cloneNode(true); n.removeAttribute('onclick'); btn.replaceWith(n); n.type = 'button'; n.onclick = e => { e.preventDefault(); scan(c => apply(c, f)); }; }
    let tm; f.addEventListener('input', () => { last = f.value; if (DB.d) DB.d.barcode = f.value; clearTimeout(tm); tm = setTimeout(() => { const c = norm(f.value); if (c.length >= 8 && map[c]) apply(c, f); }, 500); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); apply(f.value, f); } });
    const tools = document.createElement('div'); tools.className = 'bc-tools';
    tools.innerHTML = '<span>📚 ' + Object.keys(map).length + ' باركود محفوظ</span><button class="alt" type="button">📥 استيراد قائمة (CSV / JSON)</button>';
    tools.querySelector('button').onclick = () => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.csv,.json,.txt';
      i.onchange = () => { const fr = new FileReader(); fr.onload = () => { const n = imp(String(fr.result)); toast('📥 تم استيراد ' + n + ' دواء'); tools.firstChild.textContent = '📚 ' + Object.keys(map).length + ' باركود محفوظ'; }; fr.readAsText(i.files[0], 'utf-8'); };
      i.click();
    };
    (f.parentElement.nextElementSibling && f.parentElement.nextElementSibling.tagName === 'P' ? f.parentElement.nextElementSibling : f.parentElement).insertAdjacentElement('afterend', tools);
  }

  // استيراد: CSV بعناوين barcode,name,strength,form,use,dose,company,price,cost  أو JSON مصفوفة بنفس الأسماء
  function imp(txt) {
    let rows = [];
    try { const j = JSON.parse(txt); rows = Array.isArray(j) ? j : Object.entries(j).map(([k, v]) => Object.assign({ barcode: k }, v)); }
    catch (e) {
      const ls = txt.replace(/^﻿/, '').split(/\r?\n/).filter(x => x.trim()), sep = ls[0].includes('\t') ? '\t' : (ls[0].includes(';') ? ';' : ',');
      const h = ls[0].split(sep).map(x => x.trim().toLowerCase());
      rows = ls.slice(1).map(l => { const c = l.split(sep).map(x => x.trim().replace(/^"|"$/g, '')); const o = {}; h.forEach((k, i) => o[k] = c[i]); return o; });
    }
    let n = 0;
    rows.forEach(o => {
      const code = norm(o.barcode || o.code || o.gtin), name = o.name || o.nameen || o['الاسم'];
      if (!code || !name) return;
      map[code] = { name: String(name), str: o.strength || o.str || o['التركيز'] || '', form: o.form || o['الشكل'] || 'أقراص', use: o.use || o['الاستعمال'] || '', dose: o.dose || '', co: o.company || o.co || o['الشركة'] || '', price: o.price || '', cost: o.cost || '', cat: o.cat || o.shelf || 'pain', rx: /^(1|true|yes|rx|نعم)$/i.test(String(o.rx || '')), fridge: /^(1|true|yes|نعم)$/i.test(String(o.fridge || '')) };
      n++;
    });
    sv(); return n;
  }

  const _new = DB.new, _edit = DB.edit, _save = DB.save;
  DB.new = function () { last = ''; _new.apply(this, arguments); };
  DB.edit = function () { last = ''; _edit.apply(this, arguments); };
  DB.save = function () {
    const d = DB.d, code = norm(last || (d && d.barcode)), ok = d && d.name && d.name.trim() && d.str && d.str.trim() && +d.price > 0 && d.cost !== '' && +d.cost >= 0;
    _save.apply(this, arguments);
    if (ok && code.length >= 8) {
      map[code] = { name: d.name.trim(), str: d.str.trim(), form: d.form, use: d.use, dose: d.dose, co: d.co, cat: d.cat, pg: d.pg, kid: d.kid, price: d.price, cost: d.cost, color: d.color, rx: !!d.rx, fridge: !!d.fridge };
      sv(); last = '';
    }
  };
  new MutationObserver(() => requestAnimationFrame(attach)).observe(document.body, { childList: true, subtree: true });
})();
