let tab = 'stock', selected = null, qty = 1;
const findDrug = id => drugs.find(d => d.id === id);
const picture = d => d.img ? `<img class="box" src="${d.img}" alt="${d.name}">`
  : `<div class="box" style="background:${d.color}">${d.name}</div>`;

function shelves() {
  selected = null;
  tab = 'stock';
  manage();
}

function manage() {
  const tabs = [['stock','المخزون'],['buy','المشتريات'],['sales','المبيعات']];
  let h = head(s ? 'صرف العلاج' : 'إدارة الصيدلية') + '<div class="tabs">' +
    tabs.map(t => btn(t[1], `openTab('${t[0]}')`, tab === t[0] ? '' : 'alt')).join('') + '</div>';

  if (tab === 'sales') {
    h += card(G.log.length ? G.log.slice(-20).reverse()
      .map(x => `<div class="row"><span>${x.text}</span><b>${x.total} ج.س</b></div>`).join('') : 'لا توجد مبيعات');
  } else {
    h += '<div id="detail"></div>' +
      '<input placeholder="🔍 ابحث عن دواء..." oninput="showDrugs(this.value)">' +
      '<br><br><div id="shelf" class="grid"></div>';
  }
  if (s) {
    const ids = Object.keys(s.cart);
    h += card('<b>🛒 السلة</b>' + (ids.length ? ids.map(id =>
      `<div class="row"><span>${findDrug(id).name} × ${s.cart[id]}</span>
       <a onclick="removeItem('${id}')">❌</a></div>`).join('') : '<br>فارغة')) +
      (ids.length ? btn('صرف العلاج', 'dispense()') : '') +
      btn('رجوع للمريض', 'interview()', 'alt');
  }
  app.innerHTML = h;
  if (tab !== 'sales') { showDrugs(''); showDetail(); }
}

function openTab(t) { tab = t; selected = null; manage(); }

function showDrugs(text) {
  document.getElementById('shelf').innerHTML = drugs
    .filter(d => d.name.toLowerCase().includes(text.trim().toLowerCase()))
    .map(d => `<div class="card item" onclick="pick('${d.id}')">${picture(d)}
      <b>${d.name}</b><br>${d.strength}<br>${d.stock} شريط/علبة<br>
      ${d.stock > 5 ? '✅ متوفر' : d.stock ? '⚠️ منخفض' : '⛔ نفد'}</div>`).join('');
}

function pick(id) {
  selected = id;
  qty = 1;
  showDetail();
  window.scrollTo(0, 0);
}

function showDetail() {
  if (!selected) return;
  const d = findDrug(selected);
  let h = picture(d) + `<b>${d.name} ${d.strength}</b><br>${d.use}${d.rx ? ' (بوصفة)' : ''}<br>
    السعر: ${d.price} ج.س - المتوفر: ${d.stock}`;
  if (tab === 'buy') {
    h += btn(`شراء 5 بـ ${d.cost * 5} ج.س`, 'buy()', 'green');
  } else if (s) {
    h += `<div class="tabs">${btn('−', 'changeQty(-1)', 'alt')}${btn(qty, '', 'alt')}${btn('+', 'changeQty(1)', 'alt')}</div>` +
      (d.stock ? btn('🛒 إضافة للسلة', 'addCart()') : '');
  }
  document.getElementById('detail').innerHTML = card(h);
}

function changeQty(n) {
  qty = Math.max(1, Math.min(3, findDrug(selected).stock, qty + n));
  showDetail();
}

function addCart() { s.cart[selected] = qty; selected = null; manage(); }
function removeItem(id) { delete s.cart[id]; manage(); }

function buy() {
  const d = findDrug(selected), cost = d.cost * 5;
  if (G.coins < cost) return alert('الرصيد لا يكفي');
  G.coins -= cost;
  d.stock += 5;
  save();
  manage();
}

function dispense() {
  const ids = Object.keys(s.cart);
  s.referred = false;
  s.step = 0;
  s.answers = [];
  if (ids.length === 1 && ids[0] === c.correct) return counsel();
  if (confirm('متأكد من صرف الأدوية دي؟')) result();
}

function cartTotal() {
  return Object.keys(s.cart).reduce((t, id) => t + findDrug(id).price * s.cart[id], 0);
}

function bill() {
  const total = cartTotal();
  show(head('الحساب') + card(`<b>الإجمالي: ${total} ج.س</b>`) +
    '<input id="paid" type="number" inputmode="numeric" placeholder="المبلغ المستلم">' +
    btn('إتمام البيع', 'pay()'));
}

function pay() {
  const total = cartTotal(), paid = Number(document.getElementById('paid').value);
  if (paid < total) return alert('المبلغ ناقص');
  Object.keys(s.cart).forEach(id => {
    const d = findDrug(id), n = s.cart[id];
    d.stock -= n;
    G.day.profit += (d.price - d.cost) * n;
    G.log.push({ text: `${d.name} × ${n}`, total: d.price * n });
  });
  G.coins += total;
  G.day.sales += total;
  result(paid - total);
    } 
