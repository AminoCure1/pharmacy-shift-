
// ===== Pharmacy Legends: home.js (نسخة 3) =====
addEventListener('error', e => {
  if (/ResizeObserver/.test(e.message || '')) return;
  const b = document.createElement('div');
  b.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#e11d48;color:#fff;padding:6px;font-size:12px;z-index:99;direction:ltr';
  b.textContent = '⚠ ' + e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')';
  document.body.appendChild(b);
});

document.head.insertAdjacentHTML('beforeend', `<style>
.h-wc{cursor:pointer}
.h-wc:active{background:#e6dcfb}
.urg{display:inline-block;font-size:10px;font-weight:bold;border-radius:8px;padding:0 6px;color:#fff}
.u3{background:#e11d48}
.u2{background:#ee7d14}
.u1{background:#2f9e78}

/* إشعارات Pharmacy Shift */
#toast{
  position:fixed;
  top:calc(12px + env(safe-area-inset-top,0px));
  left:50%;
  transform:translate(-50%,-18px);
  width:min(92%,360px);
  box-sizing:border-box;
  z-index:9999;
  display:flex;
  align-items:center;
  gap:12px;
  padding:12px 15px;
  border-radius:18px;
  background:#fff;
  color:#24184a;
  box-shadow:0 8px 28px #160b3b35;
  border:1px solid #eee7ff;
  direction:rtl;
  opacity:0;
  visibility:hidden;
  transition:opacity .25s,transform .25s,visibility .25s;
  font-family:system-ui,sans-serif;
  pointer-events:none;
}
#toast.show{
  opacity:1;
  visibility:visible;
  transform:translate(-50%,0);
}
#toast .t-ic{
  width:43px;
  height:43px;
  flex:none;
  border-radius:14px;
  display:grid;
  place-items:center;
  font-size:23px;
  background:#f1edfc;
}
#toast .t-content{
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:3px;
}
#toast .t-title{
  font-size:11px;
  font-weight:800;
  color:#786a9f;
}
#toast .t-msg{
  font-size:13px;
  font-weight:700;
  line-height:1.5;
  overflow-wrap:anywhere;
}
#toast.patient-leave{border-right:5px solid #e54868}
#toast.patient-leave .t-ic{background:#ffe8ed}
#toast.rep-arrive,#toast.rep-return{border-right:5px solid #269b75}
#toast.rep-arrive .t-ic,#toast.rep-return .t-ic{background:#e4f7ef}
#toast.rep-leave{border-right:5px solid #e58a35}
#toast.rep-leave .t-ic{background:#fff1df}
</style>`);

document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="responsive.css?v=5">');

(() => {
  const m = document.querySelector('meta[name=viewport]');
  if (m && !/viewport-fit/.test(m.content)) m.content += ',viewport-fit=cover';
})();

function fitUI() {
  const W = innerWidth, H = innerHeight, wide = W / H >= 1.2;
  const z = Math.max(1, Math.min(4, W / (wide ? 900 : 440), H / (wide ? 440 : 640)));
  const r = document.documentElement;
  r.classList.toggle('wide', wide);
  r.style.setProperty('--z', z);
  r.style.setProperty('--ew', W / z + 'px');
  r.style.setProperty('--eh', H / z + 'px');
}
addEventListener('resize', fitUI);
fitUI();

// ===== نظام الإشعارات الجديد =====
function toast(t, type = 'normal') {
  let e = document.getElementById('toast');

  if (!e) {
    e = document.createElement('div');
    e.id = 'toast';
    document.body.appendChild(e);
  }

  const styles = {
    'patient-leave': ['😤', 'مريض غادر الصيدلية'],
    'rep-arrive': ['🤝', 'وصول مندوب جديد'],
    'rep-return': ['↩️', 'عودة المندوب'],
    'rep-leave': ['🚶', 'مغادرة المندوب'],
    'rep': ['💼', 'إشعار المندوب'],
    'normal': ['🔔', 'تنبيه']
  };

  const [icon, title] = styles[type] || styles.normal;

  e.className = type;
  e.classList.remove('show');
  e.replaceChildren();

  const ic = document.createElement('span');
  ic.className = 't-ic';
  ic.textContent = icon;

  const content = document.createElement('span');
  content.className = 't-content';

  const heading = document.createElement('span');
  heading.className = 't-title';
  heading.textContent = title;

  const msg = document.createElement('span');
  msg.className = 't-msg';
  msg.textContent = t;

  content.append(heading, msg);
  e.append(ic, content);

  requestAnimationFrame(() => e.classList.add('show'));

  clearTimeout(toast.t);
  toast.t = setTimeout(() => {
    e.classList.remove('show');
  }, 2800);
}

