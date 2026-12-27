import * as T from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Homepage story: one operator, one fleet. Scroll drives p from 0 (hero) to 4 (agent cards).
// Renders only while on screen; browsers stop the loop in background tabs. Reduced motion jumps between still frames.
export default function startFleet(story, stage, canvas) {
let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true }); } catch (e) { story.dataset.off = "true"; return () => {}; }
const off = new AbortController(), on_ = { signal: off.signal };
gsap.registerPlugin(ScrollTrigger);

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = innerWidth < 760 ? 110 : 170, SHEEP = 60, INK = 0x0f1113, ORANGE = 0xff5a1f;
const scene = new T.Scene(); scene.background = new T.Color(INK); scene.fog = new T.Fog(INK, 24, 62);
const cam = new T.PerspectiveCamera(42, 1, .1, 120);
scene.add(new T.HemisphereLight(0xffffff, 0x30343a, 1.7));
const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(-6, 12, 7); scene.add(sun);
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77);
const smooth = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x)), mix = (a, b, f) => a + (b - a) * f;

// Drone = body, arms, rotors as three instanced meshes sharing one matrix
const merge = list => { const pos = [], nor = []; for (const g0 of list) { const g = g0.toNonIndexed(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g; };
const corners = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const body = merge([new T.BoxGeometry(.34, .15, .5), new T.BoxGeometry(.16, .12, .16).translate(0, -.11, .2)]);
const arms = merge([new T.BoxGeometry(1.05, .05, .07).rotateY(.75), new T.BoxGeometry(1.05, .05, .07).rotateY(-.75), ...corners.map(([x, z]) => new T.CylinderGeometry(.05, .05, .14, 6).translate(x * .38, .05, z * .36))]);
const rotors = merge(corners.map(([x, z]) => new T.CylinderGeometry(.25, .25, .015, 14).translate(x * .38, .13, z * .36)));
const inst = (g, m, n) => { const i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; scene.add(i); return i; };
const lam = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
const parts = [inst(body, lam(0xffffff), N), inst(arms, lam(0x7d838b), N), inst(rotors, lam(0xdfe3e6, { transparent: true, opacity: .42, depthWrite: false }), N),
  inst(new T.BoxGeometry(.11, .1, .05).translate(0, -.11, .3), new T.MeshBasicMaterial({ color: ORANGE }), N)]; // the lit camera: shows which way each drone looks
for (let i = 0; i < N; i++) parts[0].setColorAt(i, new T.Color(i % 14 === 0 ? ORANGE : 0xf1f3f4));

// Sheep
const wool = merge([new T.IcosahedronGeometry(.34, 1).scale(1, .85, 1.3).translate(0, .46, 0)]);
const dark = merge([new T.BoxGeometry(.2, .24, .28).translate(0, .56, .5), ...corners.map(([x, z]) => new T.BoxGeometry(.07, .28, .07).translate(x * .15, .13, z * .24))]);
const flock = [inst(wool, lam(0xf4f1ea), SHEEP), inst(dark, lam(0x3b3d42), SHEEP)];
const sheep = Array.from({ length: SHEEP }, (_, i) => { const a = i * 2.4, r = .62 * Math.sqrt(i % 12 + .4), pen = Math.floor(i / 12);
  return { x: Math.cos(a) * r * 1.5, z: Math.sin(a) * r * 1.3, pen, t: rnd() * 9, dx: 0, dz: 0 }; });
const pens = [[0, 0], [-9, -7], [9, -6], [-8, 5], [10, 5]];

// Fields with crop rows, fade in as the farm opens up
const fields = new T.Group(); scene.add(fields); const fMats = [];
[[-9, -7, 0x34452a], [0, -7.5, 0x4d4326], [9, -6.5, 0x2c4030], [-9, 4.6, 0x46502c], [0, 0, 0x33472b], [9.6, 4.6, 0x3f3524], [0, 8, 0x2f4329], [-18.5, -1, 0x3b3f25], [19, -1, 0x33462c]].forEach(([x, z, c], k) => {
  const w = k > 6 ? 8.4 : 8.6, d = k === 4 ? 6.8 : k > 6 ? 18 : k === 6 ? 7.6 : 11, mk = o => { const m = lam(c, { transparent: true, ...o }); fMats.push(m); return m; };
  const f = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mk()); f.position.set(x, .01, z); fields.add(f);
  if (k % 2 === 0 && k !== 4) { const rows = merge(Array.from({ length: 11 }, (_, i) => new T.BoxGeometry(.24, .2, d - .8).translate((i - 5) * w / 11.6, .1, 0))), m = mk(); m.color.multiplyScalar(1.7); const r = new T.Mesh(rows, m); r.position.set(x, 0, z); fields.add(r); }
});
const grid = new T.GridHelper(90, 45, 0x2b2f34, 0x22262a); scene.add(grid);

// Operator and the command links
const op = new T.Mesh(new T.BoxGeometry(.6, .6, .6), new T.MeshBasicMaterial({ color: ORANGE })); scene.add(op);
const ring = new T.Mesh(new T.RingGeometry(.85, .92, 4).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: ORANGE, side: T.DoubleSide, transparent: true })); scene.add(ring);
const L = 10, lineG = new T.BufferGeometry(); lineG.setAttribute('position', new T.BufferAttribute(new Float32Array(L * 6), 3));
const lines = new T.LineSegments(lineG, new T.LineBasicMaterial({ color: ORANGE, transparent: true, opacity: .32 })); lines.frustumCulled = false; scene.add(lines);

