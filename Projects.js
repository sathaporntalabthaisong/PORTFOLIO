/* ===========================================================================
   รายชื่อผลงาน (ใช้ร่วมกันทั้ง index.html และ project.html)

   วิธีเพิ่มผลงาน:
   1) เอารูปใส่โฟลเดอร์ images/projects/ ตั้งชื่อ  project-1.jpg, project-2.jpg, project-3.jpg ...
      (เลขต้องเรียงต่อกัน ไม่ข้ามเลข / ใช้ .jpg .jpeg .png หรือ .webp ก็ได้)
      แค่นี้การ์ดก็โผล่ในหน้าแรกและมีหน้าผลงานให้เลย โดยชื่อจะเป็น "Project 4" ไปก่อน
   2) พอพร้อมเขียนคำอธิบาย ค่อยเพิ่มบล็อกเลขเดียวกันใน DATA ด้านล่าง
      ฟิลด์ไหนไม่ใส่ จะใช้ค่าเริ่มต้นให้ ใส่เฉพาะที่อยากแก้ก็พอ
        title    ชื่อผลงาน
        summary  ข้อความสั้นบนการ์ดหน้าแรก (ไม่ใส่ = ใช้ desc)
        desc     คำอธิบายในหน้าผลงาน
        tags     เทคโนโลยีที่ใช้
        links    ปุ่มลิงก์ (href เป็น '' = ไม่แสดงปุ่ม)
        status   ป้ายสถานะ เช่น 'Complete'
        layout   'images' = หน้าที่โชว์รูปเป็นหลัก (เช่น ใบรับรอง: ใส่รูป images/projects/project-N/1.jpg, 2.jpg, ...)
                 'tech'   = หน้าที่โชว์การ์ดเทคโนโลยีแบบตาราง (ใช้คู่กับ techs)
        techs    ชื่อเทคโนโลยีสำหรับ layout 'tech' เช่น ['React', 'Python']  (ไอคอนอยู่ใน TECHS ของ project.js)
        profile  true = เป็นโปรไฟล์ (เช่น ใบรับรอง/เครื่องมือที่ใช้) ไม่นับรวมในตัวเลข Projects ของหน้าแรก
        img      ถ้ารูปไม่ได้ตั้งชื่อตามแบบ ใส่ path เองได้
   =========================================================================== */
