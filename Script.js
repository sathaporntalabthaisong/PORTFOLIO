(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Starfield ----------
     Drawn at 1x resolution with plain rectangles (tiny dots do not need more).
     If the first seconds run slowly, "lite" mode switches on: fewer stars and no looping decorations. */
  var lite = false;
  var cv = document.getElementById('sky'), cx = cv.getContext('2d');
  var W = 0, H = 0, stars = [], mx = 0, my = 0, tx = 0, ty = 0;
  var COLORS = ['#ffffff', '#b9a6ff', '#ffc995'];
  function size() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W; cv.height = H;
    var n = Math.round(W * H / (lite ? 16000 : 9000));
    stars = [];
    for (var i = 0; i < n; i++) {
      var r = Math.random(), c = r < 0.12 ? 2 : (r < 0.4 ? 1 : 0);
      stars.push({ x: Math.random() * W, y: Math.random() * H, d: Math.random() * 1.4 + 0.8, z: Math.random() * 0.8 + 0.2, p: Math.random() * 6.28, s: Math.random() * 1.4 + 0.4, c: c });
    }
    stars.sort(function (p, q) { return p.c - q.c; });
  }
  /* ---------- ดาวหางตก: สุ่มตก ไม่ถี่มาก ยิ่งเลื่อนหน้าลงล่างยิ่งตกบ่อยขึ้นเล็กน้อย ---------- */
  var scroller = document.getElementById('main'), scrollP = 0, comets = [], lastC = 0;
  var COMET_RATE = 0.5;      // ค่าเฉลี่ยดวงต่อวินาที เมื่อเลื่อนลงสุดหน้า (ยิ่งน้อยยิ่งห่าง) ตอนอยู่บนสุดจะตกนาน ๆ ครั้ง
  var PAL = ['207,228,255', '255,217,179', '205,184,255', '255,255,255'];
  function readScroll() {
    var m = scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
    scrollP = m > 0 ? Math.max(0, Math.min(1, scroller.scrollTop / m)) : 0;
  }
  if (scroller) {
    scroller.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll);
    readScroll();
  }
  function spawnComet() {
    var dir = Math.random() < 0.7 ? -1 : 1;                      // ส่วนใหญ่ตกเฉียงลงซ้าย บางดวงตกลงขวา
    var a = 0.25 + Math.random() * 0.85, sp = 380 + Math.random() * 520;
    comets.push({
      x: W * (dir < 0 ? 0.15 + Math.random() : -0.15 + Math.random()), y: -40 + Math.random() * H * 0.5,
      vx: dir * Math.sin(a) * sp, vy: Math.cos(a) * sp, sp: sp,
      len: 90 + Math.random() * 140, r: 1.4 + Math.random() * 1.4,
      rgb: PAL[(Math.random() * PAL.length) | 0], age: 0, life: 1.0 + Math.random() * 1.0
    });
  }
  function drawComets(dt) {
    if (reduce) return;
    var rate = COMET_RATE * (lite ? 0.6 : 1) * (0.08 + 0.92 * Math.pow(scrollP, 1.3));
    if (comets.length < (lite ? 3 : 6) && Math.random() < rate * dt) {
      spawnComet();
      if (Math.random() < 0.2) spawnComet();                      // บางครั้งตกคู่
    }
    for (var i = comets.length - 1; i >= 0; i--) {
      var c = comets[i];
      c.x += c.vx * dt; c.y += c.vy * dt; c.age += dt;
      if (c.age > c.life || c.y > H + 60 || c.x < -c.len - 60 || c.x > W + c.len + 60) { comets.splice(i, 1); continue; }
      var f = Math.min(1, c.age / 0.18) * (c.age > c.life - 0.4 ? (c.life - c.age) / 0.4 : 1);
      var grow = Math.min(1, c.age / 0.35), L = c.len * grow;       // หางค่อย ๆ ยืดออก
      var th = Math.atan2(c.vy, c.vx), ux = c.vx / c.sp, uy = c.vy / c.sp;
      var tx = c.x - ux * L, ty = c.y - uy * L;
      var g = cx.createLinearGradient(c.x, c.y, tx, ty);
      g.addColorStop(0, 'rgba(' + c.rgb + ',' + (0.95 * f).toFixed(3) + ')');
      g.addColorStop(0.35, 'rgba(' + c.rgb + ',' + (0.35 * f).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + c.rgb + ',0)');
      cx.fillStyle = g;
      // หางเรียวแหลมท้าย หัวเป็นครึ่งวงกลมมน (ไม่เหลี่ยม)
      var layers = lite ? [1] : [3, 1];
      for (var k = 0; k < layers.length; k++) {
        var w = c.r * layers[k] * 0.8;
        cx.globalAlpha = layers[k] > 1 ? 0.25 : 1;
        cx.beginPath();
        cx.arc(c.x, c.y, w, th - Math.PI / 2, th + Math.PI / 2);
        cx.lineTo(tx, ty);
        cx.closePath();
        cx.fill();
      }
      cx.globalAlpha = 1;
      // หัวเรืองแสงนุ่ม ๆ
      var R = c.r * (lite ? 3 : 6), hg = cx.createRadialGradient(c.x, c.y, 0, c.x, c.y, R);
      hg.addColorStop(0, 'rgba(255,255,255,' + f.toFixed(3) + ')');
      hg.addColorStop(0.25, 'rgba(' + c.rgb + ',' + (0.55 * f).toFixed(3) + ')');
      hg.addColorStop(1, 'rgba(' + c.rgb + ',0)');
      cx.fillStyle = hg; cx.beginPath(); cx.arc(c.x, c.y, R, 0, 6.2832); cx.fill();
    }
  }
  var frames = 0, acc = 0, lastF = 0, busyUntil = 0, lastDraw = 0;   // busyUntil: stars rest while the card moves
  function draw(t) {
    if (document.body.classList.contains('has3d')) { setTimeout(function () { requestAnimationFrame(draw); }, 400); return; }   // มีฉาก 3D แล้ว: ไม่ต้องวาดดาว 2D ที่ซ่อนอยู่
    if (frames < 140) {                       // quality check during the first ~2 seconds
      if (lastF && frames > 20) acc += t - lastF;
      lastF = t; frames++;
      if (frames === 140 && acc / 119 > 24 && !lite) {
        lite = true; document.body.classList.add('lite'); size();
      }
    }
    if (!reduce) {
      if (t < busyUntil || t - lastDraw < (lite ? 48 : 30)) { requestAnimationFrame(draw); return; }
      lastDraw = t;
    }
    cx.clearRect(0, 0, W, H);
    mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
    var last = -1;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = reduce ? s.y : (s.y - t * 0.006 * s.z) % H;
      if (y < 0) y += H;
      if (s.c !== last) { cx.fillStyle = COLORS[s.c]; last = s.c; }
      cx.globalAlpha = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t * 0.0008 * s.s + s.p));
      cx.fillRect(s.x + mx * 22 * s.z, y + my * 22 * s.z, s.d, s.d);
    }
    cx.globalAlpha = 1;
    var cdt = lastC ? Math.min((t - lastC) / 1000, 0.05) : 0; lastC = t;
    drawComets(cdt);
    if (!reduce) requestAnimationFrame(draw);
  }
  window.addEventListener('resize', function () { size(); if (reduce) draw(0); });
  window.addEventListener('pointermove', function (e) { tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5; }, { passive: true });
  requestAnimationFrame(function (t) { size(); draw(t); });

  /* ---------- Typed role ---------- */
  if (!reduce) {
    var el = document.getElementById('role');
    var roles = ['3D Creative Developer', 'Front-end Developer', 'Interactive Web Designer'];
    var ri = 0, n = roles[0].length, dir = -1;
    var step = function () {
      var w = roles[ri];
      el.textContent = w.slice(0, n);
      if (dir < 0) {
        if (n > 0) { n--; setTimeout(step, 45); }
        else { ri = (ri + 1) % roles.length; dir = 1; setTimeout(step, 250); }
      } else {
        if (n < w.length) { n++; setTimeout(step, 80); }
        else { dir = -1; setTimeout(step, 2400); }
      }
    };
    setTimeout(step, 2400);
  }

  /* ---------- Sections, menu, side rail, planet ---------- */
  var main = document.getElementById('main');
  var secs = Array.prototype.slice.call(main.querySelectorAll('section'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu a'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.rail button'));
  var planet = document.querySelector('.planet');
  var cur = 0;
  function goto(i) {
    i = Math.max(0, Math.min(secs.length - 1, i));
    secs[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function mark() {
    links.forEach(function (a, k) { a.setAttribute('aria-current', k === cur ? 'page' : 'false'); });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
    if (planet) planet.style.setProperty('--p', secs.length > 1 ? cur / (secs.length - 1) : 0);
  }
  function bindGo(a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var t = document.querySelector(a.getAttribute('href'));
      goto(secs.indexOf(t));
    });
  }
  links.forEach(bindGo);
  Array.prototype.slice.call(document.querySelectorAll('[data-go]')).forEach(bindGo);
  dots.forEach(function (d, k) { d.addEventListener('click', function () { goto(k); }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { cur = secs.indexOf(en.target); mark(); }
      });
    }, { root: main, rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    secs.forEach(function (s) { io.observe(s); });
  }
  mark();
  /* เปิดหน้าด้วย #missions ฯลฯ (เช่นกลับมาจาก project.html) ให้เลื่อนไปส่วนนั้นเลย */
  if (location.hash.length > 1) {
    var hs = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var hi = secs.indexOf(hs);
    if (hi > 0) requestAnimationFrame(function () { secs[hi].scrollIntoView({ behavior: 'auto', block: 'start' }); });
  }

  /* ---------- Mission clock ---------- */
  var clock = document.getElementById('clock');
  if (clock) {
    var t0 = Date.now();
    var pad = function (v) { return (v < 10 ? '0' : '') + v; };
    var tickClock = function () {
      var d = Math.floor((Date.now() - t0) / 1000);
      clock.textContent = 'T+' + pad(Math.floor(d / 3600)) + ':' + pad(Math.floor(d / 60) % 60) + ':' + pad(d % 60);
    };
    tickClock();
    if (!reduce) setInterval(tickClock, 1000);
  }

  /* ---------- Swinging ID badge ---------- */
  (function () {
    var wrap = document.getElementById('badge'), pend = document.getElementById('pend');
    var K = 12, C = 1.7, MAX = 1.15;   // K = แรงดึงกลับ, C = แรงหน่วง (ยิ่งมากยิ่งนิ่งเร็ว)
    var sx = 0, sy = 0, st = 0;
    var lower = document.getElementById('lower'), strapCv = document.getElementById('strap');
    var sctx = strapCv.getContext('2d'), texF = null, texB = null, texGen = 0, sw = 0, sh = 0, sdpr = 1, lastDrawn = -1;
    var theta = 0, target = 0, flipping = false, fFrom = 0, fTo = 0, fT0 = 0, fDur = 1, flipAnim = null, running = false;
    var EASE = 'cubic-bezier(0.55, 0, 0.25, 1.08)';   // eases in and out, overshoots a little at the end

    /* The strap is drawn row by row. Each row is turned by theta * (how far down it is),
       so the top stays facing front, the bottom turns with the card, and the ribbon twists in between. */
    function makeTex(text) {
      var t = document.createElement('canvas'); t.width = sw; t.height = sh;
      var g = t.getContext('2d'), d = sdpr, x, y;
      var base = g.createLinearGradient(0, 0, sw, 0);
      base.addColorStop(0, '#120d33'); base.addColorStop(0.5, '#2d2370'); base.addColorStop(1, '#120d33');
      g.fillStyle = base; g.fillRect(0, 0, sw, sh);
      g.fillStyle = 'rgba(255,255,255,0.07)';
      for (y = 0; y < sh; y += 3 * d) g.fillRect(0, y, sw, d);
      g.fillStyle = 'rgba(0,0,0,0.28)';
      for (x = 0; x < sw; x += 3 * d) g.fillRect(x, 0, d, sh);
      g.strokeStyle = 'rgba(255,190,130,0.6)'; g.lineWidth = 1.6 * d; g.setLineDash([5 * d, 4 * d]);
      [sw * 0.11, sw * 0.89].forEach(function (sx) { g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx, sh); g.stroke(); });
      g.setLineDash([]);
      var label = [text, text, text].join('  ✦  ');
      var size = Math.round(sw * 0.4);
      g.save(); g.translate(sw / 2, sh / 2); g.rotate(Math.PI / 2);
      g.fillStyle = '#ffd9b3'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '400 ' + size + 'px Anton, Impact, sans-serif';
      if ('letterSpacing' in g) g.letterSpacing = Math.round(size * 0.12) + 'px';
      var wide = g.measureText(label).width;
      if (wide > sh * 0.92) { size = Math.floor(size * sh * 0.92 / wide); g.font = '400 ' + size + 'px Anton, Impact, sans-serif'; }
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowOffsetY = d;
      g.fillText(label, 0, 0); g.restore();
      var edge = g.createLinearGradient(0, 0, sw, 0);
      edge.addColorStop(0, 'rgba(0,0,0,0.45)'); edge.addColorStop(0.12, 'rgba(0,0,0,0)');
      edge.addColorStop(0.88, 'rgba(0,0,0,0)'); edge.addColorStop(1, 'rgba(0,0,0,0.45)');
      g.fillStyle = edge; g.fillRect(0, 0, sw, sh);
      var sheen = g.createLinearGradient(0, 0, sw, 0);
      sheen.addColorStop(0.28, 'rgba(255,255,255,0)'); sheen.addColorStop(0.48, 'rgba(255,255,255,0.14)'); sheen.addColorStop(0.68, 'rgba(255,255,255,0)');
      g.fillStyle = sheen; g.fillRect(0, 0, sw, sh);
      var shade = g.createLinearGradient(0, sh, 0, sh * 0.78);
      shade.addColorStop(0, 'rgba(0,0,0,0.55)'); shade.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = shade; g.fillRect(0, sh * 0.78, sw, sh * 0.22);
      return t;
    }
    function measure() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = strapCv.offsetWidth, h = strapCv.offsetHeight;
      if (!w || !h) return;
      var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (pw === sw && ph === sh && dpr === sdpr && texF) return;
      sw = pw; sh = ph; sdpr = dpr; strapCv.width = pw; strapCv.height = ph;
      var cf = makeTex(strapCv.getAttribute('data-front') || 'YOUR NAME');
      var cb = makeTex(strapCv.getAttribute('data-back') || 'PORTFOLIO');
      var gen = ++texGen;
      texF = cf; texB = cb;
      if (window.createImageBitmap) {   // bitmaps are immutable, so drawing from them is cheaper than drawing from a canvas
        createImageBitmap(cf).then(function (bm) { if (gen === texGen) texF = bm; }, function () {});
        createImageBitmap(cb).then(function (bm) { if (gen === texGen) texB = bm; }, function () {});
      }
    }
    function drawStrap() {
      if (!texF) return;
      if (Math.abs(theta - lastDrawn) < 0.0002) return;
      lastDrawn = theta;
      sctx.globalCompositeOperation = 'source-over';
      sctx.clearRect(0, 0, sw, sh);
      if (theta === 0) { sctx.drawImage(texF, 0, 0); return; }
      var band = Math.max(2, Math.round(sdpr * 1.5)) * (lite ? 2 : 1);
      var shade = sctx.createLinearGradient(0, 0, 0, sh);
      for (var y = 0; y < sh; y += band) {
        var bh = Math.min(band, sh - y), mid = (y + bh / 2) / sh;
        var c = Math.cos(theta * mid), ac = Math.abs(c), wd = sw * ac;
        shade.addColorStop(mid, 'rgba(6,4,15,' + (ac < 0.98 ? ((1 - ac) * 0.5).toFixed(2) : '0') + ')');
        if (wd < 1) continue;
        sctx.drawImage(c >= 0 ? texF : texB, 0, y, sw, bh, (sw - wd) / 2, y, wd, bh);
      }
      sctx.globalCompositeOperation = 'source-atop';   // darkens only where the ribbon was drawn
      sctx.fillStyle = shade; sctx.fillRect(0, 0, sw, sh);
      sctx.globalCompositeOperation = 'source-over';
    }
    function rot(t) { return 'rotateY(' + (t * 57.29578).toFixed(3) + 'deg)'; }
    function applyTheta() { lower.style.transform = rot(theta); drawStrap(); }
    function bezier(x1, y1, x2, y2) {
      var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
      var cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      function X(t) { return ((ax * t + bx) * t + cx) * t; }
      function Y(t) { return ((ay * t + by) * t + cy) * t; }
      function D(t) { return (3 * ax * t + 2 * bx) * t + cx; }
      return function (x) {
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        var t = x, i, e, d;
        for (i = 0; i < 8; i++) { e = X(t) - x; if (Math.abs(e) < 1e-5) return Y(t); d = D(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
        var lo = 0, hi = 1; t = x;
        for (i = 0; i < 24; i++) { e = X(t); if (Math.abs(e - x) < 1e-5) break; if (e < x) lo = t; else hi = t; t = (lo + hi) / 2; }
        return Y(t);
      };
    }
    var ease = bezier(0.55, 0, 0.25, 1.08);
    function thetaAt(now) { return flipping ? fFrom + (fTo - fFrom) * ease((now - fT0) / fDur) : theta; }
    function flip() {
      if (!backDone && !flipping) {
        var go = false;
        var start = function () { if (go) return; go = true; doFlip(); };
        loadBack(start); setTimeout(start, 700);
        return;
      }
      doFlip();
    }
    function doFlip() {
      var now = performance.now();
      var cur = thetaAt(now);
      target = target ? 0 : Math.PI;
      if (reduce) { flipping = false; theta = target; applyTheta(); return; }
      fFrom = cur; fTo = target; fT0 = now;
      fDur = 1150 * Math.max(0.35, Math.abs(fTo - fFrom) / Math.PI);   // a reversal mid-turn takes proportionally less time
      flipping = true;
      busyUntil = now + fDur + 250;
      document.body.classList.add('flipping');
      if (lower.animate) {
        lower.style.transform = rot(fFrom);
        if (flipAnim) flipAnim.cancel();
        var anim = flipAnim = lower.animate([{ transform: rot(fFrom) }, { transform: rot(fTo) }], { duration: fDur, easing: EASE, fill: 'forwards' });
        anim.onfinish = function () {
          if (flipAnim !== anim) return;
          lower.style.transform = rot(fTo); anim.cancel(); flipAnim = null;
        };
      }
      wake();
    }
    measure(); applyTheta();
    window.addEventListener('resize', function () { measure(); lastDrawn = -1; drawStrap(); });
    if (document.fonts && document.fonts.load) {
      document.fonts.load('40px Anton').then(function () { texF = null; lastDrawn = -1; measure(); drawStrap(); }, function () {});
    }
    var heroVisible = true, hero = document.getElementById('launch');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        heroVisible = en[0].isIntersecting;
        document.body.classList.toggle('away', !heroVisible);
        if (heroVisible) wake();
      }, { root: document.getElementById('main'), threshold: 0 }).observe(hero);
    }
    /* The back of the card loads after everything else, then is painted once invisibly so the first flip does not stall */
    function warm() {
      if (flipping || drag) return;
      wrap.style.opacity = '0.01';
      lower.style.transform = 'rotateY(180deg)';
      requestAnimationFrame(function () { requestAnimationFrame(function () { applyTheta(); wrap.style.opacity = ''; }); });
    }
    var backImg = document.querySelector('img.card-img[data-src]'), backDone = !backImg, backStarted = false, backWaiters = [];
    function backFinish() {
      backDone = true;
      backWaiters.splice(0).forEach(function (f) { f(); });
      warm();
    }
    function loadBack(cb) {
      if (cb) { if (backDone) { cb(); return; } backWaiters.push(cb); }
      if (backDone || backStarted) return;
      backStarted = true;
      var src = backImg.getAttribute('data-src');
      backImg.removeAttribute('data-src');
      backImg.addEventListener('load', function () {
        if (backImg.decode) { backImg.decode().then(backFinish, backFinish); } else { backFinish(); }
      });
      backImg.addEventListener('error', backFinish);
      backImg.src = src;
    }
    pend.addEventListener('pointerenter', function () { loadBack(); }, { once: true });
    window.addEventListener('load', function () {
      setTimeout(function () { loadBack(); }, 12000);   // the back is hidden, so it must not compete with what the visitor sees first
    });
    var th = reduce ? 0.06 : 0.22, om = 0, drag = false, prev = performance.now();
    var tgt = 0, grabOff = 0, tilt = 0;   // tgt: มุมที่เมาส์ลากไป, grabOff: จุดที่จับการ์ด, tilt: การเอียงลึกแบบนุ่ม ๆ
    function pivot() { var r = wrap.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; }
    function ptrAngle(e) {
      var p = pivot();
      return Math.atan2(e.clientX - p.x, Math.max(e.clientY - p.y, 40));
    }
    function move(e) {
      tgt = Math.max(-MAX, Math.min(MAX, ptrAngle(e) - grabOff));
      wake();
    }
    pend.addEventListener('pointerdown', function (e) {
      drag = true; sx = e.clientX; sy = e.clientY; st = performance.now();
      grabOff = ptrAngle(e) - th;   // จับตรงไหนก็คงตำแหน่งนั้น การ์ดจะไม่กระชากไปหาเมาส์
      tgt = th;
      busyUntil = Infinity;
      try { pend.setPointerCapture(e.pointerId); } catch (err) {}
      pend.classList.add('grab');
      e.preventDefault();
      wake();
    });
    pend.addEventListener('pointermove', function (e) { if (drag) move(e); });
    function end() {
      drag = false; pend.classList.remove('grab');
      busyUntil = flipping ? busyUntil : performance.now() + 400;
      wake();
    }
    pend.addEventListener('pointerup', function (e) {
      var tap = Math.hypot(e.clientX - sx, e.clientY - sy) < 6 && performance.now() - st < 300;
      end();
      if (tap) flip();
    });
    pend.addEventListener('pointercancel', end);

    /* One frame loop that only runs while the card swings or the strap twists.
       When everything is still it stops, and the gentle idle sway is a CSS animation on the compositor. */
    function wake() {
      if (running) return;
      running = true; prev = performance.now();
      requestAnimationFrame(loop);
    }
    /* เงาสะท้อนบนก้อนเหล็ก: ขึ้นกับมุมที่บัตรหัน (พลิก + เอียง) และมุมที่แกว่ง เหมือนโลหะจริงที่สะท้อนแสงตามองศา */
    var clipEl = document.querySelector('.clip');
    function shine() {
      if (!clipEl) return;
      var yaw = theta + tilt * 0.01745, f = Math.sin(yaw) * 1.1 - th * 0.9, b = -Math.sin(yaw) * 1.1 - th * 0.9;
      clipEl.style.setProperty('--sp', Math.max(-1.8, Math.min(1.8, f)).toFixed(3));
      clipEl.style.setProperty('--spb', Math.max(-1.8, Math.min(1.8, b)).toFixed(3));
    }
    function loop(now) {
      var dt = Math.min((now - prev) / 1000, 0.05); prev = now;
      var busy = false;
      var n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n, i;   // แบ่งเป็นก้าวเล็ก ๆ ให้การแกว่งนุ่มและนิ่ง
      for (i = 0; i < n; i++) {
        if (drag) {
          // สปริงแบบ critically damped: ตามเมาส์แบบนุ่ม ไม่สั่น และได้ความเร็วจริงไว้ใช้ตอนปล่อย
          om += (420 * (tgt - th) - 2 * Math.sqrt(420) * om) * h;
        } else {
          om += (-K * Math.sin(th) - C * om) * h;
        }
        om = Math.max(-14, Math.min(14, om));
        th += om * h;
      }
      if (drag) busy = true;
      else if (Math.abs(th) < 0.002 && Math.abs(om) < 0.01) { th = 0; om = 0; }
      else busy = true;
      var tt = Math.max(-40, Math.min(40, om * 14));
      tilt += (tt - tilt) * (1 - Math.exp(-dt * 12));   // เอียงลึกแบบค่อย ๆ ตาม ไม่กระตุก
      if (Math.abs(tilt) < 0.05 && !busy) tilt = 0; else if (Math.abs(tilt) >= 0.05) busy = true;
      pend.style.transform = 'rotate(' + (-th).toFixed(4) + 'rad) rotateY(' + tilt.toFixed(2) + 'deg)';
      if (flipping) {
        var k = (now - fT0) / fDur;
        if (k >= 1) {
          flipping = false; theta = fTo;
          if (!flipAnim) lower.style.transform = rot(theta);
          document.body.classList.remove('flipping');
        } else {
          theta = fFrom + (fTo - fFrom) * ease(k);
          if (!lower.animate) lower.style.transform = rot(theta);   // old browsers: no compositor animation
          busy = true;
        }
        drawStrap();
      }
      shine();
      if (busy && heroVisible) requestAnimationFrame(loop); else running = false;
    }
    wake();
  })();

  /* ---------- Music (starts only after a click) ----------
     Plays audio/music.mp3 if the file exists. If it is missing, falls back to a soft synthesized ambient tone. */
  var BGM_VOLUME = 0.01;            // 0 to 1
  var ac = null, master = null, on = false, useSynth = false, fadeTimer = null;
  var bgm = document.getElementById('bgm');
  var sBtn = document.getElementById('sound'), iOn = document.getElementById('icon-on'), iOff = document.getElementById('icon-off');
  function build() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    ac = new Ctx();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    [110, 164.81, 220.5, 329.6].forEach(function (f, i) {
      var o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = (i - 1.5) * 4;
      var g = ac.createGain(); g.gain.value = 0.16 / (i + 1);
      o.connect(g); g.connect(master); o.start();
    });
    var lfo = ac.createOscillator(); lfo.frequency.value = 0.08;
    var lg = ac.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg); lg.connect(master.gain); lfo.start();
  }
  function synthOn() {
    useSynth = true;
    if (!ac) build();
    ac.resume(); master.gain.setTargetAtTime(0.35, ac.currentTime, 0.6);
  }
  function synthOff() {
    if (!ac) return;
    master.gain.setTargetAtTime(0, ac.currentTime, 0.3);
    setTimeout(function () { if (!on) ac.suspend(); }, 900);
  }
  function fade(to, done) {
    clearInterval(fadeTimer);
    fadeTimer = setInterval(function () {
      var v = bgm.volume, step = 0.04;
      v = v < to ? Math.min(to, v + step) : Math.max(to, v - step);
      bgm.volume = v;
      if (v === to) { clearInterval(fadeTimer); if (done) done(); }
    }, 40);
  }
  function setIcon() {
    iOn.hidden = !on; iOff.hidden = on;
    sBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    sBtn.setAttribute('aria-label', on ? 'ปิดเพลง' : 'เปิดเพลง');
  }
  sBtn.addEventListener('click', function () {
    on = !on;
    setIcon();
    try {
      if (on) {
        if (bgm && !useSynth) {
          bgm.volume = 0;
          var p = bgm.play();
          if (p && p.then) {
            p.then(function () { if (on) fade(BGM_VOLUME); }, function () { if (on) synthOn(); });
          } else { fade(BGM_VOLUME); }
        } else { synthOn(); }
      } else {
        if (useSynth) synthOff();
        if (bgm && !bgm.paused) fade(0, function () { bgm.pause(); });
      }
    } catch (err) { on = false; setIcon(); }
  });

  /* ---------- Copy email ---------- */
  var copy = document.getElementById('copy'), mail = document.getElementById('mail');
  copy.addEventListener('click', function () {
    var done = function () { copy.textContent = 'คัดลอกแล้ว'; setTimeout(function () { copy.textContent = 'คัดลอก'; }, 1800); };
    var fallback = function () {
      var r = document.createRange(); r.selectNodeContents(mail);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      copy.textContent = 'เลือกข้อความแล้ว';
    };
    try {
      navigator.clipboard.writeText(mail.textContent).then(done, fallback);
    } catch (err) { fallback(); }
  });
  /* ---------- Contact form ---------- */
  // วางลิงก์ Formspree ของคุณที่นี่ เช่น 'https://formspree.io/f/xxxxxxxx'
  // ถ้ายังว่างไว้ ฟอร์มจะตรวจข้อมูลให้ แต่ยังไม่ส่งข้อความไปไหน
  var FORM_ENDPOINT = '';
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var sendBtn = document.getElementById('send');
  function say(msg, cls) { status.textContent = msg; status.className = 'form-status' + (cls ? ' ' + cls : ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    Array.prototype.forEach.call(form.querySelectorAll('input, textarea'), function (f) {
      var bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value.trim()));
      f.parentNode.classList.toggle('bad', bad);
      if (bad) ok = false;
    });
    if (!ok) { say('กรอกให้ครบและตรวจอีเมลอีกครั้งนะ', 'err'); return; }
    if (!FORM_ENDPOINT) { say('ฟอร์มยังไม่ได้ตั้งค่าปลายทาง ใส่ลิงก์ Formspree ใน script.js ก่อนจึงจะส่งได้', 'err'); return; }
    sendBtn.disabled = true; say('กำลังส่ง...');
    fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form) })
      .then(function (r) {
        if (r.ok) { form.reset(); say('ส่งข้อความแล้ว ขอบคุณที่ทักมา', 'ok'); }
        else { say('ส่งไม่สำเร็จ ลองใหม่อีกครั้งหรือส่งอีเมลโดยตรง', 'err'); }
      })
      .catch(function () { say('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง', 'err'); })
      .then(function () { sendBtn.disabled = false; });
  });
})();

