// ===== shelves.js: أرفف الأدوية مقسمة حسب النوع (يُحمّل بعد cart.js) =====
document.head.insertAdjacentHTML('beforeend', '<style>.sh-bar{order:2;flex:none;display:flex;gap:6px;overflow-x:auto;padding:6px 2px 8px;margin-bottom:8px;border-bottom:6px solid #c9a27a;border-radius:0 0 3px 3px;scrollbar-width:none}.sh-bar::-webkit-scrollbar{display:none}html #inv .sh-bar button{flex:none;width:auto;min-width:70px;min-height:0;height:auto;padding:6px 8px;background:#fff;color:#4c2a92;border:1.5px solid #d9cff7;border-radius:12px;font-size:11px;line-height:1.25;display:flex;flex-direction:column;align-items:center;gap:1px}.sh-bar i{font-style:normal;font-size:20px}.sh-bar small{color:#8a7fb5;font-size:10px;font-weight:normal}html #inv .sh-bar button.on{background:linear-gradient(135deg,#7650cf,#4c2a92);color:#fff;border-color:transparent;box-shadow:0 3px 8px #4c2a9244}.sh-bar button.on small{color:#e6dcfb}html #inv .iv-d{order:3}html.wide #inv>.sh-bar{flex:0 0 100%;width:100%}</style>');

// الرفوف. تقدر تضيف حقل cat:"syr" مثلاً لأي دواء في drugs.js وهو بيتقدم على القائمة دي
const SHELVES = [
  ['pain', '💊', 'مسكنات وحرارة', ['para', 'ibu', 'diclo', 'asa']],
  ['cold', '🤧', 'برد وحساسية', ['saline', 'pseudo', 'cet']],
  ['gut', '💧', 'معدة وإسهال', ['ome', 'ors', 'lop']],
  ['abx', '🦠', 'مضادات حيوية', ['amox']],
  ['syr', '🧴', 'شرابات', []],
  ['vit', '🍊', 'فيتامينات', ['vitc']]
];
let shCat = 'all';
const catOf = d => d.cat || (SHELVES.find(x => x[3].includes(d.id)) || ['other'])[0];
function cardDrug(c) {
  const m = /(?:addC|buyN)\('([^']+)'\)/.exec(c.innerHTML);
  if (m) return findDrug(m[1]);
  const t = ((c.querySelector('b') || {}).textContent || '').trim();
  return drugs.find(d => t.startsWith(d.name));
}
function shPick(k) { shCat = k; inv(); }

function shelvesBar() {
  const box = document.getElementById('inv'), tabs = box && box.querySelector('.iv-tabs');
  if (!tabs) return;
  const items = [...box.querySelectorAll('.iv-d')].map(c => ({ c, k: (d => d ? catOf(d) : 'other')(cardDrug(c)) }));
  const cnt = {}; items.forEach(x => cnt[x.k] = (cnt[x.k] || 0) + 1);
  if (shCat !== 'all' && !cnt[shCat]) shCat = 'all';
  const defs = SHELVES.filter(x => cnt[x[0]]).concat(cnt.other ? [['other', '📦', 'أخرى']] : []);
  const chip = (k, ic, nm, n) => `<button class="${shCat === k ? 'on' : ''}" onclick="shPick('${k}')"><i>${ic}</i><b>${nm}</b><small>${n}</small></button>`;
  const old = box.querySelector('.sh-bar'); if (old) old.remove();
  tabs.insertAdjacentHTML('afterend', `<div class="sh-bar">${chip('all', '🗂️', 'الكل', items.length)}${defs.map(x => chip(x[0], x[1], x[2], cnt[x[0]])).join('')}</div>`);
  items.forEach(x => { x.c.style.display = shCat === 'all' || x.k === shCat ? '' : 'none'; });
}

if (typeof inv === 'function') {
  const _invS = inv;
  inv = function (t) { _invS(t); shelvesBar(); };
}
