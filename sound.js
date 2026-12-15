// ===== sound.js: أصوات فخمة مُولَّدة بالكود (بدون ملفات صوت) + اهتزاز خفيف. يُحمّل قبل theme.js (آخر ملفات JS) =====
(function () {
  const KEY = 'pl_snd';
  const D = { on: true, vol: 0.7, vib: true };
  let C; try { C = Object.assign({}, D, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { C = Object.assign({}, D); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { } };

  let ctx = null, master = null, verb = null, last = 0;
  function init() {
    if (ctx) return ctx.state === 'suspended' ? (ctx.resume(), ctx) : ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    // صدى ناعم يعطي إحساس الفخامة
    const len = ctx.sampleRate * 1.3, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    verb = ctx.createConvolver(); verb.buffer = buf;
    const vg = ctx.createGain(); vg.gain.value = 0.32; verb.connect(vg); vg.connect(master);
    return ctx;
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(e => addEventListener(e, init, { once: false, passive: true, capture: true }));

  // نغمة واحدة: تردد، بداية، مدة، نوع، شدة، انزلاق، صدى
  function tone(f, t, dur, o) {
    o = o || {};
    const osc = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + t;
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    const v = (o.v == null ? 0.2 : o.v);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.a || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    let out = g;
    if (o.lp) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp; g.connect(lp); out = lp; }
    out.connect(master); if (o.rv !== 0) out.connect(verb);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  // جرس زجاجي: النغمة + توافقياتها
  const bell = (f, t, dur, v) => { tone(f, t, dur, { v: v, type: 'sine' }); tone(f * 2.01, t, dur * 0.7, { v: v * 0.35 }); tone(f * 3.97, t, dur * 0.4, { v: v * 0.12 }); };
  function noise(t, dur, f0, f1, v) {
    const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    const t0 = ctx.currentTime + t; bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(bp); bp.connect(g); g.connect(master); s.start(t0);
  }

  const S = {
    tap:     () => { tone(1250, 0, 0.06, { v: 0.10, to: 820, rv: 0 }); },
    soft:    () => { tone(900, 0, 0.05, { v: 0.07, to: 700, rv: 0 }); },
    open:    () => { noise(0, 0.22, 500, 2600, 0.07); tone(660, 0.03, 0.18, { v: 0.06 }); },
    notify:  () => { bell(1318.5, 0, 0.9, 0.16); bell(1975.5, 0.12, 1.1, 0.13); },
    arrive:  () => { bell(784, 0, 1.0, 0.17); bell(587.3, 0.28, 1.3, 0.17); },          // دينج دونج: مريض جديد
    success: () => { [523.3, 659.3, 784, 1046.5].forEach((f, i) => bell(f, i * 0.075, 0.7, 0.13)); bell(2093, 0.34, 1.1, 0.07); },
    coin:    () => { tone(988, 0, 0.09, { type: 'square', v: 0.07, lp: 4000, rv: 0 }); tone(1319, 0.08, 0.35, { type: 'square', v: 0.07, lp: 4500 }); },
    warn:    () => { tone(520, 0, 0.18, { type: 'triangle', v: 0.16 }); tone(520, 0.2, 0.22, { type: 'triangle', v: 0.14 }); },
    error:   () => { tone(220, 0, 0.28, { type: 'sawtooth', v: 0.09, to: 150, lp: 700 }); tone(165, 0.05, 0.3, { type: 'sawtooth', v: 0.07, to: 110, lp: 600 }); },
    leave:   () => { tone(440, 0, 0.32, { type: 'triangle', v: 0.14, to: 415 }); tone(349.2, 0.26, 0.36, { type: 'triangle', v: 0.14, to: 330 }); tone(293.7, 0.54, 0.7, { type: 'triangle', v: 0.14, to: 270 }); },
    scale:   () => { for (let i = 0; i < 9; i++) tone(1100 + i * 40, i * 0.085, 0.04, { v: 0.05, rv: 0 }); bell(1568, 0.85, 0.6, 0.08); }
  };
  const VIB = { tap: 8, notify: [20, 40, 20], arrive: [30, 50, 30], success: [15, 30, 15, 30, 40], error: 60, leave: [70, 40, 70], warn: 40 };

  function play(name) {
    if (!C.on || !S[name]) return;
    const now = performance.now(); if (name === 'tap' && now - last < 40) return; last = now;
    if (C.vib && VIB[name] && navigator.vibrate) { try { navigator.vibrate(VIB[name]); } catch (e) { } }
    if (!init()) return;
    master.gain.value = C.vol * 0.9;
    try { S[name](); } catch (e) { }
  }
  window.SND = { play, cfg: () => C, set: (k, v) => { C[k] = v; save(); if (master) master.gain.value = C.vol * 0.9; }, names: Object.keys(S) };

  // ---- 1) أصوات الأزرار ----
  addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('button, .pxt, [onclick]'); if (!b || b.disabled) return;
    if (b.closest('#thm')) return;
    play(b.classList.contains('alt') || b.classList.contains('h-ic') ? 'soft' : 'tap');
  }, true);

  // ---- 2) التنبيهات (toast) تحدد الصوت حسب النص ----
  const _toast = toast;
  toast = function (t) {
    _toast.apply(this, arguments);
    const s = String(t || '');
    play(/😤|زهق|غادر|مشى/.test(s) ? 'leave'
      : /⚠️|ناقص|ممتلئة|غير|تعذّر|تعذر|❌|⛔|فشل/.test(s) ? 'warn'
      : /✅|تم |اتحفظ|حُفظ|نجح|👏/.test(s) ? 'success'
      : /🪙|💰|شراء/.test(s) ? 'coin'
      : /💼|مندوب|📝|🔔/.test(s) ? 'arrive' : 'notify');
  };

  // ---- 3) مريض/مندوب جديد ----
  if (typeof spawn === 'function') { const _sp = spawn; spawn = function () { const r = _sp.apply(this, arguments); if (r) play('arrive'); return r; }; }
  if (typeof rpSpawn === 'function') { const _rp = rpSpawn; rpSpawn = function () { const n = typeof reps !== 'undefined' ? reps.length : 0, r = _rp.apply(this, arguments); if (typeof reps !== 'undefined' && reps.length > n) play('arrive'); return r; }; }

  // ---- 4) نتيجة الصرف ----
  if (typeof result === 'function') {
    const _res = result;
    result = function () {
      _res.apply(this, arguments);
      const h = document.querySelector('.rs-hero');
      play(h && h.classList.contains('bad') ? 'error' : h && h.classList.contains('warn') ? 'warn' : 'success');
    };
  }
  // ---- 5) الميزان ----
  if (typeof openScale === 'function') { const _os = openScale; openScale = window.openScale = function () { _os.apply(this, arguments); play('scale'); }; }
  // ---- 6) فتح نافذة الإعدادات/التوجيهات ----
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.id === 'dlg') { play('open'); return; } }).observe(document.body, { childList: true });
})();
