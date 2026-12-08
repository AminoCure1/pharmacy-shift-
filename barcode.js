
/* ===== barcode.js | Pharmacy Legends ===== */
(function () {
  const KEY = 'pl_barcode_db';
  let stream = null;
  let detector = null;
  let scanning = false;
  let onFound = null;

  const loadDB = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  };

  const saveDB = db => {
    localStorage.setItem(KEY, JSON.stringify(db));
  };

  const clean = code => String(code || '').replace(/\s/g, '');

  function stop() {
    scanning = false;
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    const video = document.getElementById('bc-video');
    if (video) video.srcObject = null;
  }

  function close() {
    stop();
    document.getElementById('bc-dialog')?.remove();
  }

  function show(message) {
    const el = document.getElementById('bc-status');
    if (el) el.textContent = message;
  }

  async function scanLoop() {
    const video = document.getElementById('bc-video');
    if (!video || !scanning) return;

    try {
      const codes = await detector.detect(video);
      if (codes.length) {
        const code = clean(codes[0].rawValue);
        if (code) {
          stop();
          close();
          if (onFound) onFound(code);
          return;
        }
      }
    } catch (e) {}

    if (scanning) requestAnimationFrame(scanLoop);
  }

  async function startCamera() {
    if (!('BarcodeDetector' in window)) {
      show('المتصفح لا يدعم قراءة الباركود. جرّب Chrome.');
      return;
    }

    try {
      detector = new BarcodeDetector({
        formats: [
          'ean_13', 'ean_8', 'upc_a',
          'upc_e', 'code_128', 'code_39',
          'itf', 'qr_code'
        ]
      });

      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });

      const video = document.getElementById('bc-video');
      video.srcObject = stream;
      await video.play();

      scanning = true;
      show('وجّه الكاميرا إلى الباركود...');
      scanLoop();

    } catch (e) {
      show('تعذر فتح الكاميرا. اسمح للتطبيق باستخدام الكاميرا.');
    }
  }

  function open(callback) {
    onFound = callback;

    document.getElementById('bc-dialog')?.remove();

    const d = document.createElement('div');
    d.id = 'bc-dialog';

    d.innerHTML = `
      <div class="bc-card">
        <h3>📷 قارئ الباركود</h3>
        <video id="bc-video" autoplay playsinline></video>
        <p id="bc-status">جاري تجهيز الكاميرا...</p>
        <button id="bc-close">إغلاق</button>
      </div>
    `;

    document.body.appendChild(d);

    document.getElementById('bc-close').onclick = close;
    d.onclick = e => {
      if (e.target === d) close();
    };

    startCamera();
  }

  function find(code) {
    return loadDB()[clean(code)] || null;
  }

  function register(code, drug) {
    code = clean(code);
    if (!code || !drug) return false;

    const db = loadDB();
    db[code] = {
      id: drug.id,
      name: drug.name,
      str: drug.str || drug.strength || '',
      form: drug.form || '',
      co: drug.co || ''
    };

    saveDB(db);
    return true;
  }

  window.BARCODE = {
    open,
    close,
    find,
    register,
    stop
  };

})();