// ---- أدوية وحالات جديدة ----
drugs.push(
  {id:"ors",name:"ORS",strength:"كيس",use:"أملاح إماهة فموية",price:400,cost:250,stock:20,color:"#0d9488",img:""},
  {id:"lop",name:"Loperamide",strength:"2 mg",use:"مضاد إسهال",price:900,cost:650,stock:10,color:"#9333ea",img:""},
  {id:"cet",name:"Cetirizine",strength:"10 mg",use:"مضاد هيستامين",price:700,cost:500,stock:15,color:"#16a34a",img:""}
);
drugs.forEach(d => { if (d.id in G.stock) d.stock = G.stock[d.id]; });

const NEW = [
{name:"أحمد", age:5, face:"👦🏾", title:"إسهال", urg:2,
 opening:"ولدي عنده إسهال من البارح وما داير يأكل.",
 questions:[
  {ask:"الإسهال كم مرة وبدا متين؟",reply:"حوالي 6 مرات من البارح.",key:true},
  {ask:"في دم في البراز أو حمى عالية؟",reply:"لا، حرارتو خفيفة بس.",key:true},
  {ask:"بشرب ويبول عادي؟",reply:"بشرب شوية وبوله قليل.",key:true},
  {ask:"في قيء كتير؟",reply:"مرتين بس.",key:false}],
 correct:"ors",
 danger:{lop:"اللوبراميد غير مناسب للأطفال الصغار."},
 counsel:[
  {q:"أهم علاج؟",options:["أملاح الإماهة ORS مع السوائل بعد كل إسهال","قطع الشرب","مضاد حيوي"],answer:0},
  {q:"متين نروح الطبيب؟",options:["لو ظهر دم أو رفض الشرب أو خمول شديد","ما في داعي أبداً","بعد أسبوعين"],answer:0}],
 explain:"إسهال حاد عند طفل: التعويض بالسوائل وORS هو الأساس، ومضادات الإسهال غير مناسبة للصغار."},
{name:"منى", age:24, face:"👩🏾", title:"حساسية", urg:1,
 opening:"عطاس وحكة في عيني من الصباح.",
 questions:[
  {ask:"في ضيق نفس أو ربو أو تورم في الوجه؟",reply:"لا، بس عطاس ودموع.",key:true},
  {ask:"حامل أو مرضعة؟",reply:"لا.",key:true},
  {ask:"بتاخدي أدوية أو عندك أمراض؟",reply:"لا.",key:true},
  {ask:"شغلك بيحتاج تركيز أو سواقة؟",reply:"أيوه، بسوق كل يوم.",key:false}],
 correct:"cet",
 danger:{pseudo:"مزيل الاحتقان لا يعالج الحساسية وقد يسبب خفقاناً وأرقاً."},
 counsel:[
  {q:"الجرعة؟",options:["حبة واحدة مرة في اليوم","4 حبات","حبة كل ساعة"],answer:0},
  {q:"أهم تنبيه؟",options:["قد يسبب نعاساً خفيفاً، انتبهي عند السواقة","يسبب أرقاً شديداً","لا آثار جانبية أبداً"],answer:0}],
 explain:"حساسية موسمية خفيفة بدون علامات خطر: مضاد هيستامين مثل السيتريزين مناسب."},
{name:"الأستاذ كمال", age:55, face:"👨🏾‍🦳", title:"ألم صدر", urg:3,
 opening:"يا دكتور حارقني صدري، داير حاجة للحموضة.",
 questions:[
  {ask:"الحرقة متين وبعد الأكل؟",reply:"بدت من ساعة وأنا ماسك صدري.",key:true},
  {ask:"الألم بينتشر لليد أو الفك؟",reply:"أيوه، لليد الشمال، ومعاه عرق.",key:true},
  {ask:"في ضيق نفس أو دوخة؟",reply:"أيوه، نفسي تقيل.",key:true},
  {ask:"عندك ضغط أو سكر؟",reply:"ضغط وسكر.",key:false}],
 correct:"refer",
 danger:{},
 counsel:[
  {q:"تقول ليهو شنو؟",options:["حالة طارئة، روح الطوارئ فوراً ولا تسوق بنفسك","خد مضاد حموضة وارتاح","نام وتصبح أحسن"],answer:0},
  {q:"في الأثناء؟",options:["أجلسه وأطلب الإسعاف وما أتركه وحده","أرسله البيت","أديه شاي"],answer:0}],
 explain:"ألم صدر ينتشر لليد مع عرق وضيق نفس قد يكون جلطة قلبية: تحويل فوري، وليس مضاد حموضة."},
{name:"هاشم", age:35, face:"🧔🏾", title:"حرقة معدة", urg:1,
 opening:"يا دكتور عندي حرقة في المعدة بعد الأكل، داير دواء.",
 questions:[
  {ask:"الحرقة متين وبتزيد متين؟",reply:"من أسبوعين، بعد الوجبات الدسمة.",key:true},
  {ask:"في قيء دم، براز أسود، صعوبة بلع أو نقص وزن؟",reply:"لا، ما في حاجة من دي.",key:true},
  {ask:"في ألم في الصدر أو ضيق نفس؟",reply:"لا.",key:true},
  {ask:"بتاخد مسكنات أو أدوية تانية؟",reply:"لا.",key:true},
  {ask:"بتشرب قهوة كتير؟",reply:"أيوه، كتير.",key:false}],
 correct:"ome",
 danger:{asa:"الأسبرين بيهيج المعدة ويزيد الحرقة.",ibu:"NSAIDs بتهيج المعدة وبتزيد الحرقة.",diclo:"NSAIDs بتهيج المعدة وبتزيد الحرقة."},
 counsel:[
  {q:"متين ياخد الأوميبرازول؟",options:["حبة قبل الفطور بنصف ساعة","بعد النوم مباشرة","4 حبات في اليوم"],answer:0},
  {q:"نصيحة مع الدواء؟",options:["يقلل القهوة والوجبات الدسمة، ويراجع الطبيب لو استمرت الأعراض","يأكل وجبة كبيرة قبل النوم","ما في داعي لتغيير شي"],answer:0}],
 explain:"حرقة بسيطة بدون علامات إنذار: مثبط مضخة البروتون مناسب، وتتجنب المسكنات من نوع NSAIDs."},
{name:"رحاب", age:29, face:"🤰🏾", title:"ألم ظهر", urg:2,
 opening:"ظهري واجعني جداً من رفع حاجات تقيلة.",
 questions:[
  {ask:"الألم متين وفين بالضبط؟",reply:"من البارح في أسفل الظهر، بيزيد بالحركة.",key:true},
  {ask:"في خدر، ضعف في الرجلين أو مشاكل في البول؟",reply:"لا.",key:true},
  {ask:"حامل أو مرضعة؟",reply:"أيوه، حامل في الشهر السابع.",key:true},
  {ask:"عندك أمراض أو حساسية من دواء؟",reply:"لا.",key:true}],
 correct:"para",
 danger:{ibu:"NSAIDs تتجنب في الحمل خصوصاً الشهور الأخيرة.",diclo:"NSAIDs تتجنب في الحمل خصوصاً الشهور الأخيرة.",asa:"الأسبرين غير مناسب للحامل بدون إشراف الطبيب."},
 counsel:[
  {q:"أقصى جرعة باراسيتامول في اليوم؟",options:["4 جرام (8 أقراص)","8 جرام","ما في حد"],answer:0},
  {q:"نصيحة إضافية؟",options:["كمادات دافئة وراحة، وتراجع الطبيب لو ظهر خدر أو ضعف أو استمر الألم","حمل تقيل لتقوية الظهر","ما في داعي لأي احتياط"],answer:0}],
 explain:"ألم ظهر ميكانيكي في الحمل: الباراسيتامول هو الخيار الآمن، وتتجنب NSAIDs."},
{name:"ياسر", age:3, face:"👶🏾", title:"حمى طفل", urg:3,
 opening:"ولدي حرارتو عالية من الصباح وما قادر ينوم.",
 questions:[
  {ask:"الحرارة كم وبدت متين؟",reply:"39 من الصباح.",key:true},
  {ask:"في تشنجات، طفح، تيبس رقبة أو خمول شديد؟",reply:"لا، لسه بلعب شوية.",key:true},
  {ask:"بشرب ويبول عادي؟",reply:"أيوه.",key:true},
  {ask:"وزنو كم وعندو حساسية من دواء؟",reply:"14 كيلو، وما عندو حساسية.",key:true}],
 correct:"para",
 danger:{asa:"الأسبرين ممنوع للأطفال (خطر متلازمة راي).",diclo:"أقراص الديكلوفيناك 50 مجم غير مناسبة لطفل عمره 3 سنوات."},
 counsel:[
  {q:"الجرعة بتتحسب كيف؟",options:["حسب وزن الطفل","نفس جرعة الكبار","قرصين كل ساعة"],answer:0},
  {q:"متين نروح الطبيب فوراً؟",options:["لو ظهر تشنج أو طفح أو خمول شديد أو استمرت الحمى أكتر من 3 أيام","لما تنزل الحرارة","ما في داعي أبداً"],answer:0}],
 explain:"حمى طفل بدون علامات خطر: الباراسيتامول بجرعة حسب الوزن مناسب، وتتجنب الأسبرين."},
{name:"فاطمة", age:45, face:"👩🏾", title:"عطش وتبول", urg:2,
 opening:"يا دكتور عطشانة طول اليوم وبمشي الحمام كتير، داير فيتامين.",
 questions:[
  {ask:"من متين وبتشربي كم؟",reply:"من شهر، وبشرب كتير وما بروي.",key:true},
  {ask:"في نقص وزن أو تعب غير عادي؟",reply:"أيوه، وزني نقص ومتعبة.",key:true},
  {ask:"في زغللة أو جروح ما بتلتئم؟",reply:"أيوه، نظري مزغلل.",key:true},
  {ask:"في قريب عندو السكري؟",reply:"أمي عندها سكري.",key:false}],
 correct:"refer",
 danger:{},
 counsel:[
  {q:"تقولي ليها شنو؟",options:["محتاجة فحص سكر في الدم عند الطبيب قريباً","تاخد فيتامينات وبتتحسن","تشرب ماء أقل"],answer:0},
  {q:"نصيحة لحدي الفحص؟",options:["تقلل السكريات والمشروبات الغازية ولا تتأخر في الفحص","تاكل سكريات أكتر","تتجاهل الأعراض"],answer:0}],
 explain:"عطش وتبول متكرر مع نقص وزن وزغللة يوحي بالسكري: تحويل للطبيب لفحص السكر."},
{name:"خالد", age:30, face:"👨🏾‍💼", title:"نزلة برد", urg:1,
 opening:"عندي برد وحرارة خفيفة، أديني مضاد حيوي يعالجني بسرعة.",
 questions:[
  {ask:"الأعراض من متين؟",reply:"من يومين، زكام وعطاس وكحة خفيفة.",key:true},
  {ask:"في حمى عالية، ضيق نفس أو ألم صدر؟",reply:"حمى خفيفة بس، وما في ضيق نفس.",key:true},
  {ask:"البلغم لونو شنو؟",reply:"أبيض شفاف.",key:false},
  {ask:"عندك أمراض مزمنة أو حساسية دواء؟",reply:"لا.",key:true}],
 correct:"para",
 danger:{amox:"المضاد الحيوي لا يعالج الفيروسات ولا يصرف بدون وصفة."},
 counsel:[
  {q:"ليه ما بنصرف مضاد حيوي؟",options:["البرد سببو فيروس والمضاد الحيوي ما بنفعو","لأنو غالي","لأنو بيسبب أرق"],answer:0},
  {q:"نصيحة؟",options:["راحة وسوائل، ويراجع الطبيب لو استمرت الأعراض أكتر من أسبوع أو ساءت","يجرب أي مضاد حيوي في البيت","يمتنع عن الشرب"],answer:0}],
 explain:"نزلة برد فيروسية: علاج الأعراض بالباراسيتامول والراحة، والمضاد الحيوي غير مفيد ولا يصرف بدون وصفة."
}
];

