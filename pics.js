// pics.js — صور علب الأدوية + اسم الشركة + شارات الحمل/الأطفال. يُحمَّل في آخر الملفات
// ضع صورة حقيقية باسم d_<id>.jpg (مثال: d_para.jpg) بجانب index.html وستحل محل الرسم تلقائياً
(function () {
  drugs.forEach(d => { d.str = d.str || d.strength || ''; d.strength = d.strength || d.str || ''; });
  // ===== اسم الشركة: عدّله حسب ما عندك فعلاً في الصيدلية (القيم هنا تجريبية) =====
  const CO_DEFAULT = ['Amipharma', 'Elnile Pharma', 'Medical Union Pharma', 'Khartoum Pharma'];
  const CO = {                      // الاسم بأحرف صغيرة : الشركة
    paracetamol: 'Amipharma', ibuprofen: 'Elnile Pharma', diclofenac: 'Medical Union Pharma',
    aspirin: 'Elnile Pharma', omeprazole: 'Amipharma', amoxicillin: 'Medical Union Pharma'
  };
  // ===== تقييم الحمل والأطفال (أولي: يحتاج مراجعتك) =====
  // [regex على الاسم+التركيز, حمل s/c/a, نص الأطفال, ملاحظة]
  const META = [
    [/clav/,            's', 'بالوزن',            'مقبول في الحمل'],
    [/amoxicillin/,     's', 'بالوزن',            'مقبول في الحمل'],
    [/paracetamol/,     's', 'بالوزن',            'الخيار الأول في الحمل والأطفال'],
    [/ibuprofen/,       'a', '+3 شهور',           'تجنب في الحمل خاصة الثلث الأخير'],
    [/diclofenac/,      'a', 'ليس للأطفال',       'تجنب في الحمل'],
    [/aspirin/,         'a', 'ممنوع تحت 16 سنة',  'خطر متلازمة راي للأطفال'],
    [/omeprazole/,      'c', '',                  'يُستعمل بحذر'],
    [/al\/mg|antacid/,  's', '',                  'مقبول نسبياً'],
    [/cipro/,           'a', 'ليس للأطفال عادة',  'تجنب في الحمل'],
    [/metronidazole/,   'c', '',                  'يتجنب في الثلث الأول غالباً'],
    [/artemether/,      'c', '',                  'حسب الثلث: استشارة'],
    [/pseudoephedrine/, 'a', 'ليس للصغار',        'تجنب في الحمل وضغط الدم'],
    [/saline/,          's', 'آمن',               ''],
    [/loratadine/,      's', '+2 سنة',            'قليل النعاس'],
    [/cetirizine/,      's', '+6 شهور (شراب)',    'قد يسبب نعاساً'],
    [/chlorphen/,       'c', 'تجنب تحت سنتين',    'مسبب للنعاس'],
    [/\bors\b/,         's', 'آمن',               ''],
    [/zinc/,            's', 'للأطفال',           ''],
    [/loperamide/,      'c', '+2 سنة فقط',        'ليس للأطفال الصغار'],
    [/albendazole/,     'a', '+2 سنة',            'تجنب في الحمل'],
    [/folic/,           's', '',                  'مهم في الحمل'],
    [/iron|ferrous/,    's', '',                  ''],
    [/calcium/,         's', '',                  ''],
    [/vitamin d/,       's', 'للرضع',             ''],
    [/simethicone/,     's', 'للرضع',             ''],
    [/nystatin/,        's', 'للرضع',             ''],
    [/dextro/,          'c', '+6 سنوات',          ''],
    [/clotrimazole/,    's', '',                  'موضعي'],
    [/hydrocortisone/,  'c', '',                  'موضعي بحذر']
  ];
  const PG = { s: ['🤰 آمن نسبياً', '#1f7a58'], c: ['🤰 بحذر', '#c2680a'], a: ['🤰 تجنّب', '#c4264b'] };

  function metaOf(d) {
    const t = (d.name + ' ' + d.str).toLowerCase();
    const m = META.find(x => x[0].test(t));
    let h = 0; for (const ch of d.name) h = (h * 31 + ch.charCodeAt(0)) % 997;
    const co = d.co || CO[d.name.toLowerCase()] || CO_DEFAULT[h % CO_DEFAULT.length];
    return { co, pg: d.pg || (m && m[1]), kid: d.kid != null ? d.kid : (m && m[2]) || '', note: m ? m[3] : '' };
  }

  // ===== رسم العلبة =====
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function art(d) {
    const c = d.color || '#7650cf';
    const n = esc(d.name.split('/')[0].slice(0, 12)), s = esc(String(d.str).slice(0, 12));
    const f = d.form || '';
    const defs = '<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e4e0f1"/></linearGradient></defs>';
    let b;
    if (/شراب|معلق/.test(f)) {
      b = `<rect x="22" y="6" width="16" height="9" rx="2" fill="#374151"/><rect x="24" y="14" width="12" height="5" fill="#cbd5e1"/>
        <rect x="14" y="19" width="32" height="36" rx="6" fill="${c}" opacity=".85"/><rect x="14" y="19" width="32" height="36" rx="6" fill="none" stroke="#0003"/>
        <rect x="17" y="27" width="26" height="20" rx="2" fill="url(#g)"/><rect x="17" y="27" width="26" height="5" fill="${c}"/>
        <text x="30" y="39" font-size="4.6" text-anchor="middle" font-weight="700" fill="#222">${n}</text><text x="30" y="44.5" font-size="4" text-anchor="middle" fill="#555">${s}</text>`;
    } else if (/نقط/.test(f)) {
      b = `<rect x="26" y="3" width="8" height="10" rx="3" fill="#111827"/><rect x="24" y="12" width="12" height="6" fill="#e5e7eb"/>
        <rect x="18" y="18" width="24" height="38" rx="5" fill="${c}" opacity=".85"/><rect x="20" y="28" width="20" height="20" rx="2" fill="url(#g)"/>
        <text x="30" y="37" font-size="4" text-anchor="middle" font-weight="700" fill="#222">${n}</text><text x="30" y="43" font-size="3.6" text-anchor="middle" fill="#555">${s}</text>`;
    } else if (/كريم/.test(f)) {
      b = `<polygon points="12,22 48,22 48,42 12,42" fill="url(#g)" stroke="#0003"/><rect x="6" y="22" width="6" height="20" fill="#9ca3af"/><rect x="12" y="22" width="36" height="7" fill="${c}"/><rect x="48" y="26" width="8" height="12" rx="2" fill="#f3f4f6" stroke="#0003"/>
        <text x="30" y="36" font-size="4.6" text-anchor="middle" font-weight="700" fill="#222">${n}</text><text x="30" y="40.5" font-size="3.8" text-anchor="middle" fill="#555">${s}</text>`;
    } else if (/أكياس/.test(f)) {
      b = `<path d="M12 12h36v38H12z" fill="url(#g)" stroke="#0003"/><path d="M12 12l3 -2 3 2 3 -2 3 2 3 -2 3 2 3 -2 3 2 3 -2 3 2 3 -2 3 2" fill="none" stroke="#0003"/><rect x="12" y="20" width="36" height="9" fill="${c}"/>
        <text x="30" y="26.5" font-size="5" text-anchor="middle" font-weight="700" fill="#fff">${n}</text><text x="30" y="40" font-size="4.4" text-anchor="middle" fill="#555">${s}</text>`;
    } else if (/بخاخ/.test(f)) {
      b = `<rect x="26" y="4" width="8" height="8" rx="2" fill="#374151"/><rect x="28" y="11" width="4" height="6" fill="#9ca3af"/><rect x="19" y="17" width="22" height="38" rx="6" fill="url(#g)" stroke="#0003"/><rect x="19" y="25" width="22" height="9" fill="${c}"/>
        <text x="30" y="31.5" font-size="4" text-anchor="middle" font-weight="700" fill="#fff">${n}</text><text x="30" y="43" font-size="3.8" text-anchor="middle" fill="#555">${s}</text>`;
    } else {
      b = `<rect x="6" y="38" width="22" height="16" rx="2" fill="#e5e7eb" stroke="#0003"/>` +
        [0, 1, 2].map(i => `<circle cx="${12 + i * 7}" cy="43" r="2.4" fill="#fff" stroke="#0004"/><circle cx="${12 + i * 7}" cy="50" r="2.4" fill="#fff" stroke="#0004"/>`).join('') +
        `<rect x="14" y="10" width="40" height="38" rx="3" fill="url(#g)" stroke="#0003"/><polygon points="54,10 58,13 58,45 54,48" fill="#0002"/>
        <rect x="14" y="10" width="40" height="11" rx="3" fill="${c}"/><rect x="14" y="17" width="40" height="4" fill="${c}"/>
        <text x="34" y="18" font-size="5.2" text-anchor="middle" font-weight="700" fill="#fff">${n}</text>
        <text x="34" y="33" font-size="5" text-anchor="middle" font-weight="700" fill="#333">${s}</text><text x="34" y="41" font-size="3.8" text-anchor="middle" fill="#666">${esc(f)}</text>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60">${defs}${b}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const PH = {};                                   // الصور الحقيقية المتوفرة
  const pic = d => PH[d.id] ? 'd_' + d.id + '.jpg' : art(d);

  // ===== الإضافة على الشاشات تلقائياً =====
    // ===== الإضافة على الشاشات تلقائياً =====
  // اسم قصير للبطاقة: أول كلمة، والمركّبات تُختصر (Amox/Clav) وما زاد عن 11 حرف يُقطع بنقاط
  const ABBR = { amoxicillin: 'Amox', clavulanate: 'Clav', chlorpheniramine: 'Chlorphen', hydroxide: 'Hydrox' };
  function shortName(d) {
    let n = d.name.split('/').map(p => { p = p.trim().split(' ')[0]; return ABBR[p.toLowerCase()] || p; }).join('/');
    return n.length > 11 ? n.slice(0, 10) + '…' : n;
  }
  function shortStr(d) {
    const s = String(d.str).replace(/\s+/g, ' ').trim();
    return s.length > 11 ? s.slice(0, 10) + '…' : s;
  }
  const norm = t => t.replace(/\s+/g, ' ').trim();
  const byKey = () => { const m = {}; drugs.forEach(d => { m[norm(d.name + ' ' + d.str)] = d; }); return m; };

  function findCard(el) {                       // أقرب أب فيه خلفية وحواف دائرية = الكرت
    let p = el.parentElement;
    for (let i = 0; p && i < 6; i++, p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.borderRadius !== '0px' && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && p.offsetHeight > 50) return p;
    }
    return el.parentElement;
  }

  function decorate() {
    const m = byKey();
    document.querySelectorAll('#app *, body > *').forEach(el => {
      if (el.children.length || el.dataset.px || /^(SCRIPT|STYLE|IMG)$/.test(el.tagName)) return;
      const t = norm(el.textContent);
      const d = m[t] || Object.keys(m).filter(k => t.startsWith(k) && t.length <= k.length + 12).map(k => m[k])[0];
      if (!d) return;
      el.dataset.px = 1;
      const card = findCard(el);
      if (!card || card.querySelector(':scope > .pxt')) return;
      const x = metaOf(d), p = x.pg && PG[x.pg];

      // البطاقة على الجانب (مكان الدائرة)
      card.classList.add('pxcard');
      const tile = document.createElement('div'); tile.className = 'pxt'; tile.dir = 'ltr';
       tile.innerHTML = '<img alt="" data-id="' + d.id + '" src="' + pic(d) + '">';
      card.appendChild(tile);

      // سطر الشركة والشارات تحت اسم الدواء
      const s = document.createElement('small'); s.className = 'pxc';
      s.innerHTML = '<span class="pxco">🏭 ' + esc(x.co) + '</span>' +
        (p || x.kid ? '<span class="pxb">' + (p ? '<u style="color:' + p[1] + '">' + p[0] + '</u>' : '') + (x.kid ? '<u>👶 ' + esc(x.kid) + '</u>' : '') + '</span>' : '');
      el.after(s);
    });
  }

  const st = document.createElement('style');
    st.textContent =
    ':root{--px:clamp(60px,17vw,96px)}' +
    '.pxcard{position:relative!important;padding-left:calc(var(--px) + 18px)!important;min-height:calc(var(--px) + 16px)}' +
    '.pxt{position:absolute;left:8px;top:50%;transform:translateY(-50%);width:var(--px);padding:3px;border-radius:12px;background:#fff;border:1.5px solid #e0d8f5;box-shadow:0 1px 4px #4c2a9222;overflow:hidden;pointer-events:none}' +
    '.pxt img{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:#f6f3fd;border-radius:9px}' +
    '.pxt i{display:block;font-style:normal;font-size:9.5px;line-height:1.2;color:#6f64a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pxc{display:block;font-size:10px;color:#6f64a0;margin-top:2px;line-height:1.5;max-width:100%}' +
    '.pxco{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.pxb u{text-decoration:none;font-weight:bold;margin-left:8px;white-space:nowrap}';
  document.head.appendChild(st);

  let tm; new MutationObserver(() => { cancelAnimationFrame(tm); tm = requestAnimationFrame(decorate); })
    .observe(document.body, { childList: true, subtree: true });
  decorate();
  drugs.forEach(d => { const i = new Image(); i.onload = () => { PH[d.id] = 1; document.querySelectorAll('.pxt img[data-id="' + d.id + '"]').forEach(e => e.src = 'd_' + d.id + '.jpg'); }; i.src = 'd_' + d.id + '.jpg'; });
  window.metaOf = metaOf; window.drugArt = pic;
})();