// Flight trails: a streak behind anything that moves fast
const trailG = new T.BufferGeometry(), tp = new Float32Array(N * 6), tc = new Float32Array(N * 6);
trailG.setAttribute('position', new T.BufferAttribute(tp, 3)); trailG.setAttribute('color', new T.BufferAttribute(tc, 3));
const trails = new T.LineSegments(trailG, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); trails.frustumCulled = false; scene.add(trails);

// Agent cards
const names = [['Inbox triage', 'Running'], ['Quote builder', 'Needs you'], ['Invoice check', 'Running'], ['CRM follow-up', 'Running'], ['Order intake', 'Running'], ['Weekly report', 'Done']];
const draw = (c, [n, s]) => { const x = c.getContext('2d'), hot = s === 'Needs you'; x.fillStyle = hot ? '#ff5a1f' : '#1f2227'; x.fillRect(0, 0, 640, 320); x.strokeStyle = hot ? '#ff5a1f' : '#555b63'; x.lineWidth = 5; x.strokeRect(2, 2, 636, 316);
  x.fillStyle = hot ? '#0f1113' : '#fff'; x.font = "700 66px 'Geologica Variable',sans-serif"; x.fillText(n, 40, 118); x.font = "500 44px 'JetBrains Mono Variable',monospace"; x.fillStyle = hot ? '#0f1113' : s === 'Done' ? '#8f959c' : '#c9ced3'; x.fillText(s, 40, 256); };
const cards = names.map((d, i) => { const c = Object.assign(document.createElement('canvas'), { width: 640, height: 320 }); draw(c, d); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(3.5, 1.75), new T.MeshBasicMaterial({ map: tex, fog: false })); m.position.set((i % 2 - .5) * 3.8, 8.05 - Math.floor(i / 2) * 2.05, 0); scene.add(m); return { m, c, d, tex }; });
document.fonts?.ready.then(() => { cards.forEach(k => { draw(k.c, k.d); k.tex.needsUpdate = true; }); dirty = true; });

// Where each drone wants to be, per scroll stop: [x, y, z, scale]
const D = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, R = 3 + rnd() * 1.9, cols = N > 120 ? 17 : 11, gx = i % cols - (cols - 1) / 2, gz = Math.floor(i / cols) - 4.5, arc = (i / 9 - .5) * 2.5, k = i % 6, card = cards[k].m.position;
  return { s: [[Math.cos(a) * r * R * 1.75, y * R * .62, Math.sin(a) * r * R, .62],
    i ? [Math.cos(a) * 12, 13, -9 + Math.sin(a) * 6, 0] : [.5, 2.3, 2.5, 1.7],
    i < 10 ? [Math.sin(arc) * 4.8, 1.9 + (i % 2) * .5, Math.cos(arc) * 3.7 - .3, 1] : [Math.cos(a) * 15, 11, -12 + Math.sin(a) * 6, 0],
    [gx * (cols > 12 ? 2.1 : 2.5), 3 + (i % 3) * .35, gz * 2.3, 1],
    i < 6 ? [card.x, card.y, -.2, .05] : [Math.cos(a) * (7 + rnd() * 6), 5.5 + (rnd() - .5) * 9, -5 - rnd() * 9, .6]],
    d: rnd() * .35, t: rnd() * 9, p: new T.Vector3(), b: new T.Vector3(), o: new T.Vector3(), w: new T.Vector3(), sc: 0, rx: 0, rz: 0, yaw: 0, vel: new T.Vector3() }; });