// ---- الطابور ----
const pool = cases.splice(0).concat(NEW);
const URG = { 'صداع': 1, 'كحة': 2, 'انسداد أنف': 1 };
const WAIT = { 1: 170, 2: 110, 3: 70 };
const DAY_N = 8;
let spawned = 0, uid = 0, bag = [], showAll = false;
const clamp = v => Math.max(0, Math.min(100, v));

function spawn() {
  if (spawned >= DAY_N) return false;
  if (!bag.length) bag = pool.map((_, k) => k).sort(() => Math.random() - 0.5);
  const i = bag.pop();
  const p = JSON.parse(JSON.stringify(pool[i]));
  p.tpl = i; p.id = ++uid; p.pat = 100; p.urg = p.urg || URG[p.title] || 1;
  cases.push(p); spawned++;
  return true;
}
function fill() { while (cases.length < 3 && spawn()); }

function phx(i) {
  const x = ['jpg', 'png', 'webp', 'jpeg'], k = +i.dataset.k + 1;
  if (k < x.length) { i.dataset.k = k; i.src = 'p' + i.dataset.n + '.' + x[k]; } else i.remove();
}
avatar = p => `<span class="ph"><span>${p.face}</span><img data-n="${p.tpl + 1}" data-k="0" src="p${p.tpl + 1}.jpg" alt="" onerror="phx(this)"></span>`;

