// ===== cart.js: سلة صرف الأدوية بشكل أنيق (يُحمّل بعد home.js) =====
document.head.insertAdjacentHTML('beforeend', '<style>html #inv .iv-cart.cart2{padding:0;overflow:hidden;border-radius:16px;border:1.5px solid #d9cff7;border-top:4px solid #7650cf;box-shadow:0 4px 14px #4c2a9226}.ct-h{display:flex;align-items:center;gap:8px;padding:8px 12px;background:linear-gradient(135deg,#f6f2ff,#ebe3fd)}.ct-h b{flex:1;font-size:14px;color:#3b2275}.ct-n{min-width:22px;height:22px;line-height:22px;text-align:center;border-radius:11px;background:#7650cf;color:#fff;font-size:12px;font-weight:bold;animation:ctpop .25s ease}@keyframes ctpop{from{transform:scale(1.5)}to{transform:none}}.ct-t{font-weight:bold;color:#1f7a58;font-size:14px}.ct-l{max-height:150px;overflow-y:auto;overscroll-behavior:contain}.ct-i{display:flex;align-items:center;gap:8px;padding:6px 12px;border-bottom:1px solid #eee8fb}.ct-c{width:6px;align-self:stretch;border-radius:3px;flex:none}.ct-m{flex:1;min-width:0}.ct-m b{display:block;font-size:13px;line-height:1.3}.ct-m small{color:#6f64a0;font-size:11px}.ct-q{display:flex;align-items:center;gap:6px;flex:none}.ct-q b{min-width:16px;text-align:center}html #inv .ct-q button,html #inv .ct-x{width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:9px;font-size:16px;line-height:1;display:flex;align-items:center;justify-content:center}html #inv .ct-x{width:auto;padding:0 9px;background:#fee2e2;color:#be123c;font-size:12px;font-weight:bold;flex:none;white-space:nowrap}html #inv .ct-clr{width:auto;min-height:26px;height:26px;padding:0 9px;background:#fee2e2;color:#be123c;border-radius:8px;font-size:11px}.ct-in{background:#dcfce7!important;color:#166534!important;border:1px solid #86efac!important}html #inv .ct-go{margin:8px 10px 10px;width:calc(100% - 20px);height:auto;min-height:40px;padding:9px;font-size:14px;border-radius:12px}.ct-e{padding:12px;text-align:center;color:#6f64a0;font-size:13px}</style>');

function ctQ(id, n) {
  const d = findDrug(id), q = s.cart[id] || 1;
  if (n < 0 && q <= 1) return ctX(id);          // ناقص عند 1 = شيله من السلة
  s.cart[id] = Math.max(1, Math.min(3, d.stock, q + n));
  inv();
}
function ctX(id) { delete s.cart[id]; inv(); }
function ctClear() { s.cart = {}; inv(); }
// علامة ✓ على الأدوية اللي في السلة
function markAdded() {
  document.querySelectorAll('#inv .iv-d button[onclick*="addC("]').forEach(b => {
    const m = /addC\('([^']+)'\)/.exec(b.getAttribute('onclick')), q = m && s.cart[m[1]];
    if (q) { b.innerHTML = '✓ في السلة (' + q + ')'; b.classList.add('ct-in'); }
  });
}

function beautifyCart() {
  const box = document.querySelector('#inv .iv-cart');
  if (!box || typeof s === 'undefined' || !s) return;
  const ids = Object.keys(s.cart);
  const n = ids.reduce((t, id) => t + s.cart[id], 0);
  const tot = ids.reduce((t, id) => t + findDrug(id).price * s.cart[id], 0);
  box.classList.add('cart2');
  box.removeAttribute('style');
  box.innerHTML = `<div class="ct-h"><b>🛒 السلة</b>${n ? `<span class="ct-n">${n}</span><span class="ct-t">${tot} ج.س</span><button class="ct-clr" onclick="ctClear()">🗑 تفريغ</button>` : ''}</div>` +
    (ids.length
      ? `<div class="ct-l">${ids.map(id => {
          const d = findDrug(id), q = s.cart[id];
          return `<div class="ct-i"><span class="ct-c" style="background:${d.color}"></span>
            <div class="ct-m"><b>${d.name}</b><small>${d.strength} • ${d.price * q} ج.س</small></div>
            <div class="ct-q"><button onclick="ctQ('${id}',-1)">−</button><b>${q}</b><button onclick="ctQ('${id}',1)">+</button></div>
            <button class="ct-x" onclick="ctX('${id}')">🗑 حذف</button></div>`;
        }).join('')}</div><button class="iv-go ct-go" onclick="goDispense()">✅ صرف العلاج</button>`
      : '<div class="ct-e">السلة فاضية، اختار دواء من القائمة 👇</div>');
  markAdded();
}

if (typeof inv === 'function') {
  const _invC = inv;
  inv = function (t) { _invC(t); beautifyCart(); };
}
 
