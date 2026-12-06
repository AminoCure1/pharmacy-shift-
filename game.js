let s = null, c = null;

function start() {
  if (G.idx >= cases.length) return report();
  if (!s) {
    c = cases[G.idx];
    s = { asked: [], cart: {}, step: 0, answers: [] };
  }
  interview();
}

const bubble = (face, text, me = '') =>
  `<div class="msg ${me}"><span class="face">${face}</span><p>${text}</p></div>`;

function interview() {
  show(head('مقابلة المريض') +
    card(`<span class="face">${c.face}</span> <b>${c.name}</b> - ${c.age} سنة`) +
    bubble(c.face, c.opening) +
    s.asked.map(i => bubble('👨🏾‍⚕️', c.questions[i].ask, 'me') + bubble(c.face, c.questions[i].reply)).join('') +
    '<b>خيارات سريعة:</b><div class="chips">' +
    c.questions.map((q, i) => s.asked.includes(i) ? '' : btn(q.ask, `ask(${i})`, 'alt')).join('') +
    '</div>' + btn('💊 رف الأدوية', 'shelves()', 'orange') +
    btn('🏥 تحويل للطبيب', 'refer()', 'alt'));
}

function ask(i) {
  s.asked.push(i);
  interview();
  window.scrollTo(0, document.body.scrollHeight);
}

function refer() {
  if (!confirm('متأكد من تحويل المريض؟')) return;
  s.referred = true;
  c.correct === 'refer' ? counsel() : result();
}

function counsel() {
  const q = c.counsel[s.step];
  const order = q.options.map((_, i) => i).sort(() => Math.random() - 0.5);
  show(head('إرشاد المريض') + card('<b>' + q.q + '</b>') +
    order.map(i => btn(q.options[i], `answer(${i})`, 'alt')).join(''));
}

function answer(i) {
  s.answers.push(i === c.counsel[s.step].answer);
  s.step++;
  if (s.step < c.counsel.length) counsel();
  else s.referred ? result() : bill();
}

function result(change) {
  const ids = Object.keys(s.cart);
  const dangers = s.referred ? [] : ids.map(id => {
    if (c.danger[id]) return c.danger[id];
    return findDrug(id).rx ? findDrug(id).name + ': لا يصرف بدون وصفة.' : '';
  }).filter(Boolean);
  const right = c.correct === 'refer' ? !!s.referred
    : !s.referred && ids.length === 1 && ids[0] === c.correct;
  const keys = c.questions.filter(q => q.key).length;
  const missed = c.questions.filter((q, i) => q.key && !s.asked.includes(i));
  const good = s.answers.filter(Boolean).length;
  const score = right
    ? Math.round(40 * (keys - missed.length) / keys + 30 + 30 * good / c.counsel.length) : 0;
  const passed = right && !missed.length && good === c.counsel.length;
  const title = dangers.length ? '⛔ اختيار خطر' : !right ? '❌ قرار غير مناسب'
    : passed ? '🏆 ممتاز' : '⚠️ يحتاج مراجعة';

  const html = head('نتيجة الحالة') +
    card(`<h2>${title}</h2>🛡️ سلامة الصرف: ${dangers.length ? 'غير آمن' : 'آمن'}<br>⭐ +${score} XP`, passed ? 'good' : dangers.length ? 'bad' : 'warn') +
    dangers.map(d => card(d, 'bad')).join('') +
    (change !== undefined ? card(`الباقي للمريض: ${change} ج.س`) : '') +
    (missed.length ? card('<b>أسئلة فاتتك:</b><br>' + missed.map(q => '• ' + q.ask).join('<br>'), 'warn') : '') +
    c.counsel.map((q, i) => s.answers[i] === false ? card(`${q.q}<br>الصحيح: ${q.options[q.answer]}`, 'warn') : '').join('') +
    card(c.explain + '<br><small>📚 المرجع: ' + (c.source || 'يُضاف بعد مراجعة الصيدلاني') + '</small>');

  G.xp += score;
  G.day.scores.push(score);
  G.day.unsafe = (G.day.unsafe || 0) + (dangers.length ? 1 : 0);
  G.rep = Math.max(0, Math.min(100, repPct() + (dangers.length ? -8 : passed ? 2 : right ? 0 : -3)));
  G.idx++;
  s = null;
  save();
  show(html + (G.idx < cases.length
    ? btn('المريض التالي', 'start()') : btn('نهاية اليوم', 'report()')) +
    btn('العودة للصيدلية', 'home()', 'alt'));
}