const OP = [[0, 0, 0], [-2, .32, 2], [0, .32, 5.4], [0, .5, 0], [0, 1.95, 0]];
const CAM = [[0, 1.6, 14.5, 0, 0, 0], [3.2, 3, 9.8, 0, 1.2, .8], [1.5, 7.5, 13.5, 0, .7, .6], [0, 18, 23, 0, 0, -1], [0, 6, 14.6, 0, 5.6, 0]];

const S = { p: 0 }, mouse = { x: 0, y: 0, on: 0, boom: 0 }, hero = story.querySelector('.fleet-hero'), caps = [...story.querySelectorAll('.fleet-cap')];
let W = 1, H = 1, dirty = true, seen = true, wide = true;
const size = () => { W = stage.clientWidth; H = stage.clientHeight; wide = W > 760; gl.setPixelRatio(Math.min(devicePixelRatio, wide ? 2 : 1.5)); gl.setSize(W, H, false); cam.aspect = W / H; dirty = true; };
const ro = new ResizeObserver(size); ro.observe(stage); size();
stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * 2 - 1; mouse.y = 1 - (e.clientY - r.top) / r.height * 2; mouse.on = 1; }, on_);
stage.addEventListener('pointerleave', () => { mouse.on = 0; }, on_);
// a click or tap bursts the flock; it regroups on its own
stage.addEventListener('click', e => { if (still) return; const r = stage.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * 2 - 1; mouse.y = 1 - (e.clientY - r.top) / r.height * 2; mouse.boom = 1; }, on_);

