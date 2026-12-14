// ===== patientphotos.js: صور المرضى من عندك + برومبت لتوليد صورة واقعية فريدة لكل مريض + منع التكرار. يُحمّل بعد casebuilder.js وبعد builder.js (آخر الملفات) =====
(function () {
  const KEY = 'pl_ph';
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  let PH = load();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(PH)); return true; } catch (e) { toast('الذاكرة ممتلئة: احذف بعض الصور'); return false; } };
  const keyOf = p => String(p.name || '').trim() + '|' + String(p.title || '').trim();
  const closeDlg = () => { const x = document.getElementById('dlg'); if (x) x.remove(); };

  // ---- 1) الصورة تظهر في كل مكان (القائمة، المقابلة، النتيجة...) ----
  const _av = avatar;
  avatar = function (p) {
    const e = p && PH[keyOf(p)];
    return e ? '<span class="ph"><img src="' + e.u + '" alt=""></span>' : _av(p);
  };

  // ---- 2) معالجة الصورة: قص مربع + تصغير + بصمة لمنع التكرار ----
  function proc(file, cb) {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const s = Math.min(im.width, im.height), sx = (im.width - s) / 2, sy = im.height > im.width ? (im.height - s) * 0.2 : 0;   // القص من الأعلى للوجوه
        const cv = document.createElement('canvas'); cv.width = cv.height = 256;
        cv.getContext('2d').drawImage(im, sx, sy, s, s, 0, 0, 256, 256);
        const sm = document.createElement('canvas'); sm.width = sm.height = 8;
        const g = sm.getContext('2d'); g.drawImage(cv, 0, 0, 8, 8);
        const px = g.getImageData(0, 0, 8, 8).data, v = [];
        for (let i = 0; i < 64; i++) v.push(0.3 * px[i * 4] + 0.59 * px[i * 4 + 1] + 0.11 * px[i * 4 + 2]);
        const avg = v.reduce((a, b) => a + b, 0) / 64;
        let h = ''; for (let i = 0; i < 64; i += 4) h += ((v[i] > avg ? 8 : 0) + (v[i + 1] > avg ? 4 : 0) + (v[i + 2] > avg ? 2 : 0) + (v[i + 3] > avg ? 1 : 0)).toString(16);
        cb({ u: cv.toDataURL('image/jpeg', 0.78), h });
      };
      im.onerror = () => toast('تعذّر فتح الصورة');
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  const ham = (a, b) => { let n = 0; for (let i = 0; i < 16; i++) { let x = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (x) { n += x & 1; x >>= 1; } } return n; };
  const dupOf = (h, selfKey) => Object.keys(PH).find(k => k !== selfKey && PH[k].h && ham(PH[k].h, h) <= 5);
  const nameOf = k => k.split('|').join(' • ');

  // يتأكد من عدم التكرار ثم يسلّم النتيجة
  function accept(res, selfKey, done) {
    const d = dupOf(res.h, selfKey);
    if (!d) return done(res);
    ask2('⚠️', 'صورة مكررة؟', 'هذه الصورة تشبه جداً صورة «' + nameOf(d) + '». كل مريض لازم يكون له وجه مختلف.', () => done(res), 'احفظها رغم ذلك');
  }

  // ---- 3) مولّد البرومبت: كل مريض يطلع له وصف مختلف ----
  const SKIN = ['deep dark brown skin', 'dark brown skin', 'medium-dark brown skin', 'warm brown skin', 'rich ebony skin', 'chestnut brown skin', 'light-to-medium brown skin'];
  const CLOTH = {
    m: ['white jalabiya and a white imama turban', 'white jalabiya and a white skullcap', 'light blue button-up shirt', 'grey polo shirt', 'plain white thobe', 'casual striped shirt', 'beige work shirt', 'plain dark t-shirt'],
    f: ['a colorful Sudanese tobe draped over the head and shoulders', 'a plain black hijab', 'a dark green hijab', 'a patterned purple headscarf', 'a mustard-yellow hijab', 'a white tobe with a thin embroidered edge', 'a maroon headscarf', 'a light blue hijab and a cardigan'],
    b: ['a school uniform shirt', 'a striped T-shirt', 'a small white jalabiya', 'a red hoodie', 'a green football shirt', 'a plain blue T-shirt', 'a checked shirt', 'a yellow T-shirt'],
    g: ['a pink dress', 'braided hair with colorful hair ties and a yellow dress', 'a school pinafore', 'a small flowered headscarf', 'a purple dress', 'a white blouse with a ribbon', 'a red dress', 'a light green top']
  };
  const FEAT = {
    m: ['short curly hair', 'a short trimmed beard', 'thin-framed glasses', 'a light mustache', 'a shaved head', 'a round face', 'a narrow face with high cheekbones', 'a small mole on the cheek', 'thick eyebrows'],
    f: ['a round face', 'a narrow face with high cheekbones', 'thin-framed glasses', 'a small mole on the cheek', 'thick eyebrows', 'a tiny gold nose stud', 'long eyelashes', 'dimples', 'subtle freckles'],
    c: ['round chubby cheeks', 'a gap between the front teeth', 'big expressive eyes', 'short cropped hair', 'curly hair', 'dimples', 'messy hair', 'a small scar on the chin', 'long eyelashes']
  };
  const BG = ['inside a small neighbourhood pharmacy, shelves softly blurred', 'a pharmacy counter in warm light', 'a bright street outside a pharmacy with soft bokeh', 'a plain soft light-grey wall', 'a waiting area with soft daylight'];
  const EXPR = [
    [/صداع/, 'holding a hand to the forehead, eyes squeezed in pain'], [/كح/, 'coughing into a fist, tired eyes'], [/حرقة|معد|حموضة/, 'a hand on the upper stomach, uncomfortable grimace'],
    [/حمى|سخون/, 'flushed face, glassy tired eyes, looks feverish'], [/إسهال|امساك|إمساك|مغص|بطن/, 'a hand on the abdomen, uneasy expression'],
    [/زكام|أنف|رشح|عطس|حساس/, 'red nose, watery eyes, holding a tissue'], [/حلق|بلع/, 'a hand on the throat, wincing'], [/ألم|وجع/, 'a pained, worried expression'],
    [/حكة|حكّة|طفح|جلد/, 'scratching the arm, irritated expression'], [/قمل/, 'scratching the head, embarrassed expression'], [/ظهر|مفاصل|ركبة/, 'a hand on the lower back, wincing slightly']
  ];
  const ST = { skin: 3, cloth: 3, feat: 2, bg: 3 };   // خطوات أولية مع الأطوال (7,8,9,5): كل رقم مريض يعطي تركيبة مختلفة حتى 2520 حالة
  function prompt(p, idx) {
    const face = String(p.face || ''), has = a => a.some(x => face.includes(x));
    const age = +p.age || 30, kid = age <= 12;
    let sex = has(['👩', '🧕', '👵', '👧', '🤰']) ? 'f' : (has(['👨', '👴', '👦']) ? 'm' : (idx % 2 ? 'f' : 'm'));
    const grp = kid ? (sex === 'f' ? 'g' : 'b') : sex, ft = kid ? FEAT.c : FEAT[sex];
    const pick = (arr, k) => arr[(idx * ST[k] + (k === 'cloth' ? 1 : 0)) % arr.length];
    let who;
    if (age < 1) who = 'a Sudanese baby ' + (sex === 'f' ? 'girl' : 'boy') + ' about ' + Math.max(1, Math.round(age * 12)) + ' months old';
    else if (kid) who = 'a Sudanese ' + (sex === 'f' ? 'girl' : 'boy') + ' aged ' + Math.round(age);
    else if (age >= 60) who = 'an elderly Sudanese ' + (sex === 'f' ? 'woman' : 'man') + ' aged about ' + Math.round(age) + ', with natural wrinkles' + (sex === 'm' ? ' and grey stubble' : '');
    else who = 'a Sudanese ' + (sex === 'f' ? 'woman' : 'man') + ' aged about ' + Math.round(age);
    if (/🤰/.test(face)) who += ', visibly pregnant';
    const ex = (EXPR.find(e => e[0].test(p.title || '')) || [0, 'a tired, slightly worried expression'])[1];
    const cl = pick(CLOTH[grp], 'cloth');
    return 'Realistic candid photograph of ' + who + ', ' + pick(SKIN, 'skin') + ', ' + pick(ft, 'feat') + ', wearing ' + cl + '. Expression: ' + ex + '. Setting: ' + pick(BG, 'bg') +
      '. Natural lighting, 85mm portrait lens, shallow depth of field, sharp focus on the face, head-and-shoulders framing, face centered, square 1:1, photorealistic, authentic skin texture. No text, no watermark, no logo, no extra people.';
  }

  // ---- التنسيق ----
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.pp-row{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:8px;margin-bottom:8px;box-shadow:0 2px 8px #4c2a9218}' +
    '.pp-row .ph{width:54px!important;height:54px!important;border-radius:14px!important}.pp-row>div{flex:1;min-width:0}.pp-row small{display:block;color:#6f64a0}' +
    '.pp-row button{width:auto;min-height:0;padding:6px 9px;font-size:12px}.pp-row .ok{color:#217a60;font-weight:bold}' +
    '.pp-sec .pv{width:96px;height:96px;object-fit:cover;border-radius:16px;border:2px solid #d9cff7;display:block;margin:6px 0}' +
    '#pp{position:fixed;inset:0;z-index:300;background:#24184acc;display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl}' +
    '#pp .c{background:#fff;border-radius:20px;padding:14px;width:min(100%,520px);max-height:100%;overflow:auto;display:flex;flex-direction:column;gap:8px}' +
    '#pp textarea{width:100%;min-height:180px;direction:ltr;text-align:left;font-size:13px;line-height:1.5;border:1px solid #c9b8f2;border-radius:12px;padding:8px}' +
    '</style>');

  function copy(t, ta) {
    const ok = () => toast('📋 تم النسخ');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => { ta.select(); document.execCommand('copy'); ok(); });
    else { ta.select(); document.execCommand('copy'); ok(); }
  }
  function showPrompt(title, text) {
    const o = document.getElementById('pp'); if (o) o.remove();
    const d = document.createElement('div'); d.id = 'pp';
    d.innerHTML = '<div class="c"><b>' + E(title) + '</b><small style="color:#6f64a0">انسخ النص والصقه في مولّد الصور (ChatGPT / Gemini / Midjourney...). كل مريض له وصف مختلف.</small><textarea readonly></textarea>' +
      '<button id="ppc">📋 نسخ</button><button class="alt" id="ppx">إغلاق</button></div>';
    document.body.appendChild(d);
    const ta = d.querySelector('textarea'); ta.value = text;
    d.querySelector('#ppc').onclick = () => copy(text, ta);
    d.querySelector('#ppx').onclick = () => d.remove();
    d.onclick = e => { if (e.target === d) d.remove(); };
  }

  // ---- 4) شاشة «صور المرضى» (كل الحالات) ----
  const PP = window.PP = {};
  PP.list = () => {
    closeDlg();
    const n = pool.filter(c => PH[keyOf(c)]).length;
    show('<div class="screen cb"><div class="cb-top"><button class="alt" onclick="home()">‹</button><b>🖼️ صور المرضى (' + n + '/' + pool.length + ')</b></div><div class="cb-body">' +
      '<div class="cb-sec"><p class="cb-h">ارفع صورة واقعية لكل مريض. اللعبة تقصّها مربعة وتصغّرها، وتحذّرك لو الصورة تشبه صورة مريض آخر.</p>' +
      '<button style="margin-top:8px" onclick="PP.bulk()">🪄 نسخ برومبتات كل الحالات اللي بدون صورة</button></div>' +
      '<div class="cb-sec"><h4>🎲 مولّد برومبت لأي مريض</h4><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><select id="gs" style="padding:8px;border:1px solid #c9b8f2;border-radius:12px"><option value="m">رجل</option><option value="f">امرأة</option><option value="b">ولد</option><option value="g">بنت</option></select>' +
      '<input id="ga" type="number" inputmode="numeric" value="30" placeholder="العمر"></div><input id="gt" placeholder="الشكوى (مثال: صداع)" style="margin-top:8px">' +
      '<button style="margin-top:8px" onclick="PP.gen()">🎲 برومبت جديد (لا يتكرر أبداً)</button></div>' +
      pool.map((c, i) => '<div class="pp-row">' + avatar(c) + '<div><b>' + E(c.name) + '</b><small>' + E(c.title) + ' • ' + E(c.age) + ' سنة' + (PH[keyOf(c)] ? ' • <span class="ok">✅ لها صورة</span>' : '') + '</small></div>' +
        '<button class="alt" onclick="PP.up(' + i + ')">📸</button><button class="alt" onclick="PP.pr(' + i + ')">🪄</button>' +
        (PH[keyOf(c)] ? '<button style="background:#fee2e2;color:#be123c" onclick="PP.del(' + i + ')">🗑</button>' : '') + '</div>').join('') +
      '</div></div>');
  };
  PP.up = i => {
    const c = pool[i], k = keyOf(c), inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => { if (inp.files[0]) proc(inp.files[0], r => accept(r, k, x => { PH[k] = x; if (persist()) { toast('✅ تم حفظ صورة ' + c.name); PP.list(); } else delete PH[k]; })); };
    inp.click();
  };
  PP.pr = i => showPrompt('🪄 برومبت: ' + pool[i].name + ' (' + pool[i].title + ')', prompt(pool[i], i));
  PP.del = i => { delete PH[keyOf(pool[i])]; persist(); PP.list(); };
  PP.bulk = () => {
    const t = pool.map((c, i) => [c, i]).filter(x => !PH[keyOf(x[0])]).map((x, n) => (n + 1) + ') ' + x[0].name + ' - ' + x[0].title + '\n' + prompt(x[0], x[1])).join('\n\n');
    t ? showPrompt('🪄 برومبتات الحالات بدون صورة', t) : toast('كل الحالات لها صور 👏');
  };

  // مولّد حر: كل ضغطة = برومبت جديد لم يُستعمل من قبل (العدّاد يُحفظ على الجهاز)
  PP.gen = (p) => {
    if (!p) {
      const sx = (document.getElementById('gs') || {}).value || 'm';
      p = { face: { m: '👨', f: '👩', b: '👦', g: '👧' }[sx], age: (document.getElementById('ga') || {}).value || 30, title: (document.getElementById('gt') || {}).value || '' };
    }
    let n = 1000; try { n = (+localStorage.getItem('pl_pn') || 1000) + 1; localStorage.setItem('pl_pn', n); } catch (e) { n = 1000 + Math.floor(Math.random() * 2000); }
    showPrompt('🎲 برومبت جديد رقم ' + (n - 1000), prompt(p, n));
  };

  // ---- 5) داخل نموذج «إضافة حالة» ----
  let pend = null;
  function attach() {
    const f = document.querySelector('.cb-body .cb-faces'); if (!f || document.querySelector('.pp-sec') || !window.CB || !CB.d) return;
    const d = document.createElement('div'); d.className = 'pp-sec';
    d.innerHTML = '<label>📸 صورة المريض (اختيارية، بدل الشكل)</label>' + (pend ? '<img class="pv" src="' + pend.u + '" alt="">' : '') +
      '<input type="file" accept="image/*"><div style="display:flex;gap:6px;margin-top:6px"><button type="button" class="alt" data-a="r">🎲 برومبت جديد</button>' + (pend ? '<button type="button" class="alt" data-a="x" style="background:#fee2e2;color:#be123c">🗑 حذف الصورة</button>' : '') + '</div>' +
      '<p class="cb-h">اكتب الاسم والعمر والشكوى أولاً حتى يطلع البرومبت مناسباً للحالة.</p>';
    f.insertAdjacentElement('afterend', d);
    d.querySelector('input').onchange = e => { const fl = e.target.files[0]; if (fl) proc(fl, r => accept(r, null, x => { pend = x; d.remove(); attach(); })); };
  
    d.querySelector('[data-a=r]').onclick = () => { const o = CB.d; PP.gen({ name: o.name, age: o.age, face: o.face, title: o.title }); };
    const x = d.querySelector('[data-a=x]'); if (x) x.onclick = () => { pend = null; d.remove(); attach(); };
  }
  new MutationObserver(() => requestAnimationFrame(attach)).observe(document.body, { childList: true, subtree: true });

  const cnt = () => { try { return (JSON.parse(localStorage.getItem('pl_custom')) || []).length; } catch (e) { return 0; } };
  const _new = CB.new, _save = CB.save;
  CB.new = function () { pend = null; _new.apply(this, arguments); };
  CB.save = function () {
    const o = CB.d, k = o ? keyOf({ name: o.name, title: o.title }) : '', before = cnt();
    _save.apply(this, arguments);
    if (pend && k && cnt() > before) { PH[k] = pend; pend = null; persist(); }
  };

  })();
