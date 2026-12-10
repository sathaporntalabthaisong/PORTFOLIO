/* sfx.js: ระบบเสียงกลางของเว็บ (ใช้ร่วมกันทั้ง index.html และ Project.html)
   โหลดไฟล์นี้ก่อน project.js / script.js:  <script src="sfx.js"></script>
   เข้าถึงจากที่อื่นได้ที่ window.SFX  เช่น SFX.play('press') */
  /* ---------- เสียงโฮโลแกรมโทนอวกาศ: ฟุ้ง นุ่ม คลุมเป็นหมอกเดียวกัน (สังเคราะห์ด้วย Web Audio ไม่ต้องมีไฟล์เสียง) ----------
     ทุกเสียงใช้บันไดเสียงเดียวกัน (D ไมเนอร์ เพนทาโทนิก: D F G A C) จึงเข้ากันเสมอ
     ตัดความแหลมออกทั้งระบบ (โลว์พาสที่ master) / ก้องยาวและมืดแบบห้วงอวกาศ / เอคโค่ที่ค่อย ๆ จางลง
     ปุ่ม: press = ตุบลึก+แก๊กคม (แน่น เล่นตอนกดลง)   btnHover = ติ๊กคม+บวิ๊บสั้น ๆ ตอนชี้   (ทางตรง ไม่มีก้อง)
     โฮโลแกรม: hover = ติ๊กคม+หางระยิบ   unfold = เมฆเสียงต่ำค่อย ๆ พองขึ้นแล้วภาพกาง   open = ตุบลึก + โน้ตลอยยาว
     tick = ติ๊กคมเบา   close = เมฆเสียงยุบลงและจางหาย
     ปรับความดังที่ MASTER (0 - 1)   ปุ่ม SFX มุมซ้ายล่างใช้เปิด/ปิด (จำค่าไว้ใน localStorage) */