const tl = gsap.timeline({ scrollTrigger: { trigger: story, start: () => `top ${stage.offsetTop + parseFloat(getComputedStyle(stage).top || 0)}px`, end: 'bottom bottom', scrub: still ? true : .6 }, defaults: { ease: 'none' }, onUpdate: () => dirty = true });
tl.to(hero, { yPercent: -110, duration: .55, ease: 'power1.in' }, 0);
[1, 2, 3, 4].forEach((k, i) => { const at = (k - 1) * 1.15 + .3; // each stop: travel, then hold
  tl.to(S, { p: k, duration: .75, ease: still ? 'steps(1)' : 'power1.inOut' }, at); tl.fromTo(caps[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, at + .45); if (k < 4) tl.to(caps[i], { autoAlpha: 0, duration: .15 }, at + 1.15); });
tl.to({}, { duration: .35 });

const O = new T.Object3D(), stare = new T.Vector3(), ray = new T.Raycaster(), plane = new T.Plane(), hit = new T.Vector3(), nrm = new T.Vector3(), tmp = new T.Vector3(), opT = new T.Vector3(), away = new T.Vector3(), was = new T.Vector3();
let first = true, last = 0, rush = 0, chase = 0, tracked = false;
function frame(ms) {
  if (!seen || (still && !dirty)) return; dirty = false;
  const t = still ? 0 : ms / 1000, dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms;
  const p = S.p, a = Math.min(3, Math.floor(p)), f = p - a, k = first || still ? 1 : 1 - Math.exp(-dt * 7);
  const near = n => smooth(1 - Math.abs(p - n)), e = smooth(f), far = Math.max(1, Math.min(1.75, 1.05 / cam.aspect));
  // camera, plus a view shift that leaves room for the text
  const c = CAM[a].map((v, i) => mix(v, CAM[a + 1][i], e)); const zoom = mix(far, wide ? far : 1.42, smooth(p - 3));
  tmp.set(c[3], c[4], c[5]); cam.position.set(c[0], c[1], c[2]).sub(tmp).multiplyScalar(zoom).add(tmp); cam.lookAt(tmp);
  scene.fog.near = 24 * zoom; scene.fog.far = 62 * zoom;
  const h = smooth(p), hs = hero.offsetHeight / H * .5; cam.setViewOffset(W, H, wide ? -W * .17 * h : 0, mix(-H * hs, wide ? 0 : H * .15, h), W, H); cam.updateMatrixWorld();
  // cursor in the world
  cam.getWorldDirection(nrm); ray.setFromCamera(mouse, cam); opT.fromArray(OP[a]).lerp(tmp.fromArray(OP[a + 1]), e);
  plane.setFromNormalAndCoplanarPoint(nrm, opT); const cast = !still && (mouse.on || mouse.boom) && ray.ray.intersectPlane(plane, hit), on = mouse.on && cast, boom = mouse.boom && cast && p < 3.5; mouse.boom = 0;
  // how fast the cursor is moving through the flock: a slow cursor parts it, a fast one scatters it
  rush = mix(on && tracked ? Math.min(30, hit.distanceTo(was) / dt) : 0, rush, Math.exp(-dt * 9)); tracked = !!on; if (on) was.copy(hit);
  chase = mix(chase, on ? near(0) : 0, 1 - Math.exp(-dt * 3)); const reach = 2.1 + rush * .05;
  if (on && p < .9) { tmp.copy(hit).sub(opT).clampLength(0, 1.6); opT.addScaledVector(tmp, 1 - h); }
  op.position.lerp(opT, k); op.scale.setScalar(mix(.75, 1, near(3) + near(2) * .3)); op.rotation.y = t * .5; ring.position.copy(op.position); ring.position.y -= .28; ring.scale.setScalar(1 + .12 * Math.sin(t * 2.4)); ring.material.opacity = 1 - smooth(p - 3);

  stare.copy(hit).addScaledVector(nrm, -5); // the whole flock turns its cameras to the cursor
  D.forEach((d, i) => { const g = smooth((f * 1.35) - d.d), A = d.s[a], B = d.s[a + 1], x0 = d.p.x, z0 = d.p.z, y0 = d.p.y;
    let x = mix(A[0], B[0], g), y = mix(A[1], B[1], g) + Math.sin(g * Math.PI) * .8, z = mix(A[2], B[2], g);
    const q = near(0); if (q) { const w = t * .16 * q, cs = Math.cos(w), sn = Math.sin(w), X = x * cs - z * sn; z = x * sn + z * cs; x = X; x += op.position.x * .5 * q; y += op.position.y * .5 * q; }
    if (a === 0 || i) { x += Math.sin(t * .9 + d.t) * .12; } else { x += Math.sin(t * .7) * 1.3 * near(1); }
    y += Math.sin(t * 1.5 + d.t * 3) * .09; z += Math.cos(t * .8 + d.t) * .12;
    const scout = i === 0 ? chase : 0; // one drone leaves the flock and follows you
    if (scout) { x = mix(x, hit.x + Math.sin(t * 1.3) * .5, scout); y = mix(y, hit.y + .75 + Math.sin(t * 2.1) * .12, scout); z = mix(z, hit.z + 3.2, scout); }
    tmp.set(x, y, z); d.b.lerp(tmp, i ? k : mix(k, first ? 1 : 1 - Math.exp(-dt * 3.2), scout));
    if ((on || boom) && p < 3.5 && scout < .5) { ray.ray.closestPointToPoint(d.b, away).sub(d.b).negate(); const q = away.length() || .01; away.divideScalar(q);
      if (on && q < reach) d.w.addScaledVector(away, (1 - q / reach) * (26 + rush * 9) * dt);
      if (boom) d.w.addScaledVector(away, 20 * far * Math.exp(-q / (2.4 * far))); }
    d.w.addScaledVector(d.o, -13 * dt).multiplyScalar(Math.exp(-dt * 3.4)); d.o.addScaledVector(d.w, dt).clampLength(0, 5); d.p.copy(d.b).add(d.o);
    d.sc = mix(d.sc, mix(mix(A[3], B[3], g), 1.15, scout), k);
    const vx = first ? 0 : (d.p.x - x0) / dt, vz = first ? 0 : (d.p.z - z0) / dt; d.rx = mix(d.rx, Math.max(-.5, Math.min(.5, vz * .07)), .15); d.rz = mix(d.rz, Math.max(-.5, Math.min(.5, -vx * .07)), .15);
    const base = a === 1 || a === 2 ? Math.PI * near(2) : 0, look = chase > .02 ? mix(base, Math.atan2(stare.x - d.p.x, stare.z - d.p.z), chase) : base;
    d.yaw = first || still ? look : mix(d.yaw, look, 1 - Math.exp(-dt * (3 + d.d * 14))); const nod = chase * .7 * Math.atan2(d.p.y - stare.y, Math.hypot(stare.x - d.p.x, stare.z - d.p.z) + 1);
    d.vel.lerp(tmp.set(vx, first ? 0 : (d.p.y - y0) / dt, vz), .3); const sp = d.vel.length(), tl_ = Math.min(.3, 2.6 / (sp + .01)) * Math.min(1, d.sc * 2), glow = smooth((sp - 1.6) / 5) * .8, j = i * 6;
    tp[j] = d.p.x; tp[j + 1] = d.p.y; tp[j + 2] = d.p.z; tp[j + 3] = d.p.x - d.vel.x * tl_; tp[j + 4] = d.p.y - d.vel.y * tl_; tp[j + 5] = d.p.z - d.vel.z * tl_; tc[j] = glow; tc[j + 1] = glow * .35; tc[j + 2] = glow * .12;
    O.position.copy(d.p); O.rotation.set(d.rx + nod, d.yaw, d.rz, 'XZY'); O.scale.setScalar(Math.max(.0001, d.sc)); O.updateMatrix(); for (const m of parts) m.setMatrixAt(i, O.matrix); });
  for (const m of parts) m.instanceMatrix.needsUpdate = true;
  trailG.attributes.position.needsUpdate = trailG.attributes.color.needsUpdate = true;

  const farm = smooth((p - 2.15) / .7) * (1 - smooth((p - 3.15) / .5)), ground = smooth((p - .25) / .5) * (1 - smooth((p - 3.2) / .5));
  fMats.forEach(m => m.opacity = farm); fields.visible = farm > .01; grid.visible = ground > .01; grid.position.y = mix(-6, 0, ground);
  sheep.forEach((s, i) => { const vis = s.pen ? farm : ground, [px, pz] = pens[s.pen]; let x = px + s.x + Math.sin(t * .3 + s.t) * .2, z = pz + s.z + Math.cos(t * .25 + s.t) * .2;
    if (!s.pen) { x += Math.sin(t * .7 - .7) * .6 * near(1); const w = D[0].p, ux = x - w.x, uz = z - w.z, r = Math.hypot(ux, uz); if (r < 2) { x += ux / (r + .1) * (2 - r) * .6; z += uz / (r + .1) * (2 - r) * .6; } }
    O.position.set(x, Math.abs(Math.sin(t * 3 + s.t)) * .05, z); O.rotation.set(0, Math.sin(s.t * 5 + t * .2) * 1.2 + 2.6, 0, 'XYZ'); O.scale.setScalar(Math.max(.0001, vis * .95)); O.updateMatrix(); for (const m of flock) m.setMatrixAt(i, O.matrix); });
  for (const m of flock) m.instanceMatrix.needsUpdate = true;

  cards.forEach(({ m }, i) => { const s = smooth((p - 3.35 - i * .05) / .35); m.scale.setScalar(Math.max(.0001, s)); m.visible = s > .01; });
  const v = lineG.attributes.position; for (let i = 0; i < L; i++) { const d = D[i], q = Math.min(1, d.sc * 2.5) * (1 - smooth((p - 3) / .4)); v.setXYZ(i * 2, op.position.x, op.position.y, op.position.z); v.setXYZ(i * 2 + 1, mix(op.position.x, d.p.x, q), mix(op.position.y, d.p.y, q), mix(op.position.z, d.p.z, q)); } v.needsUpdate = true;
  op.visible = p < 3.7; first = false; gl.render(scene, cam);
}
const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; dirty = true; }); io.observe(stage);
gl.setAnimationLoop(frame);
return () => { off.abort(); gl.setAnimationLoop(null); ro.disconnect(); io.disconnect(); tl.scrollTrigger?.kill(); tl.kill();
  scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); gl.dispose(); };
}
