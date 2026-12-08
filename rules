// rules.js — قبول أكثر من دواء وبدائل مقبولة + إصلاح حالات قديمة.
// يُحمَّل بعد home.js (وبعد cases2.js) وقبل tutorial.js
(function () {
  const one = x => (Array.isArray(x) ? x : [x]);
  const key = a => a.slice().sort().join('|');

  // مجموعات الصرف المقبولة للحالة:
  //   correct:"ors"                  دواء واحد
  //   correct:["ors","zincd"]        الاثنان معاً (ولا شيء غيرهما)
  //   alt:["lora"]                   بديل مقبول (دواء واحد يحل محل الأساسي)
  //   ok:[["ors"],["ors","zincd"]]   أي مجموعات إضافية مقبولة
  window.okSets = c => {
    if (c.correct === 'refer') return [];
    const sets = [one(c.correct)];
    (c.ok || []).forEach(x => sets.push(one(x)));
    (c.alt || []).forEach(x => sets.push(one(x)));
    return sets;
  };
  window.isRight = (c, ids) => okSets(c).some(st => key(st) === key(ids));

  const label = id => {
    const d = findDrug(id);
    return d ? d.name + ' ' + (d[window.STR_KEY || 'strength'] || d.strength || d.str || '') : id;
  };

  // ---- الصرف: نفس السلوك القديم لكن يقبل أكثر من دواء ----
  dispense = () => {
    const ids = Object.keys(s.cart);
    s.referred = false; s.step = 0; s.answers = [];
    if (isRight(c, ids)) return counsel();
    ask2('💊', 'صرف العلاج', 'متأكد من صرف الأدوية دي للمريض؟', () => result(), 'نعم، اصرف');
  };

  // ---- النتيجة: نفس الشاشة، مع سطر "الصرف الصحيح" عند الخطأ ----
  result = function (change) {
    const ids = Object.keys(s.cart);
    const dangers = s.referred ? [] : ids.map(id => {
      if (c.danger[id]) return c.danger[id];
      return findDrug(id).rx ? findDrug(id).name + ': لا يصرف بدون وصفة.' : '';
    }).filter(Boolean);
    const right = c.correct === 'refer' ? !!s.referred : !s.referred && isRight(c, ids);
    const keys = c.questions.filter(q => q.key).length;
    const missed = c.questions.filter((q, i) => q.key && !s.asked.includes(i));
    const good = s.answers.filter(Boolean).length;
    const nC = c.counsel.length;
    const score = right ? Math.round((keys ? 40 * (keys - missed.length) / keys : 40) + 30 + (nC ? 30 * good / nC : 30)) : 0;
    const passed = right && !missed.length && good === nC;
    const [icon, title, tone] = dangers.length ? ['⛔', 'اختيار خطر', 'bad'] : !right ? ['❌', 'قرار غير مناسب', 'bad']
      : passed ? ['🏆', 'ممتاز!', 'ok'] : ['⚠️', 'يحتاج مراجعة', 'mid'];

    G.xp += score;
    G.day.scores.push(score);
    G.day.unsafe = (G.day.unsafe || 0) + (dangers.length ? 1 : 0);
    G.rep = clamp(repPct() + (dangers.length ? -8 : passed ? 2 : right ? 0 : -3));
    const k = cases.indexOf(c); if (k >= 0) cases.splice(k, 1);
    G.idx = 0;
    const done = c, wrong = done.counsel.filter((q, i) => s.answers[i] === false);
    const expect = done.correct === 'refer' ? 'تحويل المريض للطبيب' : one(done.correct).map(label).join(' + ');
    s = null;
    save();
    const end = !cases.length && spawned >= DAY_N;
    const det = (missed.length ? `<p><b>أسئلة فاتتك:</b><br>${missed.map(q => '• ' + q.ask).join('<br>')}</p>` : '') +
      wrong.map(q => `<p>${q.q}<br><b>الصحيح:</b> ${q.options[q.answer]}</p>`).join('') +
      `<p><small>📚 المرجع: ${done.source || 'يُضاف بعد مراجعة الصيدلاني'}</small></p>`;
    show(`<div class="screen rs"><div class="rs-body">
    <div class="rs-hero ${tone}"><div class="rs-ic">${icon}</div><h2>${title}</h2>
      <div class="rs-pt">${avatar(done)}<span>${done.name} • ${done.title}</span></div>
      <div class="rs-chips"><span>⭐ +${score} XP</span><span>🛡️ ${dangers.length ? 'غير آمن' : 'آمن'}</span>${change !== undefined ? `<span>💵 الباقي ${change} ج.س</span>` : ''}</div></div>
    ${dangers.map(d => `<div class="rs-warn">⚠️ ${d}</div>`).join('')}
    ${right ? '' : `<div class="rs-why">✅ الصحيح: ${expect}</div>`}
    <div class="rs-why">💡 ${done.explain}</div>
    ${missed.length || wrong.length ? `<details class="rs-det"><summary>📋 ليش؟ التفاصيل</summary>${det}</details>` : ''}
  </div><div class="rs-foot"><button class="rs-next ${end ? 'orange' : ''}" onclick="${end ? 'report()' : 'home()'}">${end ? '🌙 نهاية اليوم ›' : '👥 المنتظرون ›'}</button></div></div>`);
  };

  // ---- إصلاح حالات قديمة (في قوالب الحالات pool) ----
  pool.forEach(p => {
    // منى (سائقة): اللوراتادين بديل مقبول للسيتريزين (قليل النعاس)
    if (p.correct === 'cet') p.alt = (p.alt || []).concat('lora');
    // ياسر (3 سنوات، 14 كجم): شراب باراسيتامول بدل أقراص 500 مجم
    if (p.name === 'ياسر' && p.correct === 'para') {
      p.correct = 'parasyr';
      p.alt = ['ibusyr'];
      p.danger = Object.assign({}, p.danger, { para: 'أقراص 500 مجم غير مناسبة لطفل عمره 3 سنوات: يلزم شراب بجرعة حسب الوزن.' });
      p.explain = 'حمى طفل بدون علامات خطر: شراب باراسيتامول بجرعة حسب الوزن مناسب (ويمكن شراب إيبوبروفين)، وتتجنب الأسبرين وأقراص الكبار.';
    }
  });
})(); 
