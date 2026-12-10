/* ===========================================================================
   Space3D: ฉากระบบสุริยะ (จาก orbit.html) เป็นพื้นหลังหน้าแรก
   - เลื่อนหน้า = กล้องบินไปดาวแต่ละดวง  Launch=ภาพรวม / Crew=Earth / Missions=Jupiter / Signal=Neptune
   - กดลิงก์ที่มี data-warp = ยาน STARBLADE ทำวาร์ป ดาวพุ่งเป็นเส้น แล้วแฟลชไปหน้าใหม่ (เรียกจาก warp.js)
   โมเดลอยู่ที่ models/*.glb  (ไม่มีไฟล์ไหน = ใช้ลูกกลมแทน)  ต้องเปิดผ่าน Live Server / GitHub Pages
   =========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const DIRS = ['models/', '', 'assets/models/', 'model/'];   // หาไฟล์ .glb ตามโฟลเดอร์เหล่านี้ตามลำดับ ('' = โฟลเดอร์เดียวกับ index.html)
const BODIES = [
  { id: 'mercury', file: 'mercury', r: 0.38, orbit: 5.4, period: 12, spin: 0.5, tilt: 0, phase: 0.6, color: 0x9a9a9a },
  { id: 'venus', file: 'venus', r: 0.62, orbit: 7.4, period: 19, spin: -0.3, tilt: 2.6, phase: 2.4, color: 0xd9a05b },
  { id: 'earth', file: 'earth', r: 0.68, orbit: 9.6, period: 30, spin: 0.9, tilt: 23.4, phase: 4.0, color: 0x3b6fb5 },
  { id: 'mars', file: 'mars', r: 0.48, orbit: 12.0, period: 45, spin: 0.85, tilt: 25, phase: 1.1, color: 0xb5562f },
  { id: 'jupiter', file: 'jupiter', r: 1.55, orbit: 16.5, period: 75, spin: 1.3, tilt: 3, phase: 3.3, color: 0xc9a27a },
  { id: 'blue', file: 'blue-planet', r: 0.85, orbit: 20.5, period: 105, spin: 0.6, tilt: 15, phase: 5.2, color: 0x35527f },
  { id: 'neptune', file: 'neptune-web', r: 1.0, orbit: 24.5, period: 140, spin: 0.7, tilt: 28.3, phase: 0.2, color: 0x2f55d4, ref: 'core' }
];
const MOON = { id: 'moon', file: 'moon', r: 0.19, orbit: 1.5, period: 5, spin: 0.3, color: 0xbbbbbb };
const SHIP = { file: 'starblade', size: 0.9, orbit: 14.6, period: 34, incl: 14 * Math.PI / 180 };
const SHOTS = [null, 'earth', 'jupiter', 'neptune'];       // กล้องของแต่ละ section (null = ภาพรวม)
const SUN_R = 2.2;

(function boot() {
  if (location.protocol === 'file:') console.warn('[Space3D] เปิดแบบ file:// เบราว์เซอร์จะบล็อกการโหลดโมเดล .glb ให้เปิดผ่าน Live Server หรือ GitHub Pages');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.id = 'space3d'; cv.setAttribute('aria-hidden', 'true');
  const sky = document.getElementById('sky'); sky ? sky.after(cv) : document.body.prepend(cv);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.remove(); return; }   // ไม่รองรับ WebGL = ใช้พื้นหลัง 2D เดิม
  const dpr = () => Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2);
  renderer.setPixelRatio(dpr()); renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.05, 700); scene.add(camera);
  scene.add(new THREE.PointLight(0xfff0d8, 4.5, 0, 0), new THREE.AmbientLight(0x2a2860, 0.7));

  /* ---------- ดวงอาทิตย์ ดาวพื้นหลัง วงโคจร ---------- */
  const glowTex = (r, g, b) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(0.3, `rgba(${r},${g},${b},.4)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  };
  const sun = new THREE.Group(); scene.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 48, 24), new THREE.MeshBasicMaterial({ color: 0xffd58a })));
  const halos = [[9, [255, 170, 80], 0.9], [18, [255, 120, 60], 0.35], [34, [255, 90, 40], 0.16]].map(([s, col, o]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(...col), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.set(s, s, 1); sun.add(sp); return sp;
  });
  const stars = (() => {
    const n = 2200, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const r = 250 + Math.random() * 120, t = Math.random() * 6.283, p = Math.acos(2 * Math.random() - 1); pos.set([r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })); scene.add(p); return p;
  })();
  const ring = (rad, color, op, tf) => {
    const pts = []; for (let i = 0; i < 256; i++) { const a = i / 256 * 6.283, v = new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad); if (tf) v.applyEuler(tf); pts.push(v); }
    scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false })));
  };
  BODIES.forEach(b => ring(b.orbit, 0x7de6ff, 0.16));
  ring(SHIP.orbit, 0x8b6bff, 0.3, new THREE.Euler(SHIP.incl, 0, 0));

  /* ---------- โหลดโมเดล ---------- */
  const loader = new GLTFLoader();
  const tryLoad = (url) => new Promise(res => loader.load(url, g => res(g.scene), undefined, () => res(null)));
  const load = async f => {
    for (const d of DIRS) { const m = await tryLoad(d + f + '.glb'); if (m) return m; }
    console.warn('[Space3D] โหลด ' + f + '.glb ไม่ได้ (ลองแล้ว: ' + DIRS.map(d => d + f + '.glb').join(', ') + ') ตรวจว่าไฟล์อยู่ในโฟลเดอร์ models/ และเปิดผ่าน http:// ไม่ใช่ file://');
    return null;
  };
  function fit(model, radius, refName) {      // วัดขนาดจริงของโมเดลแล้วปรับสเกลให้ได้รัศมีที่ต้องการ
    const ref = (refName && model.getObjectByName(refName)) || model;
    const box = new THREE.Box3().setFromObject(ref, true), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    model.position.sub(c); const h = new THREE.Group(); h.add(model); h.scale.setScalar(radius * 2 / Math.max(s.x, s.y, s.z)); return h;
  }
  const objs = {};
  function makeBody(def, model, parent) {
    const pivot = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group();
    let inner, core = model && model.getObjectByName('core');
    if (model) {
      if (def.id === 'neptune' && !core) model.traverse(o => { if (/^neptune2/i.test(o.name) && o.parent) setTimeout(() => o.parent && o.parent.remove(o)); });
      model.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMapIntensity = 0.6; m.needsUpdate = true; } }); });
      inner = fit(model, def.r, def.ref);
    } else inner = new THREE.Mesh(new THREE.SphereGeometry(def.r, 48, 24), new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.9 }));
    if (core) tilt.add(inner); else spin.add(inner);
    tilt.rotation.z = (def.tilt || 0) * Math.PI / 180; tilt.add(spin); pivot.add(tilt); (parent || scene).add(pivot);
    return (objs[def.id] = { def, pivot, spinT: core || spin, r: def.r, wp: new THREE.Vector3() });
  }

  /* ---------- ยาน STARBLADE ---------- */
  const ship = { pivot: new THREE.Group(), engines: [], ready: false };
  function makeShip(model) {
    const rot = new THREE.Group(); rot.rotation.y = Math.PI / 2;            // หัวยานเดิมชี้ -X หมุนให้ชี้ +Z
    if (model) {
      rot.add(fit(model, SHIP.size / 2));
      const tex = glowTex(125, 230, 255);
      [[0.96, 0, 0.22], [0.96, 0, -0.22]].forEach(p => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x7de6ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set(...p); s.scale.set(0.45, 0.45, 1); model.add(s); ship.engines.push(s); });
    } else rot.add(new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.9, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8899aa })));
    ship.pivot.add(rot); scene.add(ship.pivot); ship.ready = true;
  }
  const shipPos = (a, out) => out.set(Math.cos(a) * SHIP.orbit, 0, Math.sin(a) * SHIP.orbit).applyEuler(new THREE.Euler(SHIP.incl, 0, 0));

  Promise.all([...BODIES, MOON, SHIP].map(d => load(d.file))).then(res => {
    BODIES.forEach((d, i) => makeBody(d, res[i]));
    makeBody(MOON, res[BODIES.length], objs.earth.pivot);
    makeShip(res[BODIES.length + 1]);
    document.body.classList.add('has3d');
  });

  /* ---------- วาร์ป: เส้นดาวรอบกล้อง + ยานบินนำหน้า ---------- */
  const N = 520, spos = new Float32Array(N * 6), sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N);
  const rnd = i => { const a = Math.random() * 6.283, r = 1.4 + Math.sqrt(Math.random()) * 28; sx[i] = Math.cos(a) * r; sy[i] = Math.sin(a) * r; };
  for (let i = 0; i < N; i++) { rnd(i); sz[i] = -Math.random() * 170; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(spos, 3));
  const streaks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  streaks.frustumCulled = false; streaks.visible = false; camera.add(streaks);
  const flash = document.createElement('div'); flash.id = 'warpflash'; document.body.appendChild(flash);
  let W = null; const ease = x => x * x * (3 - 2 * x);

  const api = window.Space3D = {
    ready: () => ship.ready && !reduce,
    warp(ms, done) {
      if (W) return;
      W = { t: 0, ms, done, fired: false };
      ship.pivot.removeFromParent(); camera.add(ship.pivot);                // ยานมาอยู่หน้ากล้อง
      ship.pivot.position.set(0, -0.3, -3.8); ship.pivot.rotation.set(0, Math.PI, 0); ship.pivot.scale.setScalar(1);
      streaks.visible = true;
      setTimeout(() => finish(), ms + 600);                                  // กันเผื่อแท็บถูกพักการวาด
    },
    reset() {                                                               // กด Back แล้วหน้ากลับมาจากแคช
      W = null; streaks.visible = false; flash.style.opacity = 0; camera.fov = 45; camera.updateProjectionMatrix();
      if (ship.ready) { ship.pivot.removeFromParent(); ship.pivot.scale.setScalar(1); scene.add(ship.pivot); }
    }
  };
  function finish() { if (W && !W.fired) { W.fired = true; W.done(); } }
  function warpStep(dt) {
    W.t = Math.min(1, W.t + dt * 1000 / W.ms); const t = W.t;
    const v = 3 + 230 * Math.pow(t, 2.3), boost = ease(Math.min(1, t / 0.6));
    for (let i = 0; i < N; i++) {
      sz[i] += v * dt; if (sz[i] > 6) { rnd(i); sz[i] = -170 - Math.random() * 20; }
      const k = i * 6, len = Math.min(v * 0.05, 45);
      spos[k] = sx[i]; spos[k + 1] = sy[i]; spos[k + 2] = sz[i]; spos[k + 3] = sx[i]; spos[k + 4] = sy[i]; spos[k + 5] = sz[i] - len;
    }
    sg.attributes.position.needsUpdate = true;
    camera.fov = 45 + 55 * ease(Math.max(0, (t - 0.2) / 0.7)); camera.updateProjectionMatrix();
    const sh = (0.01 + 0.03 * boost) * (t < 0.85 ? 1 : 0.3), p = ship.pivot;                  // ยานสั่นเมื่อเร่ง แล้วพุ่งหายเข้าไปในแสง
    p.position.set((Math.random() - 0.5) * sh, -0.3 + (Math.random() - 0.5) * sh, -3.8 - 70 * ease(Math.max(0, (t - 0.72) / 0.28)));
    p.rotation.z = Math.sin(T * 9) * 0.05 * boost;
    ship.engines.forEach((s, i) => { s.scale.setScalar(0.45 * (1 + 3.2 * boost)); s.material.opacity = 0.85 + 0.15 * Math.sin(T * 40 + i); });
    flash.style.opacity = t < 0.8 ? 0 : Math.min(1, (t - 0.8) / 0.18);
    if (t >= 1) finish();
  }

  /* ---------- กล้อง: ตาม section + เมาส์ขยับเล็กน้อย ---------- */
  const main = document.getElementById('main'), secs = main ? [...main.querySelectorAll('section')] : [];
  let idx = 0;
  const pick = () => { if (!main) return; const h = main.clientHeight; secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= h * 0.5) idx = i; }); };
  main && main.addEventListener('scroll', pick, { passive: true }); pick();
  let mx = 0, my = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const want = new THREE.Vector3(), look = new THREE.Vector3(), lookNow = new THREE.Vector3(0, 0, 0), d = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  camera.position.set(0, 16, 40);
  const overview = () => 40 * Math.max(1, 1.1 / camera.aspect);

  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setPixelRatio(dpr()); renderer.setSize(innerWidth, innerHeight, false); });

  let T = 0; const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05); if (document.hidden) return;
    T += reduce ? dt * 0.15 : dt;
    for (const id in objs) {
      const o = objs[id], df = o.def;
      if (id !== 'moon') { const a = df.phase + T * 6.283 / df.period; o.pivot.position.set(Math.cos(a) * df.orbit, 0, Math.sin(a) * df.orbit); }
      else { const a = T * 6.283 / df.period; o.pivot.position.set(Math.cos(a) * df.orbit, 0, Math.sin(a) * df.orbit); }
      o.spinT.rotation.y += df.spin * dt; o.pivot.getWorldPosition(o.wp);
    }
    if (ship.ready && !W) {
      const a = T * 6.283 / SHIP.period; shipPos(a, ship.pivot.position); shipPos(a + 0.06, tmp); ship.pivot.lookAt(tmp); ship.pivot.rotateZ(Math.sin(T * 1.3) * 0.18);
      ship.engines.forEach((s, i) => { s.scale.setScalar(0.45); s.material.opacity = 0.72 + 0.2 * Math.sin(T * 13 + i * 2) + 0.08 * Math.sin(T * 31); });
    }
    halos.forEach((h, i) => h.material.opacity = [0.9, 0.35, 0.16][i] * (0.94 + 0.06 * Math.sin(T * 1.6 + i)));
    stars.rotation.y = T * 0.003;

    const id = SHOTS[Math.min(idx, SHOTS.length - 1)], o = id && objs[id];
    if (!o) { const a = T * 0.04; want.set(Math.sin(a) * 9, 17, overview() * Math.cos(a * 0.6)); look.set(0, 0, 0); }
    else {                                                                   // เข้าใกล้ดาว ด้านที่หันเข้าหาดวงอาทิตย์ (สว่าง)
      const p = o.wp, r = o.r; d.set(p.x, 0, p.z).normalize(); rt.set(-d.z, 0, d.x);
      want.copy(p).addScaledVector(d, -r * 3.8).addScaledVector(rt, r * 1.6); want.y += r * 0.9;
      look.copy(p); const side = camera.aspect > 1 ? r * 1.7 : 0;           // จอกว้าง: ดันดาวไปทางขวา เว้นที่ให้ข้อความทางซ้าย
      tmp.copy(p).sub(want).cross(up).normalize(); look.addScaledVector(tmp, -side);
    }
    want.x += mx * 0.8; want.y -= my * 0.5;
    const k = 1 - Math.exp(-dt * 2.2);
    camera.position.lerp(want, k); lookNow.lerp(look, k); camera.lookAt(lookNow);
    if (W) warpStep(dt);
    renderer.render(scene, camera);
  });
})();