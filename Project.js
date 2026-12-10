(function () {
  /* ไอคอนของชิปเทคโนโลยี: ใช้ไอคอนจริงจาก CDN (Devicon / Simple Icons)
     ใส่ชื่อ tag เป็นตัวพิมพ์เล็กทั้งหมด ถ้าชื่อไม่อยู่ในรายการจะใช้ไอคอน </> แทน
     เพิ่มไอคอนใหม่: devicon.dev -> DEV + 'ชื่อ/ชื่อ-original.svg'
                    simpleicons.org -> SI + 'ชื่อ/white' (สีขาว เหมาะกับพื้นมืด) */
  var DEV = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/';
  var SI = 'https://cdn.simpleicons.org/';
  var ICONS = {
    'html':       DEV + 'html5/html5-original.svg',
    'css':        DEV + 'css3/css3-original.svg',
    'javascript': DEV + 'javascript/javascript-original.svg',
    'sql':        DEV + 'mysql/mysql-original.svg',
    'sqlite':     DEV + 'sqlite/sqlite-original.svg',
    'node.js':    DEV + 'nodejs/nodejs-original.svg',
    'react':      DEV + 'react/react-original.svg',
    'vite':       DEV + 'vitejs/vitejs-original.svg',
    'tailwind':   DEV + 'tailwindcss/tailwindcss-original.svg',
    'github':     SI + 'github/white',
    'three.js':   SI + 'threedotjs/white'
  };
  /* ไอคอนการ์ด Tech Stack (ชื่อเป็นตัวพิมพ์เล็ก) ถ้าไม่มีในรายการหรือรูปโหลดไม่ได้ จะแสดงเป็นตัวอักษรย่อแทน */
  var TECHS = {
    'html': DEV + 'html5/html5-original.svg', 'html5': DEV + 'html5/html5-original.svg', 'css': DEV + 'css3/css3-original.svg', 'css3': DEV + 'css3/css3-original.svg',
    'javascript': DEV + 'javascript/javascript-original.svg', 'js': DEV + 'javascript/javascript-original.svg', 'typescript': DEV + 'typescript/typescript-original.svg',
    'react': DEV + 'react/react-original.svg', 'vue': DEV + 'vuejs/vuejs-original.svg', 'next.js': SI + 'nextdotjs/white', 'vite': DEV + 'vitejs/vitejs-original.svg',
    'three.js': SI + 'threedotjs/white', 'tailwind': DEV + 'tailwindcss/tailwindcss-original.svg', 'bootstrap': DEV + 'bootstrap/bootstrap-original.svg',
    'node.js': DEV + 'nodejs/nodejs-original.svg', 'python': DEV + 'python/python-original.svg', 'php': DEV + 'php/php-original.svg', 'java': DEV + 'java/java-original.svg',
    'mysql': DEV + 'mysql/mysql-original.svg', 'sql': DEV + 'mysql/mysql-original.svg', 'sqlite': DEV + 'sqlite/sqlite-original.svg', 'mongodb': DEV + 'mongodb/mongodb-original.svg',
    'supabase': DEV + 'supabase/supabase-original.svg', 'firebase': DEV + 'firebase/firebase-original.svg', 'xampp': DEV + 'xampp/xampp-original.svg',
    'git': DEV + 'git/git-original.svg', 'github': SI + 'github/white', 'vercel': SI + 'vercel/white', 'font awesome': DEV + 'fontawesome/fontawesome-original.svg', 'figma': DEV + 'figma/figma-original.svg'
  };
  var CODE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#5ad6e6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></svg>';
  var ARROW_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>';
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  var TECH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/><path d="m14.5 4-5 16" opacity="0.7"/></svg>';

  var root = document.getElementById('pj');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function techCard(t, i) {
    var name = typeof t === 'string' ? t : t.name, src = (t && t.src) || TECHS[String(name).toLowerCase()];
    var badge = '<span class="tc-badge">' + String(name).replace(/[^A-Za-z0-9\u0E00-\u0E7F]/g, '').slice(0, 2).toUpperCase() + '</span>';
    var ico = src ? '<img src="' + src + '" alt="" width="64" height="64" loading="lazy" decoding="async" data-b="' + badge.replace(/"/g, '&quot;') + '" onerror="this.outerHTML=this.getAttribute(\'data-b\')">' : badge;
    return '<div class="tc" style="--i:' + i + '"><span class="tc-ico">' + ico + '</span><b>' + name + '</b></div>';
  }
  var CERTS = [];   // รูปทั้งหมดของหน้าแบบรูปเป็นหลัก (ใช้เปิดใน lightbox)

  function chip(name) {
    var src = ICONS[String(name).toLowerCase()], html;
    if (src) html = '<img src="' + src + '" alt="" width="22" height="22" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
    else html = CODE_ICON;          // ไม่มีในรายการ ใช้ไอคอน </> เหมือนเดิม
    return '<span class="pj-chip">' + html + name + '</span>';
  }

  /* ---------- จอโฮโลแกรม: ภาพหลายรูปลอยเป็นแผ่น ชี้แล้วกางออก คลิกเพื่อขยาย ---------- */
  var HOLO = {};   // เก็บรูปของแต่ละผลงานไว้ให้ lightbox
  /* ลำแสงโค้ง + เส้นแสงพุ่งขึ้นจากขอบวงฐาน: SVG นิ่งสร้างครั้งเดียว
     ขอบล่างเป็นวงรีเท่าวงสว่างของฐาน ขอบบนโค้งตามแผ่นภาพ มีเส้นตารางโค้งเหมือนทรงกระบอก */
  var BEAM = (function () {
    var g = '', p = '', i, y, t, xl, xr, ry, f, s, yb, len, front;
    for (i = 1; i <= 4; i++) {                       // เส้นวงโค้งแนวนอน
      y = 5 + i * 16.6; t = (y - 5) / 83; xl = 16 * t; xr = 100 - 16 * t; ry = 5 + 3.7 * t;
      g += 'M' + xl.toFixed(1) + ' ' + y.toFixed(1) + 'A' + ((xr - xl) / 2).toFixed(1) + ' ' + ry.toFixed(1) + ' 0 0 0 ' + xr.toFixed(1) + ' ' + y.toFixed(1);
    }
    for (i = 1; i <= 6; i++) {                       // เส้นตั้งไล่จากขอบบนมาขอบล่าง
      f = i / 7; s = Math.sqrt(1 - Math.pow(2 * f - 1, 2));
      g += 'M' + (100 * f).toFixed(1) + ' ' + (5 + 5 * s).toFixed(1) + 'L' + (16 + 68 * f).toFixed(1) + ' ' + (88 + 8.7 * s).toFixed(1);
    }
    var F = [0.03, 0.07, 0.13, 0.21, 0.3, 0.42, 0.5, 0.58, 0.7, 0.79, 0.87, 0.93, 0.97];
    var L = [46, 30, 58, 24, 40, 34, 62, 28, 50, 26, 56, 32, 44];
    for (i = 0; i < F.length; i++) {                 // เส้นแสงพุ่งจากขอบวงขึ้นด้านบน
      f = F[i]; s = Math.sqrt(1 - Math.pow(2 * f - 1, 2)); front = i % 2 === 0;
      yb = 88 + (front ? 1 : -1) * 8.7 * s; len = L[i];
      p += 'M' + (16 + 68 * f).toFixed(1) + ' ' + yb.toFixed(1) + 'L' + (16 + 68 * f).toFixed(1) + ' ' + (yb - len).toFixed(1);
    }
    return '<svg class="holo-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'
      + '<defs><linearGradient id="hbg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7de6ff" stop-opacity=".55"/><stop offset=".55" stop-color="#7de6ff" stop-opacity=".14"/><stop offset="1" stop-color="#8b6bff" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="hbp" gradientUnits="userSpaceOnUse" x1="0" y1="96" x2="0" y2="28"><stop offset="0" stop-color="#d6f9ff" stop-opacity=".95"/><stop offset="1" stop-color="#7de6ff" stop-opacity="0"/></linearGradient></defs>'
      + '<path fill="url(#hbg)" d="M16 88L0 5A50 5 0 0 1 100 5L84 88A34 8.7 0 0 1 16 88Z"/>'
      + '<path fill="none" stroke="#7de6ff" stroke-opacity=".28" stroke-width="1" vector-effect="non-scaling-stroke" d="' + g + '"/>'
      + '<path fill="none" stroke="url(#hbp)" stroke-width="1.6" stroke-linecap="round" vector-effect="non-scaling-stroke" d="' + p + '"/>'
      + '<path fill="none" stroke="#bff3ff" stroke-opacity=".7" stroke-width="1.2" vector-effect="non-scaling-stroke" d="M16 88A34 8.7 0 0 0 84 88"/>'
      + '</svg>';
  })();

  /* ฐานแท่นฉาย: วงแหวนซ้อนหลายชั้นบนระนาบที่ถูกบีบให้แบน */
  var PEDESTAL = '<div class="holo-pedestal" aria-hidden="true">'
    + '<div class="hb-plane"><i class="hb-glow"></i><i class="hb-ticks"></i><i class="hb-seg"></i><i class="hb-thin"></i><i class="hb-dash"></i><i class="hb-main"></i><i class="hb-orbit"></i></div>'
    + BEAM + '<i class="hb-dust a"></i><i class="hb-dust b"></i></div>';

  function holo(it, n) {
    HOLO[n] = it.imgs;
    var show = it.imgs.slice(0, 4), more = it.imgs.length - show.length;
    var panes = show.map(function (src, k) {
      var alt = (it.title || 'ผลงาน') + ' ' + (k + 1);
      return '<button type="button" class="holo-pane" data-i="' + k + '" aria-label="ขยายรูปที่ ' + (k + 1) + '">'
        + '<img src="' + src + '" loading="lazy" decoding="async" alt="' + alt + '">'
        + '<span class="hp-hud" aria-hidden="true"></span>'
        + '<span class="hp-tag" aria-hidden="true">IMG_' + (k < 9 ? '0' : '') + (k + 1) + '</span>'
        + (k === 3 && more > 0 ? '<span class="holo-more">+' + more + '</span>' : '')
        + '</button>';
    }).join('');
    return '<div class="pj-holo" data-holo="' + n + '"><div class="holo-stage">'
      + PEDESTAL
      + '<div class="holo-float"><div class="holo-grid c' + show.length + '">' + panes + '</div></div></div>'
      + '<p class="holo-hint"><span class="h-mouse">ชี้เพื่อกางภาพ · คลิกเพื่อขยาย</span><span class="h-touch">แตะเพื่อกางภาพ · แตะอีกครั้งเพื่อขยาย</span></p></div>';
  }

  /* เปิดแอนิเมชันเฉพาะโฮโลแกรมที่อยู่ในจอ (ลดภาระเวลามีหลายผลงานในหน้าเดียว) */
  var holoIO = ('IntersectionObserver' in window)
    ? new IntersectionObserver(function (es) { es.forEach(function (en) { en.target.classList.toggle('live', en.isIntersecting); }); }, { rootMargin: '60px' })
    : null;
  function holoLive(scope) {
    sfx.button();
    Array.prototype.forEach.call(scope.querySelectorAll('.pj-holo'), function (h) { if (holoIO) holoIO.observe(h); else h.classList.add('live'); });
  }

  /* เสียงทั้งหมดอยู่ใน sfx.js (ใช้ร่วมกับหน้าแรก) ถ้าไม่ได้โหลด sfx.js จะเงียบ ไม่เกิด error */
  var noop = function () {};
  var sfx = window.SFX || { play: noop, hover: noop, unfold: noop, open: noop, tick: noop, close: noop, button: noop, hush: noop };
  var hoverOK = window.matchMedia('(hover: hover)').matches;

  /* โฮโลแกรม: ชี้เข้าจอ = unfold / ชี้แผ่นภาพ = hover (เฉพาะอุปกรณ์ที่มีเมาส์) */
  root.addEventListener('mouseover', function (e) {
    if (!hoverOK || !e.target.closest) return;
    var pane = e.target.closest('.holo-pane'), box = e.target.closest('.pj-holo'), from = e.relatedTarget;
    if (box && !(from && box.contains(from))) sfx.unfold();
    if (pane && !(from && pane.contains(from))) sfx.hover();
  });

  var lb = null, lbList = [], lbIdx = 0;
  function lbShow(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    if (lb && lb.classList.contains('on')) sfx.tick();
    var im = lb.querySelector('img');
    im.classList.remove('in'); void im.offsetWidth;
    im.src = lbList[lbIdx]; im.classList.add('in');
    lb.querySelector('.lb-count').textContent = (lbIdx + 1) + ' / ' + lbList.length;
  }
  function lbOpen(list, i) {
    lbList = list;
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'holo-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = '<button type="button" class="lb-x" aria-label="ปิด">×</button>'
        + '<button type="button" class="lb-nav lb-prev" aria-label="ก่อนหน้า">‹</button>'
        + '<figure><img alt=""><figcaption class="lb-count"></figcaption></figure>'
        + '<button type="button" class="lb-nav lb-next" aria-label="ถัดไป">›</button>';
      document.body.appendChild(lb);
      lb.addEventListener('click', function (e) {
        if (e.target.closest('.lb-x') || e.target === lb || e.target.tagName === 'FIGURE') lbClose();
        else if (e.target.closest('.lb-prev')) lbShow(lbIdx - 1);
        else if (e.target.closest('.lb-next')) lbShow(lbIdx + 1);
      });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('on')) return;
        if (e.key === 'Escape') lbClose();
        else if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
        else if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
      });
    }
    lb.classList.toggle('single', list.length < 2);
    lbShow(i);
    lb.classList.add('on');
  }
  function lbClose() { if (lb && lb.classList.contains('on')) sfx.close(); if (lb) lb.classList.remove('on'); }

  /* ชี้เมาส์ = กางเอง / มือถือ: แตะครั้งแรกกาง แตะรูปอีกครั้งขยาย */
  root.addEventListener('click', function (e) {              // กดรูปในหน้าแบบรูปเป็นหลัก = เปิด lightbox
    var c = e.target.closest && e.target.closest('.cert');
    if (!c) return;
    sfx.open(); lbOpen(CERTS, +c.getAttribute('data-i') || 0);
  });
  var canHover = window.matchMedia('(hover: hover)').matches;
  root.addEventListener('click', function (e) {
    var pane = e.target.closest && e.target.closest('.holo-pane');
    if (!pane) return;
    var box = pane.closest('.pj-holo');
    if (!canHover && !box.classList.contains('open')) { box.classList.add('open'); sfx.unfold(); return; }
    sfx.open();
    lbOpen(HOLO[box.getAttribute('data-holo')] || [], +pane.getAttribute('data-i') || 0);
  });
  document.addEventListener('click', function (e) {          // แตะนอกจอ = หุบกลับ
    if (canHover) return;
    Array.prototype.forEach.call(document.querySelectorAll('.pj-holo.open'), function (b) { if (!b.contains(e.target)) b.classList.remove('open'); });
  });

  /* เมาส์ขยับบนจอ = แผ่นภาพเอียงตาม (อัปเดตได้สูงสุดเฟรมละครั้ง กันกระตุก) */
  if (canHover && !reduce) {
    var tiltSt = null, tx = 0, ty = 0, tiltRaf = 0;
    var applyTilt = function () {
      tiltRaf = 0;
      if (!tiltSt) return;
      tiltSt.style.setProperty('--mx', tx.toFixed(2));
      tiltSt.style.setProperty('--my', ty.toFixed(2));
    };
    root.addEventListener('pointermove', function (e) {
      var st = e.target.closest && e.target.closest('.holo-stage');
      if (!st) return;
      var r = st.getBoundingClientRect();
      tiltSt = st;
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1));
      ty = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
      if (!tiltRaf) tiltRaf = requestAnimationFrame(applyTilt);
    }, { passive: true });
    root.addEventListener('pointerout', function (e) {
      var st = e.target.closest && e.target.closest('.holo-stage');
      if (!st || st.contains(e.relatedTarget)) return;
      tiltSt = st; tx = 0; ty = 0;
      if (!tiltRaf) tiltRaf = requestAnimationFrame(applyTilt);
    });
  }

  /* ---------- หาผลงานจาก ?id= (รายชื่อมาจาก projects.js ซึ่งอ่านจากโฟลเดอร์รูป) ---------- */
  Projects.load(function (list) {
    var id = parseInt(new URLSearchParams(location.search).get('id'), 10), idx = -1, k;
    for (k = 0; k < list.length; k++) if (list[k].id === id) idx = k;
    var back = '<a class="pj-back" data-warp href="index.html#missions">' + ARROW_L + 'Back</a>';

    if (idx < 0) {
      document.title = 'ไม่พบผลงาน | PORTFOLIO';
      root.innerHTML = '<div class="pj-top">' + back + '</div><div class="pj-missing"><h1>ไม่พบผลงานนี้</h1><p>ลิงก์อาจพิมพ์ผิด ลองกลับไปเลือกผลงานจากหน้ารวมอีกครั้ง</p><a class="btn btn-primary" data-warp href="index.html#missions">ดูผลงานทั้งหมด</a></div>';
    } else {
      var p = list[idx];
      var prev = list[(idx + list.length - 1) % list.length];
      var next = list[(idx + 1) % list.length];
      document.title = p.title + ' | PORTFOLIO';

      var actions = p.links.filter(function (l) { return l.href; }).map(function (l, n) {
        return '<a class="btn ' + (n ? 'btn-ghost' : 'btn-primary') + '" href="' + l.href + '" target="_blank" rel="noopener">' + l.label + '</a>';
      }).join('');
      var nav = list.length > 1
        ? '<nav class="pj-nav" aria-label="ผลงานอื่น"><a class="prev" data-warp href="project.html?id=' + prev.id + '"><small>ก่อนหน้า</small><b>' + prev.title + '</b></a>'
          + '<a class="next" data-warp href="project.html?id=' + next.id + '"><small>ถัดไป</small><b>' + next.title + '</b></a></nav>'
        : '';

      var layout = p.layout || '', compact = layout === 'images' || layout === 'tech';
      var techSec = layout === 'tech'
        ? '<section class="pj-gallery pj-techs"><h2 class="pj-gtitle">' + p.galleryTitle + '<small>' + p.techs.length + '</small></h2>'
          + '<div class="pj-tech-grid">' + p.techs.map(techCard).join('') + '</div></section>'
        : '<section class="pj-gallery" id="pj-gallery" hidden></section>';
      root.innerHTML =
        '<div class="pj-top">' + back
        + '<nav class="crumbs" aria-label="เส้นทาง"><a data-warp href="index.html#missions">Projects</a>' + CHEV + '<span aria-current="page">' + p.title + '</span></nav></div>'
        + '<div class="pj-hero' + (compact ? ' pj-compact' : '') + '">'
        +   '<div class="pj-text"><h1>' + p.title + '</h1><p class="pj-desc">' + p.desc + '</p>'
        +   (!compact && p.tags.length ? '<h2 class="pj-tech">' + TECH_ICON + 'Technologies Used</h2><div class="pj-chips">' + p.tags.map(chip).join('') + '</div>' : '')
        +   (actions ? '<div class="pj-actions">' + actions + '</div>' : '') + '</div>'
        + (compact ? '' : '<div class="pj-media"><div class="thumb ' + p.thumb + '">' + (p.img ? '<img src="' + p.img + '" decoding="async" width="960" height="600" alt="' + p.title + '" onerror="this.style.display=\'none\'">' : '') + p.svg + '</div></div>')
        + '</div>'
        + techSec
        + nav;

      /* รายการรูปเรียงลงมาใต้ส่วนหัว */
      if (layout === 'tech') return;                       // Tech Stack: การ์ดเทคโนโลยีอย่างเดียว ไม่มีแกลเลอรีรูป
      Projects.loadItems(p, function (items) {
        var box = document.getElementById('pj-gallery');
        if (layout === 'images' && box) {                  // โชว์รูปเป็นหลัก: ตารางรูปใหญ่ กดเพื่อขยาย เลื่อนดูทั้งหมดได้
          var pics = [];
          items.forEach(function (it) { (it.imgs && it.imgs.length ? it.imgs : (it.img ? [it.img] : [])).forEach(function (src) { pics.push({ src: src, title: it.title }); }); });
          CERTS = pics.map(function (x) { return x.src; });
          box.innerHTML = '<h2 class="pj-gtitle">' + p.galleryTitle + '<small>' + pics.length + '</small></h2>'
            + (pics.length ? '<div class="pj-cert-grid">' + pics.map(function (x, k) {
                return '<button type="button" class="cert" data-i="' + k + '" aria-label="ขยายรูปที่ ' + (k + 1) + '"><img src="' + x.src + '" loading="lazy" decoding="async" alt="' + (x.title || p.galleryTitle) + ' ' + (k + 1) + '">'
                  + '<span class="cert-n">' + (k < 9 ? '0' : '') + (k + 1) + '</span>' + (x.title ? '<span class="cert-t">' + x.title + '</span>' : '') + '</button>';
              }).join('') + '</div>'
              : '<p class="pj-empty">ยังไม่มีรูป ใส่รูปไว้ที่ images/projects/project-' + p.id + '/1.jpg, 2.jpg, ... แล้วรีเฟรชหน้า</p>');
          box.hidden = false;
          return;
        }
        if (!box || !items.length) return;
        var isFull = function (it) { return it.title || it.desc || it.tags.length || it.imgs.length > 1; };
        var full = items.filter(isFull);
        var plain = items.filter(function (it) { return !isFull(it); });
        /* ผลงานที่มีชื่อ/คำอธิบาย: บล็อกเต็มแบบหน้าโปรเจกต์ (ข้อความซ้าย รูปขวา) */
        var works = full.map(function (it, n) {
          var acts = it.links.filter(function (l) { return l.href; }).map(function (l, k) {
            return '<a class="btn ' + (k ? 'btn-ghost' : 'btn-primary') + '" href="' + l.href + '" target="_blank" rel="noopener">' + l.label + '</a>';
          }).join('');
          return '<article class="pj-hero pj-work">'
            + '<div class="pj-text"><p class="pj-wn">' + (n < 9 ? '0' : '') + (n + 1) + '</p><h3>' + (it.title || ('ผลงานที่ ' + (n + 1))) + '</h3>'
            + (it.desc ? '<p class="pj-desc">' + it.desc + '</p>' : '')
            + (it.tags.length ? '<h4 class="pj-tech">' + TECH_ICON + 'Technologies Used</h4><div class="pj-chips">' + it.tags.map(chip).join('') + '</div>' : '')
            + (acts ? '<div class="pj-actions">' + acts + '</div>' : '') + '</div>'
            + (it.imgs.length > 1 ? holo(it, n)
              : it.img ? '<div class="pj-media"><a href="' + it.img + '" target="_blank" rel="noopener"><img class="pj-wimg" src="' + it.img + '" loading="lazy" decoding="async" alt="' + (it.title || 'ผลงาน') + '"></a></div>' : '')
            + '</article>';
        }).join('');
        var shots = plain.map(function (it, n) {
          var media = it.img ? '<a class="pj-shot" href="' + it.img + '" target="_blank" rel="noopener"><img src="' + it.img + '" loading="lazy" decoding="async" alt="' + p.galleryTitle + ' ' + (n + 1) + '"></a>' : '';
          return '<figure class="pj-item"><span class="pj-n">' + (n < 9 ? '0' : '') + (n + 1) + '</span>' + media + '</figure>';
        }).join('');
        box.innerHTML = '<h2 class="pj-gtitle">' + p.galleryTitle + '<small>' + items.length + '</small></h2>'
          + (works ? '<div class="pj-works">' + works + '</div>' : '')
          + (shots ? '<div class="pj-list">' + shots + '</div>' : '');
        box.hidden = false;
        holoLive(box);
      });
    }
  });

  /* ---------- พื้นหลังดาวแบบเบา ---------- */
  var cv = document.getElementById('sky'), cx = cv.getContext('2d'), W = 0, H = 0, stars = [];
  function size() {
    W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; stars = [];
    for (var i = 0, n = Math.round(W * H / 9000); i < n; i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() < 0.12 ? 2 : 1, f: Math.random() * 1.4 + 0.4, p: Math.random() * 6.28 });
    }
  }
  var lastDraw = 0;
  function draw(t) {
    if (document.body.classList.contains('has3d')) { setTimeout(function () { requestAnimationFrame(draw); }, 400); return; }   // มีฉาก 3D แล้ว: ไม่ต้องวาดดาว 2D ที่ซ่อนอยู่
    if (!reduce && t && t - lastDraw < 33) { requestAnimationFrame(draw); return; }
    lastDraw = t;
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = '#fff';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      cx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 1000 * s.f + s.p));
      cx.fillRect(s.x, s.y, s.s, s.s);
    }
    if (!reduce) requestAnimationFrame(draw);
  }
  size();
  window.addEventListener('resize', function () { size(); if (reduce) draw(0); });
  draw(0);
})();