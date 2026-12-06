// ===== tutorial.js: توجيهات اللعب (يُحمّل بعد home.js ولا يعدّل فيه شي) =====
document.head.insertAdjacentHTML('beforeend', '<style>.tut p{line-height:1.8;font-size:14px;color:#3b2f66}.tut-dots{display:flex;justify-content:center;gap:6px;margin:0 0 14px}.tut-dots i{width:8px;height:8px;border-radius:50%;background:#d9cff7}.tut-dots i.on{background:#5b34ad;width:20px;border-radius:5px}</style>');

const TUT = [
  ['👋', 'أهلاً بيك في Pharmacy Legends', 'إنت الصيدلاني. مرضى بيجوك بشكاوى مختلفة، ومهمتك تخدمهم <b>بأمان وبسرعة</b> وتبني سمعة صيدليتك.'],
  ['👥', 'اختار مريض', 'اضغط على أي مريض في قائمة <b>المنتظرون</b>.<br>🔴 عاجل &nbsp; 🟠 متوسط &nbsp; 🟢 عادي<br>ابدأ بالعاجل، وإنت اللي بتقرر.'],
  ['💬', 'اسأل قبل ما تصرف', 'اسأل المريض عن المدة والأعراض الخطرة والأمراض والحساسية والحمل والأدوية. <b>الأسئلة المهمة</b> بتدّيك درجات أكتر.'],
  ['💊', 'اختار الدواء المناسب', 'افتح <b>الأدوية والأرفف</b> وأضف الدواء للسلة ثم اصرفو. وفي حالات الأحسن فيها <b>تحويل للطبيب 🏥</b> بدل الصرف.'],
  ['⏱️', 'الصبر والتحدي', 'في وضع <b>التحدي</b> شريط صبر المريض بينقص، ولو خلص بيمشي وسمعتك بتنزل. وضع <b>التدريب</b> بدون عدّاد، وتقدر تبدّل بينهم في أي وقت.'],
  ['🛡️', 'سلامة المريض أولاً', 'الدواء الخطر أو اللي ما يناسب الحالة بيخصم من <b>سلامة الصرف</b> والسمعة. وكل مريض بتخدمو صح بيجيب لك XP وعملات 🪙.'],
  ['🚀', 'جاهز؟', 'اشتري مخزون من <b>المخزون</b> لو الأدوية قلّت، وتابع التنبيهات 🔔. وتقدر ترجع للتوجيهات بزر ❓ فوق.']
];
let tutI = -1, tutPrev;

function drawTut(i) {
  const old = document.getElementById('dlg'); if (old) old.remove();
  const [ic, t, tx] = TUT[i], last = i === TUT.length - 1;
  const d = document.createElement('div');
  d.id = 'dlg';
  d.innerHTML = `<div class="dl-card tut"><div class="dl-ic">${ic}</div><h3>${t}</h3><p>${tx}</p>
    <div class="tut-dots">${TUT.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="dl-btns">${i ? `<button class="alt" onclick="tutorial(${i - 1})">‹ السابق</button>` : '<button class="alt" onclick="endTut()">تخطي</button>'}
    <button onclick="${last ? 'endTut()' : `tutorial(${i + 1})`}">${last ? '🚀 ابدأ اللعب' : 'التالي ›'}</button></div></div>`;
  app.appendChild(d);
}
function tutorial(i = 0) {
  if (tutI < 0) { tutPrev = G.train; G.train = true; }   // الصبر يقف أثناء الجولة
  tutI = i;
  drawTut(i);
}
function endTut() {
  const d = document.getElementById('dlg'); if (d) d.remove();
  if (tutI >= 0) G.train = tutPrev;
  tutI = -1; G.tut = 1; save();
}

// زر ❓ في الشريط العلوي، وإعادة رسم الجولة لو الشاشة اتحدثت
const _homeT = home;
home = function () {
  _homeT();
  const b = app.querySelector('.h-bar .h-ic');
  if (b) b.insertAdjacentHTML('beforebegin', '<button class="h-ic" onclick="tutorial()">❓</button>');
  if (tutI >= 0) drawTut(tutI);
};
home();
if (!G.tut) tutorial();