/* แสงตามเมาส์ + ขอบวิบวับบนการ์ดผลงาน (bindGlint ถูกเรียกซ้ำเมื่อสร้างการ์ดจากโฟลเดอร์รูป) */
(function () {
  var io = null, hoverOk = window.matchMedia('(hover: hover)').matches;
  function bind(list) {
    if (!list || !list.length) return;
    if ('IntersectionObserver' in window) {
      if (!io) io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle('in-view', e.isIntersecting); });
      }, { rootMargin: '80px' });
      Array.prototype.forEach.call(list, function (el) { io.observe(el); });
    } else {
      Array.prototype.forEach.call(list, function (el) { el.classList.add('in-view'); });
    }
    if (!hoverOk) return;
    Array.prototype.forEach.call(list, function (el) {
      var raf = 0, x = 0, y = 0;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        x = e.clientX - r.left; y = e.clientY - r.top;
        if (!raf) raf = requestAnimationFrame(function () {
          raf = 0;
          el.style.setProperty('--mx', x + 'px');
          el.style.setProperty('--my', y + 'px');
        });
      });
    });
  }
  window.bindGlint = bind;
  bind(document.querySelectorAll('.glint'));
})();


/* ---------- ตัวเลขสถิติ ---------- */
(function () {
  var $ = function (id) { return document.getElementById(id); };

  /* นับตัวเลขสถิติเมื่อเลื่อนมาเห็น */
  var nums = document.querySelectorAll('.stat-num');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, to = +el.getAttribute('data-count') || 0, t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / 900);
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(nums, function (n) { n.textContent = '0'; io.observe(n); });
  }

})();