const lvl = () => Math.floor(G.xp / 200) + 1;
const repPct = () => G.rep == null ? 80 : G.rep;
const safetyPct = () => {
  const n = G.day.scores.length;
  return n ? Math.round(100 * (n - (G.day.unsafe || 0)) / n) : 100;
};
const bar = p => G.train ? '' : `<div class="h-pb"><i data-p="${p.id}" style="width:${p.pat}%"></i></div>`;
const wc = (p, i) => `<div class="h-wc" onclick="choose(${i})">${avatar(p)}<div><b>${p.name}</b><small>${p.title}</small>
  <span class="urg u${p.urg}">${['', '🟢 عادي', '🟠 متوسط', '🔴 عاجل'][p.urg]}</span>${bar(p)}</div></div>`;

function setMode(t) { G.train = t; save(); home(); }
function toggleAll() { showAll = !showAll; home(); }

document.head.insertAdjacentHTML('beforeend', '<style>.h-seg{display:grid;grid-template-columns:1fr 1fr;margin:0 8px;background:#e3dcf8;border-radius:14px;padding:3px}.h-seg button{background:transparent;color:#5b34ad;border-radius:11px;padding:5px 4px;font-size:13px;line-height:1.25;box-shadow:none}.h-seg button.on{background:linear-gradient(135deg,#7650cf,#4c2a92);color:#fff;box-shadow:0 2px 6px #4c2a9244}.h-seg small{display:block;font-size:10px;font-weight:normal;opacity:.85}.h-all{display:block;width:calc(100% - 12px);margin:0 6px 6px;background:#ede7ff;color:#5b34ad;font-size:12px}</style>');

