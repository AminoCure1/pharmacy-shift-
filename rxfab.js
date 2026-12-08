
// ===== rxfab.js: زر الروشتة العائم فقط =====
(function () {
  document.head.insertAdjacentHTML('beforeend', '<style>' +
    'html .rx-hd{display:none!important}' +
    '#rxfab{position:fixed;zoom:var(--z,1);left:14px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:90;display:none;flex-direction:column;align-items:center;gap:12px}' +
    '#rxfab.on{display:flex}' +
    '#rxfab button{position:relative;border:0;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 6px 18px #4c2a9266,0 0 0 3px #fff}' +
    '#rxfab .rf{width:60px;height:60px;min-height:60px;font-size:29px;background:linear-gradient(135deg,#8a63e0,#4c2a92)}' +
    '#rxfab .rf::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:3px solid #8a63e0;animation:rfp 1.8s ease-out infinite;pointer-events:none}' +
    '#rxfab .rfb{position:absolute;top:-5px;right:-5px;min-width:20px;height:20px;border-radius:10px;background:#e11d48;color:#fff;font-style:normal;font-size:11px;font-weight:bold;line-height:20px;text-align:center;box-shadow:0 0 0 2px #fff}' +
    '#rxfab .rfl{position:absolute;left:72px;top:50%;transform:translateY(-50%);background:#fff;color:#4c2a92;border-radius:12px;padding:5px 11px;font-size:12px;font-weight:bold;white-space:nowrap;box-shadow:0 3px 10px #0003;opacity:0;pointer-events:none;transition:opacity .3s}' +
    '#rxfab .rfl.show{opacity:1}' +
    '@keyframes rfp{from{transform:scale(1);opacity:.8}to{transform:scale(1.5);opacity:0}}' +
    '</style>');

  const fab = document.createElement('div');
  fab.id = 'rxfab';

  fab.innerHTML =
    '<button class="rf" id="rf" title="الروشتة" aria-label="الروشتة">' +
    '📄<i class="rfb" id="rfb">1</i>' +
    '<span class="rfl" id="rfl">اضغط لعرض الروشتة</span>' +
    '</button>';

  document.body.appendChild(fab);

  fab.querySelector('#rf').onclick = () => {
    s.rxSeen = 1;
    rxView(c.rx.img);
  };

  let last = null;

  setInterval(() => {
    const inv = document.getElementById('inv');

    const ok = typeof s !== 'undefined' && s &&
      typeof c !== 'undefined' && c && c.rx &&
      (document.getElementById('chat') || inv) &&
      !document.getElementById('rxv') &&
      !document.getElementById('dlg') &&
      !app.querySelector('.h-home') &&
      !app.querySelector('.rs');

    fab.classList.toggle('on', !!ok);

    if (!ok) return;

    document.getElementById('rfb').style.display =
      s.rxSeen ? 'none' : 'block';

    if (last !== s) {
      last = s;
      const l = document.getElementById('rfl');
      l.classList.add('show');
      setTimeout(() => l.classList.remove('show'), 6000);
    }

  }, 250);

})();