/* ---------- สีและปกการ์ดเพลงเปลี่ยนตามเพลงที่เล่นใน Spotify ---------- */
(function () {
  var PLAYLIST_ID = '3TVNRzGhtX9vNgT4y3FaaG';   /* รหัสเพลย์ลิสต์ Spotify ของคุณ */
  var box = document.getElementById('music'), host = document.getElementById('spotify-embed');
  if (!box || !host) return;
  var chip = document.getElementById('now-chip'), img = document.getElementById('now-img'), ttl = document.getElementById('now-title');
  var last = '', lastLog = '', lastDur = 0, started = false;

  function oembed(url) {
    return fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(url)).then(function (r) { return r.json(); });
  }
  function tint(src) {            /* หาสีเด่นจากปก */
    var im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = function () {
      try {
        var cv = document.createElement('canvas'); cv.width = cv.height = 16;
        var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, 16, 16);
        var d = cx.getImageData(0, 0, 16, 16).data, r = 0, g = 0, b = 0, w = 0;
        for (var i = 0; i < d.length; i += 4) {
          var mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), k = mx - mn + 12;
          r += d[i] * k; g += d[i + 1] * k; b += d[i + 2] * k; w += k;
        }
        r /= w; g /= w; b /= w;
        var top = Math.max(r, g, b) || 1, s = top < 170 ? 170 / top : 1;
        box.style.setProperty('--mc', Math.min(255, Math.round(r * s)) + ',' + Math.min(255, Math.round(g * s)) + ',' + Math.min(255, Math.round(b * s)));
      } catch (e) { /* อ่านสีไม่ได้ ใช้สีเดิม */ }
    };
    im.src = src;
  }
  function show(info, isTrack) {
    if (!info || !info.thumbnail_url) return;
    box.style.setProperty('--cover', 'url("' + info.thumbnail_url + '")');
    if (isTrack) {                /* ช่อง "กำลังเล่น" แสดงเฉพาะเมื่อรู้แน่ว่าเพลงไหน */
      img.src = info.thumbnail_url; ttl.textContent = info.title || '';
      chip.hidden = false;
    }
    tint(info.thumbnail_url);
  }
  function setTrack(uri) {
    var id = String(uri).split(':')[2];
    if (!id || uri === last) return;
    last = uri;
    oembed('https://open.spotify.com/track/' + id).then(function (i) { show(i, true); }).catch(function () {});
  }
  function boot() {
    if (started) return; started = true;
    oembed('https://open.spotify.com/playlist/' + PLAYLIST_ID).then(function (i) { if (!last) show(i); }).catch(function () {});
    window.onSpotifyIframeApiReady = function (api) {
      try {
        api.createController(host, { uri: 'spotify:playlist:' + PLAYLIST_ID, width: '100%', height: 352 }, function (ctl) {
          ctl.addListener('playback_update', function (e) {
            var d = (e && e.data) || {}, u = d.playingURI || d.uri;
            if (window.console && (u !== lastLog || d.duration !== lastDur)) console.log('[spotify]', u, d.duration);
            lastLog = u;
            if (u && /^spotify:track:/.test(u)) { setTrack(u); lastDur = d.duration; }
            else if (d.duration && d.duration !== lastDur) {     /* Spotify ไม่บอกว่าเพลงไหน: เปลี่ยนสีตามความยาวเพลงแทน */
              lastDur = d.duration;
              var h = (Math.round(d.duration / 1000) * 79) % 360, c = (1 - Math.abs(2 * 0.58 - 1)) * 0.8, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = 0.58 - c / 2, rgb;
              rgb = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
              box.style.setProperty('--mc', rgb.map(function (v) { return Math.round((v + m) * 255); }).join(','));
            }
          });
        });
      } catch (e) { /* ใช้ตัวฝังธรรมดาต่อ */ }
    };
    var s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); boot(); } }, { rootMargin: '400px' });
    io.observe(box);
  } else { boot(); }
})();