function choose(i) {
  if (s) return toast('خلّص المريض الحالي أولاً');
  cases.unshift(cases.splice(i, 1)[0]);
  start();
}

document.head.insertAdjacentHTML('beforeend', '<style>.rs{direction:rtl;background:#f1edfc}.rs-body{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;width:100%;max-width:560px;margin:0 auto}.rs-hero{border-radius:20px;padding:16px 12px;text-align:center;color:#fff;box-shadow:0 4px 14px #4c2a9233}.rs-hero.ok{background:linear-gradient(135deg,#45b592,#217a60)}.rs-hero.mid{background:linear-gradient(135deg,#ffad3d,#e9760f)}.rs-hero.bad{background:linear-gradient(135deg,#f0506e,#b91c3c)}.rs-ic{font-size:44px;line-height:1.1}.rs-hero h2{font-size:20px;margin:4px 0 8px}.rs-pt{display:inline-flex;align-items:center;gap:8px;background:#ffffff26;border-radius:14px;padding:4px 10px;font-size:13px}.rs-chips{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:10px}.rs-chips span{background:#ffffff33;border-radius:12px;padding:3px 10px;font-weight:bold;font-size:13px}.rs-warn{background:#fee2e2;color:#9f1239;border:1px solid #fecaca;border-radius:14px;padding:10px;font-size:13px}.rs-why{background:#fff;border-radius:14px;padding:10px 12px;font-size:13px;box-shadow:0 2px 8px #4c2a9218}.rs-det{background:#fff;border-radius:14px;padding:8px 12px;font-size:13px}.rs-det summary{font-weight:bold;color:#5b34ad;cursor:pointer}.rs-det p{margin:6px 0}.rs-foot{width:100%;max-width:560px;margin:0 auto;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px))}.rs-next{padding:12px;font-size:15px;border-radius:14px}#dlg{position:absolute;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:#24184a99;padding:20px}.dl-card{background:#fff;border-radius:20px;padding:18px 16px;max-width:340px;width:100%;text-align:center;box-shadow:0 10px 30px #0005;animation:dlpop .18s ease}@keyframes dlpop{from{transform:scale(.92);opacity:0}to{transform:none;opacity:1}}.dl-ic{font-size:38px;line-height:1.1}.dl-card h3{margin:6px 0 4px;color:#4c2a92}.dl-card p{color:#5d5580;font-size:13px;margin-bottom:14px}.dl-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px}</style>');

