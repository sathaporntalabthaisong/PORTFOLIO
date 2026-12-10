/* Warp transition: กดลิงก์ที่มี data-warp แล้วพุ่งเหนือแสงไปหน้าใหม่
   ปรับความรู้สึกได้ที่ค่าด้านล่าง */
(function () {
  var OUT_MS = 2400;      // เวลาพุ่งออกจากหน้าเดิม
  var IN_MS = 1800;       // เวลาชะลอตอนถึงหน้าใหม่
  var STARS = 360;        // จำนวนเส้นดาว (ลดถ้าเครื่องช้า)
  var TOP_SPEED = 6;      // ความเร็วสูงสุด ยิ่งมากเส้นยิ่งยาว
  var PIX = 900000;       // จำกัดความละเอียด canvas (จอใหญ่จะถูกลดให้เบาลง)
  var COLORS = ['255,255,255', '185,166,255', '255,201,149', '140,226,240'];
  var WIDTH = [0.8, 1.5, 2.5], ALPHA = [0.45, 0.75, 1];   // ดาวไกล / กลาง / ใกล้
  var KEY = 'warp-arrive';

  var root = document.documentElement;
  var skip = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !root.animate;
  var busy = false, overlay = null, addedLite = false, seen = {};

  function el(css) { var d = document.createElement('div'); d.style.cssText = css; return d; }

  /* ชั้นเอฟเฟกต์: พื้นหลังมืด + canvas เส้นดาว + แฟลช (เฟดด้วย opacity ที่การ์ดจอจัดการให้) */
  function makeOverlay(ox, oy) {
    var box = el('position:fixed;inset:0;z-index:1000;pointer-events:none;overflow:hidden');
    box.setAttribute('aria-hidden', 'true');
    var bg = el('position:absolute;inset:0;opacity:0;will-change:opacity;background:radial-gradient(circle at ' + ox + 'px ' + oy + 'px,#1a0f3d 0%,#06040f 72%)');
    var cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    var fl = el('position:absolute;inset:0;opacity:0;will-change:opacity;background:radial-gradient(circle at ' + ox + 'px ' + oy + 'px,#fff 0%,rgba(190,170,255,.92) 42%,rgba(60,30,110,.85) 100%)');
    box.appendChild(bg); box.appendChild(cv); box.appendChild(fl);
    document.body.appendChild(box);
    var s = Math.min(1, Math.sqrt(PIX / (window.innerWidth * window.innerHeight)));
    cv.width = Math.round(window.innerWidth * s); cv.height = Math.round(window.innerHeight * s);
    return { box: box, bg: bg, cv: cv, fl: fl, s: s };
  }

  function spawn(s, z) {
    s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2;
    s.z = z; s.c = (Math.random() * COLORS.length) | 0;
    return s;
  }

  /* วาดดาวพุ่ง: speed(t) คือความเร็ว t วิ่ง 0 ถึง 1 */
  function fly(o, cx, cy, ms, speed, done) {
    var g = o.cv.getContext('2d'), W = o.cv.width, H = o.cv.height, S = o.s;
    var F = Math.max(W, H) * 0.9, X = cx * S, Y = cy * S, N = COLORS.length;
    var stars = [], segs = [], i, t0 = 0, last = 0, ended = false;
    for (i = 0; i < STARS; i++) stars.push(spawn({}, Math.random() * 0.98 + 0.02));
    for (i = 0; i < 3 * N; i++) segs.push([]);
    g.lineCap = 'round';

    function finish() { if (ended) return; ended = true; done(); }
    setTimeout(finish, ms + 500);   // กันเผื่อแท็บถูกพักการวาด

    function frame(now) {
      if (ended) return;
      if (!t0) t0 = last = now;
      var t = Math.min(1, (now - t0) / ms), dt = Math.min(0.04, (now - last) / 1000), v = speed(t), k, b, s;
      last = now;
      for (b = 0; b < segs.length; b++) segs[b].length = 0;
      for (k = 0; k < stars.length; k++) {
        s = stars[k];
        s.z -= v * dt;
        if (s.z <= 0.02) spawn(s, 1);
        var a = F / s.z, c = F / (s.z + v * 0.04 + 0.002);
        var px = X + s.x * a, py = Y + s.y * a, qx = X + s.x * c, qy = Y + s.y * c;
        if ((px < -40 || px > W + 40 || py < -40 || py > H + 40) && (qx < -40 || qx > W + 40 || qy < -40 || qy > H + 40)) continue;
        var near = 1 - s.z, d = near < 0.4 ? 0 : (near < 0.75 ? 1 : 2);
        segs[d * N + s.c].push(qx, qy, px, py);
      }
      g.clearRect(0, 0, W, H);
      for (b = 0; b < segs.length; b++) {
        var q = segs[b], d2 = (b / N) | 0;
        if (!q.length) continue;
        g.strokeStyle = 'rgba(' + COLORS[b % N] + ',' + ALPHA[d2] + ')';
        g.lineWidth = WIDTH[d2] * S;
        g.beginPath();
        for (var j = 0; j < q.length; j += 4) { g.moveTo(q[j], q[j + 1]); g.lineTo(q[j + 2], q[j + 3]); }
        g.stroke();
      }
      if (t >= 1) finish(); else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- เสียงวาร์ป (สังเคราะห์ด้วย Web Audio ไม่ต้องมีไฟล์เสียง) ----------
     ออก: เครื่องยนต์หึ่งต่ำไต่ขึ้น + เสียงหวีดสูงขึ้นเรื่อย ๆ + ลมแรงขึ้น พีคสุดพอดีตอนเปลี่ยนหน้า
     เข้า: ตุบลึกแล้วทุกอย่างชะลอลงและจางหายไปในความก้อง
     เคารพปุ่ม SFX (localStorage 'holo-sfx') ถ้าปิดไว้จะไม่มีเสียง */
  var AC = window.AudioContext || window.webkitAudioContext, actx = null;
  function sfxOn() { try { return localStorage.getItem('holo-sfx') !== 'off'; } catch (e) { return true; } }
  function audio() {
    if (!AC || !sfxOn()) return null;
    if (!actx) {
      try { actx = new AC({ latencyHint: 'playback' }); }      // บัฟเฟอร์ใหญ่ = เสียงนิ่งขึ้นตอนหน้าจอกำลังหนัก
      catch (e) { try { actx = new AC(); } catch (e2) { return null; } }
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }

  var PRE = null;
  function prep() {
    if (PRE) return PRE;
    var sr = 48000, n = Math.round(sr * 1.6), L = new Float32Array(n), R = new Float32Array(n), N = new Float32Array(Math.round(sr * 1.5)), i, a = 0, b = 0, k;
    for (i = 0; i < n; i++) {
      k = Math.pow(1 - i / n, 2.2);
      a += ((Math.random() * 2 - 1) - a) * 0.3; b += ((Math.random() * 2 - 1) - b) * 0.3;
      L[i] = a * k; R[i] = b * k;
    }
    for (i = 0; i < N.length; i++) N[i] = Math.random() * 2 - 1;
    PRE = { L: L, R: R, N: N };
    return PRE;
  }
  (window.requestIdleCallback || function (f) { return setTimeout(f, 600); })(prep);

  function warpSound(c, up, ms) {
    var d = ms / 1000, t = c.currentTime + 0.02, i, ch;
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    var soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 5200;     // ตัดความแหลม
    var master = c.createGain(); master.connect(soft); soft.connect(comp); comp.connect(c.destination);

    /* ห้องก้องแบบอวกาศ (ใช้ข้อมูลที่เตรียมไว้ล่วงหน้า) */
    var P = prep(), ib = c.createBuffer(2, P.L.length, c.sampleRate);
    ib.copyToChannel(P.L, 0); ib.copyToChannel(P.R, 1);
    var conv = c.createConvolver(); conv.buffer = ib;
    var wet = c.createGain(); wet.gain.value = 0.9; conv.connect(wet); wet.connect(master);
    var bus = c.createGain(); bus.gain.value = 0.75; bus.connect(master); bus.connect(conv);

    /* ซองเสียง: ออก = ไต่ขึ้นไปสุดตอนท้าย / เข้า = พุ่งขึ้นทันทีแล้วค่อย ๆ จาง */
    function env(g, peak) {
      g.gain.setValueAtTime(0.0001, t);
      if (up) { g.gain.exponentialRampToValueAtTime(peak, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.985); }
      else { g.gain.exponentialRampToValueAtTime(peak, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }
    }
    function osc(type, a, b, peak, node) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(up ? a : b, t); o.frequency.exponentialRampToValueAtTime(up ? b : a, t + d);
      env(g, peak); o.connect(g); g.connect(node || bus); o.start(t); o.stop(t + d + 0.1);
      return g;
    }

    /* เครื่องยนต์หึ่งต่ำ + สั่นสะเทือน (ความถี่สั่นไต่ขึ้น/ลงตามทิศ) */
    var hl = c.createBiquadFilter(); hl.type = 'lowpass'; hl.frequency.value = 420;
    var trem = c.createGain(); trem.gain.value = 0.8; hl.connect(trem); trem.connect(bus);
    osc('sine', 45, 110, 0.13, hl); osc('sine', 90, 220, 0.06, hl);
    var lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.setValueAtTime(up ? 6 : 22, t); lfo.frequency.exponentialRampToValueAtTime(up ? 22 : 6, t + d);
    lg.gain.value = 0.2; lfo.connect(lg); lg.connect(trem.gain); lfo.start(t); lfo.stop(t + d + 0.1);

    /* เสียงหวีดความเร็ว */
    osc('sine', 120, 900, 0.06);
    osc('triangle', 240, 1800, 0.028);

    /* ลมพุ่งผ่าน */
    var nb = c.createBuffer(1, P.N.length, c.sampleRate); nb.copyToChannel(P.N, 0);
    var ns = c.createBufferSource(), bp = c.createBiquadFilter(), gw = c.createGain();
    ns.buffer = nb; ns.loop = true; bp.type = 'bandpass'; bp.Q.value = 0.5;
    bp.frequency.setValueAtTime(up ? 200 : 7000, t); bp.frequency.exponentialRampToValueAtTime(up ? 7000 : 250, t + d);
    env(gw, 0.09); ns.connect(bp); bp.connect(gw); gw.connect(bus); ns.start(t); ns.stop(t + d + 0.1);

    if (up) {
      /* คอร์ดระยิบพองขึ้นช่วงท้ายก่อนกระโดดเข้าหน้าใหม่ (D ไมเนอร์ เพนทาโทนิก) */
      [587, 880, 1175, 1760].forEach(function (f) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + d * 0.45); g.gain.exponentialRampToValueAtTime(0.03, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.985);
        o.connect(g); g.connect(bus); o.start(t + d * 0.45); o.stop(t + d + 0.1);
      });
      master.gain.setValueAtTime(1, t + d * 0.95); master.gain.linearRampToValueAtTime(0.0001, t + d * 0.99);   // กันเสียงขาดแบบดังป๊อก
    } else {
      /* ถึงแล้ว: ตุบลึก + โน้ตระยิบลอยตอนชะลอจน */
      var bo = c.createOscillator(), bg = c.createGain();
      bo.type = 'sine'; bo.frequency.setValueAtTime(90, t); bo.frequency.exponentialRampToValueAtTime(40, t + 0.5);
      bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(0.14, t + 0.02); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      bo.connect(bg); bg.connect(bus); bo.start(t); bo.stop(t + 0.7);
      [880, 1175, 1760].forEach(function (f, k) {
        var o = c.createOscillator(), g = c.createGain(), s = t + d * 0.45 + k * 0.09;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.02, s + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.3);
        o.connect(g); g.connect(bus); o.start(s); o.stop(s + 1.4);
      });
    }
  }

  function prefetch(url) {
    if (seen[url]) return; seen[url] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = url; document.head.appendChild(l);
  }

  /* ---------- พุ่งออก ---------- */
  function go(url, ox, oy) {
    if (busy) return;
    busy = true;
    if (skip) { window.location.href = url; return; }
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    var sc = audio(); if (sc) warpSound(sc, true, OUT_MS);
    prefetch(url);

    var main = document.getElementById('main'), top = document.querySelector('.top');
    if (!document.body.classList.contains('lite')) { document.body.classList.add('lite'); addedLite = true; }  // หยุดแอนิเมชันตกแต่ง ลดภาระ
    if (main) {
      main.style.willChange = 'transform, opacity';
      main.style.transformOrigin = ox + 'px ' + oy + 'px';
      main.style.transition = 'transform ' + Math.round(OUT_MS * 0.72) + 'ms cubic-bezier(.55,0,.9,.4), opacity ' + Math.round(OUT_MS * 0.55) + 'ms ease-in ' + Math.round(OUT_MS * 0.08) + 'ms';
      main.getBoundingClientRect();                  // ให้เบราว์เซอร์จำค่าเริ่มต้นก่อน
      main.style.transform = 'scale(2.4, 1.3)';      // จอยืด
      main.style.opacity = '0';
    }
    if (top) { top.style.transition = 'opacity .5s'; top.style.opacity = '0'; }

    /* มีฉาก 3D (หน้าแรก): ให้ยาน STARBLADE ตัวใหญ่ลอยอยู่ข้างจอขวา ซ้อนทับเอฟเฟกต์วาร์ปเดิมด้านล่าง */
    if (window.Space3D) { try { window.Space3D.warp(OUT_MS, ox, oy); } catch (e) {} }
    overlay = makeOverlay(ox, oy);
    overlay.bg.animate([{ opacity: 0 }, { opacity: 0.94 }], { duration: OUT_MS * 0.6, delay: OUT_MS * 0.1, easing: 'ease-in', fill: 'forwards' });
    overlay.fl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OUT_MS * 0.2, delay: OUT_MS * 0.8, easing: 'ease-in', fill: 'forwards' });
    fly(overlay, ox, oy, OUT_MS,
      function (t) { return 0.12 + TOP_SPEED * Math.pow(t, 2.4); },
      function () { window.location.href = url; });
  }

  /* ---------- ถึงหน้าใหม่: ชะลอลง ---------- */
  function arrive() {
    var flag = null;
    try { flag = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
    if (!flag || skip) return;
    var ac = audio();
    if (ac) {
      var late = false, played = false;
      var arriveSound = function () { if (!late && !played && ac.state === 'running') { played = true; warpSound(ac, false, IN_MS); } };
      if (ac.state === 'running') arriveSound();
      else { setTimeout(function () { late = true; }, 300); ac.resume().then(arriveSound, function () {}); }
    }
    var main = document.getElementById('main');
    if (main) {
      main.animate(
        [{ transform: 'scale(0.8)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: IN_MS * 0.5, delay: IN_MS * 0.25, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    }
    var o = makeOverlay(window.innerWidth / 2, window.innerHeight / 2);
    o.bg.style.opacity = '0.94';
    o.bg.animate([{ opacity: 0.94 }, { opacity: 0 }], { duration: IN_MS * 0.8, delay: IN_MS * 0.1, easing: 'ease-out', fill: 'forwards' });
    o.fl.style.opacity = '1';
    o.fl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: IN_MS * 0.4, easing: 'ease-out', fill: 'forwards' });
    fly(o, window.innerWidth / 2, window.innerHeight / 2, IN_MS,
      function (t) { return 0.12 + TOP_SPEED * Math.pow(1 - t, 2.4); },
      function () { if (o.box.parentNode) o.box.parentNode.removeChild(o.box); });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[data-warp]');
    if (!a) return;
    e.preventDefault();
    var r = a.getBoundingClientRect();
    go(a.href, e.detail ? e.clientX : r.left + r.width / 2, e.detail ? e.clientY : r.top + r.height / 2);
  });

  /* โหลดหน้าปลายทางรอไว้ตั้งแต่เอาเมาส์ชี้/โฟกัส จะได้ไม่กระตุกตอนเปลี่ยนหน้า */
  function warm(e) {
    var a = e.target.closest && e.target.closest('a[data-warp]');
    if (a) prefetch(a.href);
  }
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('focusin', warm);
  ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { audio(); }, { once: true, passive: true }); });

  /* กด Back แล้วหน้าเดิมถูกเรียกคืนจากแคช: ล้างเอฟเฟกต์ที่ค้างอยู่ */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    busy = false;
    if (overlay && overlay.box.parentNode) overlay.box.parentNode.removeChild(overlay.box);
    overlay = null;
    if (window.Space3D) window.Space3D.reset();
    var main = document.getElementById('main'), top = document.querySelector('.top');
    if (main) { main.style.transition = main.style.transform = main.style.opacity = main.style.willChange = ''; }
    if (top) { top.style.transition = top.style.opacity = ''; }
    if (addedLite) { document.body.classList.remove('lite'); addedLite = false; }
  });

  arrive();
})();