/* ---------- รูปจริง -> ร่างอนิเมะ (ชี้เมาส์หรือแตะ) ---------- */
(function () {
  var p = document.getElementById('portrait');
  if (!p) return;
  var raf = 0, ex = 0, ey = 0;
  function at(e) {
    ex = e.clientX; ey = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var r = p.getBoundingClientRect();
      p.style.setProperty('--rx', (ex - r.left).toFixed(1) + 'px');
      p.style.setProperty('--ry', (ey - r.top).toFixed(1) + 'px');
    });
  }
  p.addEventListener('pointerenter', at);
  p.addEventListener('pointermove', at);

  /* มือถือ/แท็บเล็ต: วางนิ้วค้าง = เหมือนเมาส์ชี้ (วงตามนิ้ว) ยกนิ้ว = ปิด
     แตะเร็ว ๆ = สลับเป็นร่างอนิเมะเต็มรูป (เหมือนเดิม) */
  var t0 = 0, sx = 0, sy = 0, held = false;
  function endTouch() { p.classList.remove('touch'); }
  p.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    at(e);
    p.classList.add('touch', 'used');
    t0 = Date.now(); sx = e.clientX; sy = e.clientY; held = false;
  });
  p.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse' || !p.classList.contains('touch')) return;
    if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) held = true;
  });
  p.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'mouse') return;
    if (Date.now() - t0 > 280) held = true;
    endTouch();
  });
  p.addEventListener('pointercancel', endTouch);     // เบราว์เซอร์เริ่มเลื่อนหน้า = ปิดวง
  p.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') endTouch(); });
  p.addEventListener('contextmenu', function (e) { if (window.matchMedia('(hover: none)').matches) e.preventDefault(); });
  p.addEventListener('click', function () {
    if (!window.matchMedia('(hover: none)').matches) return;
    if (held) { held = false; return; }              // เป็นการกดค้าง/ลาก ไม่ใช่การแตะ
    p.classList.toggle('on'); p.classList.add('used');
  });
  p.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.classList.toggle('on'); }
  });
})();