function result(change) {
  const ids = Object.keys(s.cart);
  const dangers = s.referred ? [] : ids.map(id => {
    if (c.danger[id]) return c.danger[id];
    return findDrug(id).rx ? findDrug(id).name + ': لا يصرف بدون وصفة.' : '';
  }).filter(Boolean);
  const right = c.correct === 'refer' ? !!s.referred : !s.referred && ids.length === 1 && ids[0] === c.correct;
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
    <div class="rs-why">💡 ${done.explain}</div>
    ${missed.length || wrong.length ? `<details class="rs-det"><summary>📋 ليش؟ التفاصيل</summary>${det}</details>` : ''}
  </div><div class="rs-foot"><button class="rs-next ${end ? 'orange' : ''}" onclick="${end ? 'report()' : 'home()'}">${end ? '🌙 نهاية اليوم ›' : '👥 المنتظرون ›'}</button></div></div>`);
}

const _nextDay = nextDay;
nextDay = function () { _nextDay(); spawned = 0; fill(); home(); };

// ===== قسم عن المطور: ثابت =====
document.head.insertAdjacentHTML('beforeend', `<style>
.dev-card{background:#fff;border-radius:22px;padding:22px 18px;width:100%;max-width:340px;text-align:center;box-shadow:0 10px 30px #0005;animation:dlpop .18s ease}
.dev-photo{width:120px;height:120px;margin:0 auto 12px;border-radius:50%;overflow:hidden;background:#eee8fc;border:4px solid #d8c9f5;display:flex;align-items:center;justify-content:center}
.dev-photo img{width:100%;height:100%;object-fit:cover}
.dev-name{font-size:21px;font-weight:bold;color:#4c2a92;margin:8px 0}
.dev-bio{font-size:13px;color:#655b83;line-height:1.8;margin:6px 0 16px}
.dev-close{width:100%;border-radius:12px;padding:10px}
.h-about{font-size:16px!important}
</style>`);

function aboutDeveloper() {
  const old = document.getElementById('dlg');
  if (old) old.remove();

  const d = document.createElement('div');
  d.id = 'dlg';
  d.innerHTML = `
    <div class="dev-card">
      <div class="dev-photo">
        <img src="developer.jpg" alt="Amino Cure"
          onerror="this.style.display='none';this.parentElement.innerHTML='👨‍💻';this.parentElement.style.fontSize='55px'">
      </div>
      <div class="dev-name">Amino Cure</div>
      <div class="dev-bio">مطور تطبيق Pharmacy Shift</div>
      <button class="dev-close" onclick="document.getElementById('dlg')?.remove()">إغلاق</button>
    </div>`;
  app.appendChild(d);
  d.onclick = e => { if (e.target === d) d.remove(); };
}

home = function () {
  const list = cases.map((p, i) => [p, i]).filter(([p]) => !(s && p === c));
  const done = !list.length && spawned >= DAY_N && !s;
  const alertsN = lowStock().length;
  const lim = document.documentElement.classList.contains('wide') ? 6 : 4;
  const shown = showAll ? list : list.slice(0, lim);
  const now = s
    ? `<div class="h-card"><div class="h-mode"><span>🟢 مريض قيد الخدمة</span></div>
        <div class="h-cur">${avatar(c)}<div><h3>${c.name} - ${c.age} سنة</h3><p>"${c.opening}"</p></div></div>
        <button class="h-go" onclick="start()">💬 متابعة المحادثة ‹</button></div>`
    : done ? `<div class="h-card"><div class="h-mode"><span>👏 خلصت مرضى اليوم</span></div>
        <button class="h-go" onclick="report()">🌙 نهاية اليوم</button></div>` : '';

  show(`<div class="screen h-home">
    <div class="h-bar"><b class="h-name">Pharmacy Legends</b>
      <span class="h-lv">Lv.${lvl()}</span><span class="h-chip">⭐ ${G.xp}</span><span class="h-chip">🪙 ${G.coins}</span>
      <button class="h-ic h-about" onclick="aboutDeveloper()" title="عن المطور">👨‍💻</button>
      <button class="h-ic" onclick="settings()">⚙️</button></div>
    <div class="h-scene"><img src="pharmacy.jpg" alt="" onerror="this.remove()">
      <div class="h-lvcard"><div>المستوى: ${lvl()}</div>
        <div class="h-xp"><i style="width:${(G.xp % 200) / 2}%"></i></div>
        <div>🙂 السمعة <b>${repPct()}%</b></div></div></div>
    <div class="h-stats">
      <div class="h-st main"><span>🛡️ سلامة الصرف</span><b>${safetyPct()}%</b></div>
      <div class="h-st"><span>👥 تمت خدمتهم</span><b>${G.day.scores.length}/${DAY_N}</b></div>
      <div class="h-st"><span>😤 غادروا</span><b>${G.day.left || 0}</b></div>
    </div>
    <div class="h-seg"><button class="${G.train ? 'on' : ''}" onclick="setMode(true)">🎓 تدريب<small>بدون عدّاد صبر</small></button>
      <button class="${G.train ? '' : 'on'}" onclick="setMode(false)">⏱️ تحدي<small>المرضى يغادرون لو تأخرت</small></button></div>
    ${now}
    <div class="h-wbox"><div class="h-wt">👥 المنتظرون (${list.length}) - اضغط على مريض لتخدمه</div>
      <div class="h-wgrid">${shown.map(([p, i]) => wc(p, i)).join('') || '<div>لا أحد الآن</div>'}</div>
      ${list.length > lim ? `<button class="h-all" onclick="toggleAll()">${showAll ? 'عرض أقل ▲' : 'عرض الكل (' + list.length + ') ▼'}</button>` : ''}</div>
    <div class="h-nav">
      <button class="hot" onclick="shelves()"><i>💊</i>رف الأدوية</button>
      <button onclick="openTab('buy')"><i>📦</i>المخزون</button>
      <button onclick="alerts()"><i>🔔</i>التنبيهات${alertsN ? `<em>${alertsN}</em>` : ''}</button>
      <button onclick="report()"><i>📈</i>التقارير</button>
    </div></div>`);
};

// ---- الساعة ----
let clock = 0;
setInterval(() => {
  clock++;
  let changed = false;
  if (clock % 20 === 0 && cases.length < 6 && spawn()) changed = true;
  if (cases.length < 2 && spawn()) changed = true;
  if (!G.train) for (let i = cases.length - 1; i >= 0; i--) {
    const p = cases[i];
    if (s && p === c) continue;
    p.pat -= 100 / WAIT[p.urg];
    if (p.pat <= 0) {
      cases.splice(i, 1);
      G.rep = clamp(repPct() - 5);
      G.day.left = (G.day.left || 0) + 1;
      toast(p.name + ' زهج ومشى', 'patient-leave');
      save(); changed = true;
    }
  }
  if (!app.querySelector('.h-home') || document.getElementById('inv')) return;
  if (changed) home();
  else cases.forEach(p => { const e = app.querySelector('i[data-p="' + p.id + '"]'); if (e) e.style.width = p.pat + '%'; });
}, 1000);

// ---- دوال shop.js الاحتياطية ----
if (typeof findDrug === 'undefined') {
  window.findDrug = id => drugs.find(d => d.id === id);
  window.cartTotal = () => Object.keys(s.cart).reduce((t, id) => t + findDrug(id).price * s.cart[id], 0);
  window.dispense = () => {
    const ids = Object.keys(s.cart);
    s.referred = false; s.step = 0; s.answers = [];
    if (ids.length === 1 && ids[0] === c.correct) return counsel();
    if (confirm('متأكد من صرف الأدوية دي؟')) result();
  };
  window.bill = () => {
    show(head('الحساب') + card(`<b>الإجمالي: ${cartTotal()} ج.س</b>`) +
      '<input id="paid" type="number" inputmode="numeric" placeholder="المبلغ المستلم">' + btn('إتمام البيع', 'pay()'));
  };
  window.pay = () => {
    const total = cartTotal(), paid = Number(document.getElementById('paid').value);
    if (paid < total) return alert('المبلغ ناقص');
    Object.keys(s.cart).forEach(id => {
      const d = findDrug(id), n = s.cart[id];
      d.stock -= n;
      G.day.profit += (d.price - d.cost) * n;
      G.log.push({ text: `${d.name} × ${n}`, total: d.price * n });
    });
    G.coins += total; G.day.sales += total;
    result(paid - total);
  };
}

// ---- شاشة الأرفف والمخزون ----
document.head.insertAdjacentHTML('beforeend', '<style>#inv{display:flex;flex-direction:column;position:fixed;inset:0;z-index:60;background:#f1edfc;overflow:auto;direction:rtl;padding:8px;max-width:500px;margin:auto;font-size:13px}.iv-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.iv-top button{width:auto;padding:4px 12px}.iv-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px}.iv-tabs button{padding:7px 2px;font-size:12px;background:#fff;color:#4c2a92;border:1px solid #c9b8f2}.iv-tabs button.on{background:#4c2a92;color:#fff}.iv-d{order:2;display:flex;align-items:center;gap:8px;background:#fff;border-radius:12px;padding:8px;margin-bottom:6px}.iv-d>div{flex:1}.iv-d small{display:block;color:#6f64a0}.iv-d button{width:auto;padding:6px 10px;font-size:12px}.iv-c{width:10px;align-self:stretch;border-radius:5px}.iv-cart{order:1;position:sticky;top:0;z-index:2;margin-bottom:6px;background:#fff;border-radius:12px;padding:8px;box-shadow:0 -2px 10px #4c2a9233}.iv-go{margin-top:6px;background:linear-gradient(135deg,#45b592,#217a60)!important}#inv>*{flex:none}</style>');
let itab = 'stock';
function inv(t) {
  try {
    itab = t || itab;
    let e = document.getElementById('inv');
    if (!e) { e = document.createElement('div'); e.id = 'inv'; app.appendChild(e); }
    const list = itab === 'alert' ? lowStock() : drugs;
    const cart = s ? s.cart : {}, ids = Object.keys(cart);
    const act = d => (itab === 'buy' || (itab === 'alert' && !s))
      ? `<button onclick="buyN('${d.id}')">شراء 5 بـ ${d.cost * 5}</button>`
      : !s ? '' : d.stock ? `<button onclick="addC('${d.id}')">🛒 أضف</button>` : '⛔ نفد';
    e.innerHTML = `<div class="iv-top"><b>${s ? '💊 صرف العلاج - ' + c.name : '📦 إدارة الصيدلية'} &nbsp;🪙 ${G.coins}</b><button onclick="closeInv()">✖</button></div>
      <div class="iv-tabs">${[['stock', '💊 الأدوية'], ['buy', '📦 الشراء'], ['alert', '🔔 تنبيهات (' + lowStock().length + ')']]
        .map(x => `<button class="${itab === x[0] ? 'on' : ''}" onclick="inv('${x[0]}')">${x[1]}</button>`).join('')}</div>
      ${!s && itab === 'stock' ? '<div class="iv-cart" style="position:static">👆 اختر مريضاً من الشاشة الرئيسية أولاً عشان تصرف له دواء</div>' : ''}
      ${list.map(d => `<div class="iv-d"><span class="iv-c" style="background:${d.color}"></span><div><b>${d.name} ${d.strength}</b>
        <small>${d.use}${d.rx ? ' (بوصفة)' : ''}</small><small>${d.price} ج.س • المتوفر ${d.stock}</small></div>${act(d)}</div>`).join('') || '<p>لا توجد تنبيهات 👍</p>'}
      ${s ? `<div class="iv-cart"><b>🛒 السلة:</b> ${ids.map(id => findDrug(id).name + ' × ' + cart[id] + ` <a onclick="rmC('${id}')">❌</a>`).join('، ') || 'فارغة'}
        ${ids.length ? '<button class="iv-go" onclick="goDispense()">✅ صرف العلاج</button>' : ''}</div>` : ''}`;
  } catch (err) { toast('خطأ في الأرفف: ' + err.message); }
}
function closeInv() { const e = document.getElementById('inv'); if (e) e.remove(); if (!s) home(); }
function addC(id) { s.cart[id] = Math.min(3, (s.cart[id] || 0) + 1, findDrug(id).stock); toast('🛒 أضفت ' + findDrug(id).name); inv(); }
function rmC(id) { delete s.cart[id]; inv(); }
function buyN(id) {
  const d = findDrug(id), cost = d.cost * 5;
  if (G.coins < cost) return toast('الرصيد لا يكفي');
  G.coins -= cost; d.stock += 5; save(); inv();
}
function goDispense() { closeInv(); dispense(); }
shelves = () => inv('stock');
openTab = t => inv(t);
alerts = () => inv('alert');

// ---- نوافذ التأكيد ----
function ask2(icon, title, text, ok, okLabel) {
  const d = document.createElement('div');
  d.id = 'dlg';
  d.innerHTML = `<div class="dl-card"><div class="dl-ic">${icon}</div><h3>${title}</h3><p>${text}</p>
    <div class="dl-btns"><button class="alt" id="dl-no">إلغاء</button><button id="dl-ok">${okLabel || 'تأكيد'}</button></div></div>`;
  app.appendChild(d);
  d.onclick = e => { if (e.target === d) d.remove(); };
  d.querySelector('#dl-no').onclick = () => d.remove();
  d.querySelector('#dl-ok').onclick = () => { d.remove(); ok(); };
}
refer = () => ask2('🏥', 'تحويل للطبيب', 'متأكد إنك عايز تحوّل المريض للطبيب؟',
  () => { s.referred = true; c.correct === 'refer' ? counsel() : result(); }, 'نعم، حوّل');
dispense = () => {
  const ids = Object.keys(s.cart);
  s.referred = false; s.step = 0; s.answers = [];
  if (ids.length === 1 && ids[0] === c.correct) return counsel();
  ask2('💊', 'صرف العلاج', 'متأكد من صرف الأدوية دي للمريض؟', () => result(), 'نعم، اصرف');
};
settings = () => ask2('🔄', 'بداية جديدة', 'الحفظ الحالي بيتمسح ويبدأ التطبيق من الأول.',
  () => { try { localStorage.removeItem('pl2'); } catch (e) {} location.reload(); }, 'ابدأ من جديد');
window.alert = t => toast(t);

G.idx = 0;
fill();
home();