(function () {
  var DIR = 'images/projects/', EXTS = ['jpg', 'jpeg', 'png', 'webp'], MAX = 40;

  var DATA = {
    1: {
      title: 'Project Lab',
      summary: 'สำรวจ Project ที่ทดลองทำได้ที่นี่',
      desc: 'Project Lab คือพื้นที่ทดลองของผม รวมงาน 3D และแอนิเมชันบนเว็บที่ลองทำเพื่อฝึกฝีมือ ตั้งแต่ฉากง่าย ๆ ไปจนถึงการจัดโครงสร้างโปรเจกต์ด้วย Vite',
      thumb: 't1',
      svg: '<svg viewBox="0 0 120 120" fill="none" stroke="#5ad6e6" stroke-width="1.5" aria-hidden="true"><ellipse cx="60" cy="60" rx="52" ry="20" transform="rotate(-20 60 60)" opacity="0.6"/><ellipse cx="60" cy="60" rx="52" ry="20" transform="rotate(35 60 60)" opacity="0.6"/><circle cx="60" cy="60" r="16" fill="#ffa45e" stroke="none"/><circle cx="104" cy="44" r="4" fill="#fff" stroke="none"/></svg>',
      galleryTitle: 'ผลงานในแลป',
      /* แต่ละก้อนคือ 1 ผลงานในแลป ลำดับก้อนตรงกับโฟลเดอร์รูป:
         ก้อนที่ 1 -> images/projects/project-1/work-1/1.jpg, 2.jpg, 3.jpg, 4.jpg
         ก้อนที่ 2 -> images/projects/project-1/work-2/1.jpg ... เพิ่มผลงานได้โดยต่อก้อนใหม่ท้ายรายการ */
      items: [
  {
    title: 'Shopping Online',
    desc: 'ผลงานนี้ทำมาจาก วิชา UX/UI แต่อาจจะทำให้ใช้งานได้จริงๆ เลยมีหลังบ้าน และมีฐานข้อมูลนี่เป็นงานแรกที่ลองทำเว็ปให้ใช้งานได้จริง แต่ยังไม่สมบูรณ์ มีทั้งหน้า Admin มีการเก็บข้อมูลจริงแต่ระบบรักษาความปลอดภัยยังต้องศึกษาต่อ',
    tags: ['HTML', 'CSS', 'JavaScript', 'SQL', 'Github'],
    links: [
      { label: 'ลองเล่นเลย', href: 'https://breakerxxx90.github.io/online-shopping/login.html' },
      { label: 'ดูโค้ด',      href: 'https://github.com/ชื่อคุณ/ชื่อ-repo' }
    ]
  },
  {
    title: 'เว็ปลงทะเบียนกิจกรมม',
    desc: 'เป็นของรายวิชา การเขียนโปรแกรมเชิงวุตถุ ข้างในได้เน้นการ ต่อmethod และการเชื่อAPI ต่างๆ มีDatabase เพื่อรับรองข้อมูลให้ใช้งานได้และ มีหน้าแอดมินเอาไว้ลงกิจกรรมต่างๆ',
    tags: ['HTML', 'CSS', 'JavaScript', 'SQL', 'Github'],
    links: [
      { label: 'ลองเล่นเลย', href: 'https://breakerxxx90.github.io/CEO-Activities-frontend/notifications.html' },
      { label: 'ดูโค้ด',      href: 'https://github.com/breakerxxx90/CEO-Activities-frontend' }
    ]
  },{
    title: 'เว็ปแบบสอบถาม',
    desc: 'เว็ปเน้นในด้านถามตอบเก็บข้อมูลใช้ในการวิจัย ออกแบบเรียบง่าย เน้นลงชื่อตอบบันทึกข้อมูลเสร็จ ใช้ง่าย,การมองเห็นชัดเจน.สีไม่แสบตา',
    tags: ['HTML', 'CSS', 'JavaScript', 'SQLite', 'Github'],
    links: [
      { label: 'ลองเล่นเลย', href: 'https://breakerxxx90.github.io/Fontend_Teasitng/' },
      { label: 'ดูโค้ด',      href: 'https://github.com/Breakerxxx90/Fontend_Teasitng' }
    ]
  }
],
      tags: ['Three.js', 'JavaScript', 'Vite'],
      links: [{ label: 'เปิดโปรเจกต์', href: '' }, { label: 'ดูโค้ด', href: '' }]
    },
    2: {
      title: 'certificate',
      profile: true,
      layout: 'images',
      summary: 'สำรวจ ความสำเร็จ ได้ที่นี่',
      desc: 'certificate คือหน้ารวมใบรับรองและความสำเร็จที่ผ่านมา จัดเป็นหมวดให้ดูง่าย และออกแบบให้ใช้ได้ทั้งบนมือถือและจอใหญ่',
      thumb: 't2',
      svg: '<svg viewBox="0 0 120 120" fill="none" aria-hidden="true"><rect x="14" y="16" width="40" height="40" rx="6" fill="#8b6bff" opacity="0.9"/><rect x="66" y="16" width="40" height="40" rx="6" fill="#ffa45e" opacity="0.8"/><rect x="14" y="68" width="40" height="36" rx="6" fill="#ff6f91" opacity="0.75"/><rect x="66" y="68" width="40" height="36" rx="6" fill="#5ad6e6" opacity="0.55"/></svg>',
      galleryTitle: 'เกียรติบัตรและใบรับรอง',
      tags: ['React', 'CSS', 'Responsive'],
      links: [{ label: 'เปิดโปรเจกต์', href: '' }, { label: 'ดูโค้ด', href: '' }]
    },
    3: {
      title: 'Tech Stack',
      profile: true,
      layout: 'tech',
      techs: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Three.js', 'Vite', 'MySQL', 'GitHub'],       // เพิ่ม/ลบชื่อได้เลย เช่น 'Python', 'PHP', 'Firebase', 'Vercel'
      summary: 'สำรวจเครื่องมือทดลองเว็ปไซต์ และ การสร้างออกแบบขึ้นมา อยู่ที่นี่',
      desc: 'Tech Stack รวมเครื่องมือและเทคโนโลยีที่ผมใช้สร้างเว็บ พร้อมตัวอย่างที่ลองทำจริง เช่น Variable fonts และเทคนิค CSS ใหม่ ๆ',
      thumb: 't3',
      svg: '<svg viewBox="0 0 120 120" aria-hidden="true"><text x="60" y="78" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="800" font-size="56" fill="#ffa45e">Aa</text><path d="M20 92h80" stroke="#8b6bff" stroke-width="2" stroke-linecap="round"/></svg>',
      galleryTitle: 'เครื่องมือที่ใช้',
      tags: ['JavaScript', 'CSS', 'Variable fonts'],
      links: [{ label: 'เปิดโปรเจกต์', href: '' }, { label: 'ดูโค้ด', href: '' }]
    }
    /* เพิ่มผลงานใหม่ตรงนี้ (ใส่ลูกน้ำต่อจากก้อนบน) เช่น
    4: { title: 'ชื่อผลงาน', desc: 'คำอธิบาย', tags: ['HTML', 'CSS'], links: [{ label: 'เปิดโปรเจกต์', href: 'https://...' }] }
    */
  };

  var DEFAULT_SVG = '<svg viewBox="0 0 120 120" fill="none" stroke="#8b6bff" stroke-width="1.5" aria-hidden="true"><ellipse cx="60" cy="60" rx="50" ry="18" transform="rotate(-25 60 60)" opacity="0.6"/><circle cx="60" cy="60" r="18" fill="#ff6f91" stroke="none" opacity="0.85"/></svg>';
  var DRAFT_DESC = 'กำลังเขียนคำอธิบายผลงานนี้ เร็ว ๆ นี้';

  function probe(src, ok, bad) { var im = new Image(); im.onload = ok; im.onerror = bad; im.src = src; }
  function findImage(n, cb) {
    var k = 0;
    (function next() {
      if (k >= EXTS.length) return cb('');
      var src = DIR + 'project-' + n + '.' + EXTS[k++];
      probe(src, function () { cb(src); }, next);
    })();
  }

  function make(n, d, src) {
    var title = d.title || ('Project ' + n);
    return {
      id: n, title: title,
      mission: 'Mission ' + (n < 10 ? '0' : '') + n,
      status: d.status || (d.title ? 'Complete' : 'Coming soon'),
      profile: !!d.profile,
      layout: d.layout || '',
      techs: d.techs || [],
      summary: d.summary || d.desc || DRAFT_DESC,
      desc: d.desc || DRAFT_DESC,
      thumb: d.thumb || ('t' + (((n - 1) % 3) + 1)),
      svg: d.svg || DEFAULT_SVG,
      img: d.img || src || '',
      tags: d.tags || [],
      links: d.links || [],
      galleryTitle: d.galleryTitle || 'ผลงานทั้งหมด',
      items: d.items || []
    };
  }

  /* หาไฟล์รูป 1.jpg, 2.jpg, 3.jpg ... ในโฟลเดอร์ base (เลขต้องเรียงต่อกัน) สูงสุด 12 รูป */
  function probeSeq(base, cb) {
    var out = [];
    (function next(i) {
      if (i > 12) return cb(out);
      var k = 0;
      (function ext() {
        if (k >= EXTS.length) return cb(out);
        var src = base + i + '.' + EXTS[k++];
        probe(src, function () { out.push(src); next(i + 1); }, ext);
      })();
    })(1);
  }

  /* รายการผลงานย่อยในหน้าผลงาน (เช่น ผลงานในแลป)
     แต่ละผลงานมีโฟลเดอร์รูปของตัวเอง:  images/projects/project-1/work-1/1.jpg, 2.jpg, 3.jpg, 4.jpg
                                        images/projects/project-1/work-2/1.jpg ...
     (ถ้าไม่มีโฟลเดอร์ work-N จะใช้รูปเดี่ยว images/projects/project-1/N.jpg แทน)
     ใส่ชื่อ/คำอธิบายเพิ่มผ่าน items: [{ title, desc, tags, links }] ใน DATA ลำดับตรงกับเลข work-N
     หรือกำหนดรูปเองด้วย imgs: ['path1', 'path2', ...] */
  function loadItems(p, cb) {
    var found = [], folders = [];
    (function nextFolder(i) {
      if (i > 40) return singles();
      probeSeq(DIR + 'project-' + p.id + '/work-' + i + '/', function (imgs) {
        if (imgs.length) { folders[i - 1] = imgs; return nextFolder(i + 1); }
        if (i <= p.items.length) { folders[i - 1] = []; return nextFolder(i + 1); }
        singles();
      });
    })(1);
    function singles() {
      (function next(i) {
        if (i > 60) return finish();
        var k = 0;
        (function ext() {
          if (k >= EXTS.length) return finish();
          var src = DIR + 'project-' + p.id + '/' + i + '.' + EXTS[k++];
          probe(src, function () { found.push(src); next(i + 1); }, ext);
        })();
      })(1);
    }
    function finish() {
      var n = Math.max(found.length, p.items.length, folders.length), out = [];
      for (var i = 0; i < n; i++) {
        var it = p.items[i] || {};
        var imgs = it.imgs || folders[i] || [];
        out.push({
          img: it.img || imgs[0] || found[i] || '', imgs: imgs,
          title: it.title || '', desc: it.desc || '', href: it.href || '', tags: it.tags || [],
          links: it.links || (it.href ? [{ label: 'เปิดดู', href: it.href }] : [])
        });
      }
      cb(out);
    }
  }

  var cache = null, waiting = null;
  function load(cb) {
    if (cache) return cb(cache);
    if (waiting) return waiting.push(cb);
    waiting = [cb];
    var out = [];
    function done() { cache = out; var w = waiting; waiting = null; w.forEach(function (f) { f(cache); }); }
    (function step(n) {
      if (n > MAX) return done();
      var d = DATA[n];
      var after = function (src) {
        if (!d && !src) return done();             // ไม่มีทั้งข้อมูลและรูป = หมดแล้ว
        out.push(make(n, d || {}, src));
        step(n + 1);
      };
      if (d && d.img) after(d.img); else findImage(n, after);
    })(1);
  }

  function card(p) {
    return '<a class="project glint" data-warp href="project.html?id=' + p.id + '" aria-label="' + p.title + '">'
      + '<div class="thumb ' + p.thumb + '">'
      + (p.img ? '<img src="' + p.img + '" loading="lazy" decoding="async" width="960" height="600" alt="' + p.title + '" onerror="this.style.display=\'none\'">' : '')
      + p.svg + '</div>'
      + '<div class="body"><div class="meta"><span>' + p.mission + '</span><span class="st">' + p.status + '</span></div>'
      + '<h3>' + p.title + '</h3><p>' + p.summary + '</p>'
      + '<span class="more">ดูโปรเจกต์ →</span></div></a>';
  }

  /* หน้าแรก: สร้างการ์ดทั้งหมดจากโฟลเดอร์รูป */
  function renderHome(list) {
    var box = document.getElementById('projects');
    if (!box) return;
    box.innerHTML = list.length ? list.map(card).join('')
      : '<p class="note">ยังไม่มีผลงาน ใส่รูปไว้ที่ images/projects/project-1.jpg แล้วรีเฟรชหน้า</p>';
    if (window.bindGlint) window.bindGlint(box.querySelectorAll('.glint'));
    var stat = document.querySelector('.stat-num');     // ตัวเลข Projects ในส่วน Crew
    if (stat) {
      var works = list.reduce(function (n, p) { return p.profile ? n : n + (p.items.length || 1); }, 0);   // นับเฉพาะผลงานจริง ไม่รวมโปรไฟล์
      stat.setAttribute('data-count', works);
      if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) stat.textContent = works;
    }
  }

  window.Projects = { load: load, card: card, loadItems: loadItems };

  function init() { if (document.getElementById('projects')) load(renderHome); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();