(function () {
  var MASTER = 0.9;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sfx = (function () {
    var ctx = null, master = null, out = null, dry = null, noise = null, on = true, lastAt = {};
    var hoverOK = window.matchMedia('(hover: hover)').matches;
    try { on = localStorage.getItem('holo-sfx') !== 'off'; } catch (e) {}

    /* ห้องก้องใหญ่แบบอวกาศ: หางยาว ~4 วินาที กรองให้มืดและนุ่ม */
    function impulse(sec) {
      var n = Math.round(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
      for (var c = 0; c < 2; c++) {
        var d = b.getChannelData(c), lp = 0;
        for (var i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.3; d[i] = lp * Math.pow(1 - i / n, 2.2); }
      }
      return b;
    }

    /* เบราว์เซอร์ให้เล่นเสียงได้หลังผู้ใช้กด/แตะอย่างน้อยหนึ่งครั้ง จึงสร้าง AudioContext ตอนนั้น */
    function init() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
      var soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 5200; soft.Q.value = 0.5;   // ตัดความแหลมทั้งระบบ
      master = ctx.createGain(); master.gain.value = MASTER; master.connect(soft); soft.connect(comp); var sh = ctx.createWaveShaper(), cv = new Float32Array(1024), qi;      // ซอฟต์คลิปเปอร์: เผื่อเสียงหลุดเพดาน จะเป็นการบีบนุ่ม ๆ ไม่ใช่แตกพร่า
      for (qi = 0; qi < 1024; qi++) { var xq = qi / 512 - 1; cv[qi] = Math.tanh(xq * 1.4) / Math.tanh(1.4); }
      sh.curve = cv; sh.oversample = '2x'; comp.connect(sh); sh.connect(ctx.destination);
      dry = ctx.createGain(); dry.gain.value = 0.55; var dm = ctx.createGain(), lim = ctx.createDynamicsCompressor(); dm.gain.value = MASTER;
      lim.threshold.value = -8; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;   // ลิมิตเตอร์: เสียงการ์ดซ้อนกันก็ไม่ล้น
      dry.connect(dm); dm.connect(lim); lim.connect(comp);                                       // ทางตรง ไม่ผ่านก้อง (เสียงการ์ด)
      out = ctx.createGain(); out.gain.value = 0.7; out.connect(master);                                        // เสียงตรง (ลดลง ให้เสียงก้องนำ)
      var conv = ctx.createConvolver(), send = ctx.createGain(), wetLp = ctx.createBiquadFilter(), wet = ctx.createGain();
      conv.buffer = impulse(4); send.gain.value = 1; wetLp.type = 'lowpass'; wetLp.frequency.value = 3200; wet.gain.value = 1.1;
      out.connect(send); send.connect(conv); conv.connect(wetLp); wetLp.connect(wet); wet.connect(master);          // ก้องมืด
      var dly = ctx.createDelay(1), dLp = ctx.createBiquadFilter(), fb = ctx.createGain(), dOut = ctx.createGain();   // เอคโค่ที่ทุ้มลงทุกรอบ
      dly.delayTime.value = 0.28; dLp.type = 'lowpass'; dLp.frequency.value = 2200; fb.gain.value = 0.38; dOut.gain.value = 0.35;
      out.connect(dly); dly.connect(dLp); dLp.connect(fb); fb.connect(dly); dLp.connect(dOut); dOut.connect(master); dOut.connect(send);
      var len = Math.round(ctx.sampleRate * 1.5), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      noise = buf;

    }
    ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, init, { once: true, passive: true, capture: true }); });

    function env(g, t, vol, atk, dur) {
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    /* โทนไซน์นุ่ม ไล่ระดับเสียง f0 -> f1 (atk ยาว = นุ่มขึ้น ไม่มีจังหวะคม) */
    function tone(f0, f1, dur, type, vol, delay, atk) {
      var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      env(g, t, vol, atk || 0.025, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
    /* ระยิบลอย: ไซน์สองตัวเหลื่อมกัน หางยาว */
    function shimmer(f, dur, vol, delay) {
      [-7, 7].forEach(function (det) {
        var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; o.detune.value = det;
        env(g, t, vol, 0.03, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
      });
    }
    /* เมฆเสียง: หลายโน้ตซ้อนกัน เหลื่อมกันเล็กน้อย ผ่านโลว์พาส ค่อย ๆ พองขึ้นแล้วจางหาย */
    function cloud(freqs, dur, vol, delay, atkFrac, cutoff) {
      var t = ctx.currentTime + (delay || 0), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = 'lowpass'; lp.frequency.value = cutoff || 1100; lp.Q.value = 0.7;
      env(g, t, vol, dur * atkFrac, dur); lp.connect(g); g.connect(out);
      freqs.forEach(function (f, i) {
        [-8, 6].forEach(function (det) {
          var o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = det;
          o.connect(lp); o.start(t); o.stop(t + dur + 0.05);
        });
      });
    }
    /* ลมอวกาศ: นอยส์ผ่านแบนด์พาส Q ต่ำ ฟังเหมือนอากาศเคลื่อน */
    function whoosh(f0, f1, dur, vol, delay, q, peak) {
      var t = ctx.currentTime + (delay || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; f.type = 'bandpass'; f.Q.value = q || 0.6;
      f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      env(g, t, vol, dur * (peak || 0.45), dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05);
    }

    /* ---------- เสียง UI แบบแน่น: ทางตรง ไม่ผ่านก้อง/เอคโค่ จึงสั้น คม มีน้ำหนัก ----------
       snap = นอยส์สั้นมากดับทันที = เสียง "แก๊ก/ติ๊ก" คม ๆ ของปุ่ม
       pip  = โทนสั้นที่ไล่ระดับเสียงเร็ว = "ตุบ" (ความถี่ต่ำ) หรือ "บิ๊บ" (ความถี่สูง) */
    function snap(delay, dur, f, q, vol, type) {
      var t = ctx.currentTime + (delay || 0), src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = noise; fl.type = type || 'highpass'; fl.frequency.value = f; fl.Q.value = q;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.0008 + dur);
      src.connect(fl); fl.connect(g); g.connect(dry); src.start(t, Math.random() * 0.9); src.stop(t + dur + 0.02);
    }
    function pip(delay, f0, f1, dur, vol, type, atk) {
      var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain(), a = atk || 0.002;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dry); o.start(t); o.stop(t + dur + 0.02);
    }

    var SOUNDS = {
      /* ชี้แผ่นภาพโฮโลแกรม: ติ๊กคม + บวิ๊บไล่ขึ้นเร็ว (ทางตรง) แล้วมีหางระยิบบาง ๆ ตามโทนอวกาศ */
      hover: { gap: 90, run: function () {
        snap(0, 0.008, 6500, 2, 0.38, 'bandpass');
        pip(0, 700, 3000, 0.07, 0.17, 'triangle', 0.004);
        tone(2349, 2349, 0.12, 'sine', 0.025, 0.03, 0.01);
        shimmer(1760, 0.6, 0.012, 0.04);
      } },
      /* เมฆเสียงต่ำพองขึ้นช้า ๆ + ลมอวกาศ + โน้ตระยิบลอยไล่ขึ้นในบันไดเสียงเดียวกัน */
      unfold: { gap: 700, run: function () {
        cloud([73.4, 110, 146.8, 220, 293.7], 2.6, 0.10, 0, 0.5, 900);
        whoosh(300, 2400, 1.2, 0.035, 0, 0.5);
        tone(147, 587, 1.2, 'sine', 0.03, 0, 0.5);
        [587, 698, 880, 1047, 1175].forEach(function (f, i) { shimmer(f, 1.5, 0.017, 0.5 + i * 0.1); });
        shimmer(1760, 2.0, 0.02, 1.0);
      } },
      /* ตุบลึกนุ่ม + เมฆเสียงบาง + สองโน้ตลอยยาว */
      open: { gap: 160, run: function () {
        tone(98, 49, 0.3, 'sine', 0.12, 0, 0.012);
        cloud([146.8, 220, 349, 440], 1.7, 0.06, 0, 0.25, 1300);
        tone(880, 880, 0.6, 'sine', 0.04, 0.05, 0.035);
        tone(1175, 1175, 0.8, 'sine', 0.04, 0.15, 0.04);
        shimmer(1760, 1.4, 0.018, 0.15);
        whoosh(1200, 3500, 0.25, 0.025, 0, 0.5);
      } },
      /* ปุ่มทั่วไป: ชี้ = ติ๊กคม + บวิ๊บสั้น ๆ ไล่ขึ้น + ตุบเบา ๆ ให้ไม่บาง (สั้นไม่ถึง 0.07 วินาที ไม่รบกวนเวลาเมาส์ผ่านบ่อย ๆ) */
      btnHover: { gap: 70, run: function () {
        snap(0, 0.008, 6500, 2, 0.30, 'bandpass');
        pip(0, 900, 2400, 0.045, 0.13, 'triangle', 0.004);
        pip(0.012, 130, 100, 0.03, 0.10);
      } },
      /* ปุ่มทั่วไป: กด = ตุบลึก (น้ำหนัก) + แก๊กคม (ตัวปุ่ม) + เสียงตัวเครื่อง + โน้ตยืนยันบาง ๆ  เล่นตอนกดลง ไม่รอปล่อย */
      press: { gap: 100, run: function () {
        pip(0, 240, 80, 0.10, 0.45);
        snap(0, 0.014, 3500, 1, 0.45, 'highpass');
        pip(0, 700, 400, 0.05, 0.14, 'triangle');
        tone(1568, 2093, 0.10, 'sine', 0.035, 0.02, 0.004);
      } },
      /* เลื่อนรูปในภาพขยาย: ติ๊กคมสั้น ๆ */
      tick: { gap: 55, run: function () {
        snap(0, 0.006, 5500, 1.5, 0.26, 'bandpass');
        pip(0, 1800, 2400, 0.04, 0.11, 'triangle', 0.003);
      } },
      /* เมฆเสียงยุบลง เสียงต่ำไหลลงและจางหายไปในความก้อง */
      close: { gap: 160, run: function () {
        tone(440, 110, 0.9, 'sine', 0.05, 0, 0.05);
        cloud([110, 146.8, 220], 1.3, 0.06, 0, 0.12, 700);
        whoosh(2500, 200, 1.0, 0.03, 0, 0.5);
      } }
    };
    function play(name, arg) {
      if (!on || !ctx || ctx.state !== 'running') return;
      var s = SOUNDS[name], now = performance.now();
      if (!s || now - (lastAt[name] || 0) < s.gap) return;
      lastAt[name] = now; s.run(arg);
    }

    /* กลับมาจากแคช (ปุ่ม Back ของเบราว์เซอร์) หลังถูก hush ตอนวาร์ป: เปิดเสียงกลับ */
    window.addEventListener('pageshow', function (e) { if (e.persisted && ctx && ctx.state === 'suspended') ctx.resume(); });

    /* ปุ่มและลิงก์ทั้งหน้า (ทั้งหน้าแรกและหน้าผลงาน): เมนู / Back / breadcrumb / ปุ่ม .btn / ไอคอนโซเชียล / ปุ่มข้างจอ / การ์ดผลงาน (ไม่รวมรูป About) / ก่อนหน้า-ถัดไป
       เพิ่มปุ่มใหม่ให้มีเสียง: ใส่ selector ต่อท้าย BTN ด้านล่าง */
    var BTN = '.pj-back, .btn, .menu a, .brand, .crumbs a, .pj-nav a, .sfx-toggle, .rail button, .icon-btn, .social, .project';
    document.addEventListener('mouseover', function (e) {
      if (!hoverOK || !e.target.closest) return;
      var b = e.target.closest(BTN);
      if (!b || b.closest('.holo-lb') || (e.relatedTarget && b.contains(e.relatedTarget))) return;
      play('btnHover');
    });
    /* กด: เล่นเสียงตอนนิ้ว/เมาส์ "กดลง" (pointerdown) ไม่รอปล่อย ให้รู้สึกแน่นทันทีเหมือนกดปุ่มจริง
       กดด้วยคีย์บอร์ด (Enter/Space) ไม่มี pointerdown จึงเล่นตอน click แทน (e.detail === 0) */
    function pressTarget(e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !e.target.closest) return null;
      var t = e.target.closest(BTN + ', a[data-warp]');
      return (!t || t.closest('.holo-lb') || t.classList.contains('sfx-toggle')) ? null : t;
    }
    document.addEventListener('pointerdown', function (e) { if (pressTarget(e)) play('press'); }, true);
    document.addEventListener('click', function (e) {
      var t = pressTarget(e);
      if (!t) return;
      if (t.hasAttribute('data-warp') && !reduce) { sfx.hush(); return; }      // เสียงวาร์ปอยู่ใน Warp.js (ใช้ร่วมทุกหน้า)
      if (e.detail === 0) play('press');                                       // กดด้วยคีย์บอร์ด
    }, true);

    /* ปุ่มเปิด/ปิดเสียง */
    var SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path class="wave" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    function button() {
      if (document.querySelector('.sfx-toggle')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sfx-toggle'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', 'เปิด/ปิดเสียงเอฟเฟกต์'); b.innerHTML = SPK + '<span>SFX</span>';
      b.addEventListener('click', function () {
        if (on) play('tick');
        on = !on; b.setAttribute('aria-pressed', on ? 'true' : 'false');
        try { localStorage.setItem('holo-sfx', on ? 'on' : 'off'); } catch (e) {}
        if (on) { init(); setTimeout(function () { play('hover'); }, 30); }
      });
      document.body.appendChild(b);
    }

    return { play: play, hover: function () { play('hover'); }, unfold: function () { play('unfold'); }, open: function () { play('open'); },
             tick: function () { play('tick'); }, close: function () { play('close'); }, button: button,
             hush: function () { if (ctx && ctx.state === 'running') ctx.suspend(); } };
  })();


  window.SFX = sfx;

  /* ---------- สไตล์ปุ่ม SFX (ใส่ในไฟล์นี้เอง จึงใช้ได้ทุกหน้าโดยไม่ต้องพึ่ง CSS ของหน้านั้น) ---------- */
  var css = [
    '.sfx-toggle{position:fixed;left:max(1rem,env(safe-area-inset-left));bottom:max(1rem,env(safe-area-inset-bottom));z-index:900;',
    'display:inline-flex;align-items:center;gap:.45rem;padding:.5rem .85rem;border-radius:999px;cursor:pointer;',
    'border:1px solid rgba(125,230,255,.5);background:rgba(6,4,15,.78);color:#aef0ff;',
    'font:600 .72rem var(--f-mono,ui-monospace,monospace);letter-spacing:.1em;transition:color .2s,border-color .2s,background .2s}',
    '.sfx-toggle svg{width:16px;height:16px}',
    '.sfx-toggle:hover{background:rgba(125,230,255,.14);border-color:#fff}',
    '.sfx-toggle[aria-pressed="false"]{color:var(--muted,#8f89b3);border-color:var(--line,rgba(255,255,255,.18))}',
    '.sfx-toggle[aria-pressed="false"] .wave{display:none}'
  ].join('');

  function ready(f) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); }
  ready(function () {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    sfx.button();

  });
})();