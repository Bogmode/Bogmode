import * as T from "three";
import { ANIMALS } from "./shards";

// The БОГMODE symbol: a metal triangle with a rotor on each corner and an animal cut from shards.
// One clock drives everything. Scrolling or dragging adds turn speed, turn speed drives the rotors, and each full turn shifts the animal.
// With `forge`, the site's particles gather into the animal first and harden into metal from the ground up. onForged runs once the metal is whole.
// start(canvas, { animal, onAnimal, forge, onForged }) → { stop, show, next }. Throws if there is no WebGL. The loop stops off-screen and in background tabs.

export const ORDER = ["dragon", "hare", "wolf", "stag", "manticore", "bear"];
const EYES = { dragon: 0xff9be3, hare: 0x16c3dc, wolf: 0xff5a1f, stag: 0x35c46a, manticore: 0xb9ee2b, bear: 0xffffff };
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export default function start(canvas, { animal = "dragon", onAnimal, forge = false, onForged } = {}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = innerWidth < 821;
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 50), root = new T.Group(); scene.add(root);

  // Studio light for the metal to reflect
  const room = new T.Scene(); room.background = new T.Color(0.035, 0.037, 0.042);
  [[0, 1.5, 11, 13, 8, 0.62, 0xeef2ff], [-1.5, 0.5, 10, 1.6, 9, 2.1], [0, 7, 4, 9, 1.6, 9], [-6, 2, 5, 1, 8, 7], [6, -1, 5, 0.7, 8, 6], [2.5, 3, 8, 1.1, 5, 3.2], [-2, -4, 7, 6, 0.8, 2.6], [0, -7, 1, 10, 2, 1.6, 0xffb070], [-7, 0, -3, 3, 6, 3, 0x9fc4ff], [7, 3, -3, 2, 6, 3]].forEach(([x, y, z, w, h, i, c = 0xffffff]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  });
  const pm = new T.PMREMGenerator(gl), env = pm.fromScene(room, 0.012); scene.environment = env.texture; pm.dispose();
  room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });

  // Silver with gold streaks that flow across every part as one sheet
  const clock = { value: 3 }, front = { value: 9 }, heat = { value: new T.Color(EYES[animal] ?? EYES.dragon) }; // front: the height the metal has hardened to
  const metal = (gold) => {
    const m = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.24 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = clock; s.uniforms.uR = front; s.uniforms.uE = heat; s.uniforms.uG = { value: gold };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <project_vertex>", "#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vW; uniform float uT, uG, uR; uniform vec3 uE;
float flow(vec2 p) { p += .42 * sin(p.yx * vec2(2.3, 1.7) + uT * vec2(.5, -.38)); p += .24 * sin(p.yx * vec2(4.7, 3.9) - uT * vec2(.33, .45)); return sin(p.x * 2.2 + p.y * 3.6 + uT * .55); }
float hs(float n) { return fract(sin(n * 91.7) * 4375.5); }
float brush(vec2 p) { float x = p.x * 62. + p.y * 21., i = floor(x); return mix(hs(i), hs(i + 1.), smoothstep(0., 1., fract(x))); }`)
        .replace("#include <color_fragment>", `#include <color_fragment>
float fl = flow(vW.xy), bs = brush(vW.xy), up = uR - vW.y - .22 * bs; if (up < 0.) discard; float gd = smoothstep(.52, .72, fl + uG) - .55 * smoothstep(.9, .98, fl + uG) * step(uG, .3);
diffuseColor.rgb = mix(vec3(.80, .82, .85), vec3(1., .62, .2), clamp(gd, 0., 1.)) * (.9 + .1 * bs);`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(.15, .36, bs * .6 + .4 * smoothstep(-.4, .6, fl));")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uE * 2.4 * (1. - smoothstep(0., .3, up));")
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
normal = normalize(normal + .16 * vec3(sin(vW.y * 3.1 + fl * 1.3 + uT * .6), cos(vW.x * 2.7 - fl * 1.1 - uT * .5), 0.));`);
    };
    m.customProgramCacheKey = () => "bog-metal";
    return m;
  };
  const silver = metal(0), gold = metal(0.55);
  const solid = (shape, depth, b = 0.022) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: phone ? 2 : 3 });
  const poly = (pts) => new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
  const tri = (r) => [0, 1, 2].map((i) => [r * Math.cos(Math.PI / 2 + (i * TAU) / 3), r * Math.sin(Math.PI / 2 + (i * TAU) / 3)]);
  const ring = (o, i) => { const s = poly(tri(o)); s.holes.push(poly(tri(i).reverse())); return s; };

  // Frame and rotors
  const frame = new T.Group(); root.add(frame);
  const inner = new T.Mesh(solid(ring(1.66, 1.4), 0.16, 0.035), gold), outer = new T.Mesh(solid(ring(1.85, 1.775), 0.07, 0.016), silver);
  inner.position.z = -0.3; outer.position.z = -0.25; frame.add(inner, outer);
  const blade = new T.Shape(); blade.moveTo(0.025, -0.03); blade.quadraticCurveTo(0.1, -0.085, 0.235, -0.03); blade.quadraticCurveTo(0.25, 0, 0.235, 0.02); blade.quadraticCurveTo(0.12, 0.035, 0.025, 0.03);
  const bladeG = solid(blade, 0.012, 0.006), blur = new T.MeshBasicMaterial({ color: 0xdfe3e8, transparent: true, opacity: 0, depthWrite: false });
  const backG = new T.CircleGeometry(0.265, 48), backM = new T.MeshBasicMaterial({ color: 0x0d0e10 }), hoopG = new T.TorusGeometry(0.285, 0.028, 16, 64), hubG = new T.CylinderGeometry(0.045, 0.055, 0.1, 24), blurG = new T.CircleGeometry(0.24, 48);
  const rotors = tri(1.84).map(([x, y], i) => {
    const hold = new T.Group(), spin = new T.Group(), back = new T.Mesh(backG, backM), hub = new T.Mesh(hubG, gold), disc = new T.Mesh(blurG, blur);
    hold.position.set(x, y, -0.1); back.position.z = -0.02; disc.position.z = 0.075; hub.rotation.x = Math.PI / 2; spin.position.z = 0.05;
    for (let k = 0; k < 4; k++) { const arm = new T.Group(), b = new T.Mesh(bladeG, gold); b.rotation.x = 0.5; arm.rotation.z = (k * Math.PI) / 2; arm.add(b); spin.add(arm); }
    spin.add(hub); hold.add(back, new T.Mesh(hoopG, silver), spin, disc); frame.add(hold);
    return { hold, spin, back, disc, way: i % 2 ? -1 : 1 };
  });

  // Animals. Every piece sits in a slot, and a shift flips each slot from one animal's piece to the next one's.
  const beast = new T.Group(); beast.position.z = 0.12; root.add(beast);
  const middle = (p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
  const herd = Object.fromEntries(ORDER.map((name) => [name, ANIMALS[name].shards.map((raw, i) => {
    const p = raw.map(([x, y]) => [x / 100, -y / 100]), c = middle(p), g = solid(poly(p.map(([x, y]) => [x - c[0], y - c[1]])), 0.1, 0.02).translate(0, 0, -0.05), mesh = new T.Mesh(g, silver);
    mesh.visible = false;
    return { mesh, c, tx: 0.1 * Math.sin(i * 2.4), ty: 0.13 * Math.cos(i * 2.4) };
  })]));
  const base = Object.values(herd).sort((a, b) => b.length - a.length)[0];
  const seat = Object.fromEntries(ORDER.map((name) => { // nearest free slot, so pieces travel as little as possible
    const out = base.map(() => null);
    herd[name].forEach((s) => { let best = -1, far = 99; base.forEach((b, i) => { const d = Math.hypot(b.c[0] - s.c[0], b.c[1] - s.c[1]); if (!out[i] && d < far) { far = d; best = i; } }); out[best] = s; });
    return [name, out];
  }));
  const slots = base.map((b, i) => { const g = new T.Group(); ORDER.forEach((n) => seat[n][i] && g.add(seat[n][i].mesh)); beast.add(g); return { g, z: i * 0.012, wait: (b.c[1] + 1.2) / 2.4 }; });
  const eye = new T.Mesh(new T.OctahedronGeometry(0.045), new T.MeshBasicMaterial()); beast.add(eye);
  let from = ANIMALS[animal] ? animal : "dragon", to = from, t = 1; const queue = [], ca = new T.Color(), cb = new T.Color();
  let angle = 0, speed = 0, mark = 0, forging = forge && !still, begun = false, age = 0, real = 0;
  const pose = () => {
    slots.forEach((s, i) => {
      const a = seat[from][i], b = seat[to][i], e = ease(t * 1.6 - Math.min(1, Math.max(0, s.wait)) * 0.6), first = e < 0.5 && from !== to, on = first ? a : b, lift = Math.sin(Math.PI * e);
      const A = a?.c || b?.c.map((v) => v * 0.3) || [0, 0], B = b?.c || A.map((v) => v * 0.3);
      ORDER.forEach((n) => { const p = seat[n][i]; if (p) p.mesh.visible = p === on; });
      s.g.position.set(mix(A[0], B[0], e) + lift * A[0] * 0.25, mix(A[1], B[1], e) + lift * 0.1, s.z + lift * 0.75);
      s.g.rotation.set((on?.tx || 0) + lift * 0.5, (on?.ty || 0) + (first ? e : e - 1) * Math.PI, 0);
      s.g.scale.setScalar(Math.max(0.001, a && b ? 1 : first ? 1 - e * 2 : from === to ? 1 : e * 2 - 1));
    });
    const e = ease(t), p = ANIMALS[from].eye, q = ANIMALS[to].eye;
    eye.position.set(mix(p[0], q[0], e) / 100, -mix(p[1], q[1], e) / 100, 0.3 + Math.sin(Math.PI * e) * 0.6); eye.rotation.y = e * 9;
    eye.material.color.lerpColors(ca.set(EYES[from]), cb.set(EYES[to]), e);
  };
  const show = (name) => {
    if (!ANIMALS[name]) return;
    if (t < 1 || forging) { queue[0] = name; return; }
    if (name === to) return;
    from = to; to = name; mark = angle; t = still ? 1 : 0; onAnimal?.(name); pose(); if (still) draw(); else speed += 3;
  };
  const next = () => { mark = angle; show(ORDER[(ORDER.indexOf(queue[0] || to) + 1) % ORDER.length]); };

  let W = 1, H = 1, dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);
  const draw = () => gl.render(scene, cam);
  const size = () => {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; gl.setPixelRatio(dpr); gl.setSize(W, H, false); cam.aspect = W / H;
    cam.position.z = 4.75 / (2 * Math.tan((14 * Math.PI) / 180)) / Math.min(1, cam.aspect); cam.updateProjectionMatrix(); draw();
  };

  let spin = 0, spun = 0, lastY = scrollY, drag = null, px = 0, py = 0, tx = 0, ty = 0;
  const step = (dt) => {
    speed += (scrollY - lastY) * 0.013; lastY = scrollY;
    speed = Math.max(-14, Math.min(14, speed * Math.exp(-dt * 1.9))); angle += speed * dt; frame.rotation.z = -angle;
    const want = speed * 4.2; spin += (want - spin) * (1 - Math.exp(-dt * (Math.abs(want) > Math.abs(spin) ? 7 : 1.3))); spun += spin * dt;
    rotors.forEach((r) => { r.spin.rotation.z = -spun * r.way; r.hold.rotation.z = angle; }); blur.opacity = Math.min(0.16, Math.abs(spin) * 0.004);
    if (forging) forgeStep(dt); else if (Math.abs(angle - mark) >= TAU) next();
    if (t < 1) { t = Math.min(1, t + dt / 1.25); pose(); if (t === 1 && queue.length) show(queue.shift()); }
    px += (tx - px) * (1 - Math.exp(-dt * 5)); py += (ty - py) * (1 - Math.exp(-dt * 5));
    root.rotation.set(py * 0.35, px * 0.6 + Math.sin(angle * 0.5) * 0.16, 0);
    clock.value += dt * (1 + Math.min(2, Math.abs(speed) * 0.25)); scene.environmentRotation.y = 0.3 * Math.sin(angle * 0.5 + clock.value * 0.25);
  };

  // The entrance: the same dust sphere as on the product pages. It waits as a sphere until the symbol is well on screen.
  let dust = null;
  if (forging) {
    const N = phone ? 2400 : 6000, spots = [], put = (x, y, z, turn) => spots.push([x, y, z, turn]), R = Math.random;
    const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
    const parts = ANIMALS[from].shards.map((s) => { const p = s.map(([x, y]) => [x / 100, -y / 100]), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; return { p, box, area: (box[1] - box[0]) * (box[3] - box[2]) }; }), all = parts.reduce((a, s) => a + s.area, 0);
    parts.forEach(({ p, box, area }) => { const n = Math.round((N * 0.66 * area) / all); for (let k = 0; k < n; k++) {
      if (k % 5 < 2) { const i = (R() * p.length) | 0, a = p[i], b = p[(i + 1) % p.length], u = R(); put(mix(a[0], b[0], u), mix(a[1], b[1], u), 0.2, 0); continue; }
      let x, y, tries = 0; do { x = mix(box[0], box[1], R()); y = mix(box[2], box[3], R()); } while (!inside(p, x, y) && ++tries < 12); if (tries < 12) put(x, y, 0.2, 0);
    } });
    while (spots.length < N) {
      const i = (R() * 3) | 0;
      if (R() < 0.24) { const a = R() * TAU, r = R() < 0.6 ? 0.285 : 0.24 * R(), c = tri(1.84)[i]; put(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), -0.05, 1); }
      else { const r = R() < 0.3 ? 1.81 : mix(1.4, 1.66, R()), a = tri(r)[i], b = tri(r)[(i + 1) % 3], u = R(); put(mix(a[0], b[0], u), mix(a[1], b[1], u), -0.12, 1); }
    }
    for (let i = spots.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [spots[i], spots[j]] = [spots[j], spots[i]]; }
    const to = new Float32Array(N * 4), ball = new Float32Array(N * 3), rnd = new Float32Array(N * 2), golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), k = 0.82 + 0.18 * R(); to.set(spots[i], i * 4); ball.set([Math.cos(golden * i) * r * k, y * k, Math.sin(golden * i) * r * k], i * 3); rnd.set([R(), R() < 0.4 ? 1 : 0], i * 2); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(ball, 3)); g.setAttribute("aTo", new T.BufferAttribute(to, 4)); g.setAttribute("aRnd", new T.BufferAttribute(rnd, 2));
    dust = new T.Points(g, new T.ShaderMaterial({
      transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { uT: clock, uR: front, uC: { value: heat.value.clone().convertLinearToSRGB() }, uG: { value: 0 }, uA: { value: 0 }, uD: { value: dpr } },
      vertexShader: `attribute vec4 aTo; attribute vec2 aRnd; uniform float uT, uR, uG, uA, uD; varying float vA, vHot;
void main() {
  float m = clamp(uG * 1.5 - aRnd.x * .5, 0., 1.); m = m * m * (3. - 2. * m);
  float c = cos(uT * .16), s = sin(uT * .16); vec3 b = vec3(position.x * c + position.z * s, position.y, position.z * c - position.x * s);
  float w = sin(b.x * 3.1 + uT * .7) * cos(b.y * 3.7 - uT * .5) + .5 * sin(b.z * 5.3 + b.y * 2.3 + uT * .9), near = (b.z + 1.) * .5, lit = clamp(w * .5 + .45, 0., 1.);
  float ta = -uA * aTo.w; vec3 to = vec3(aTo.x * cos(ta) - aTo.y * sin(ta), aTo.x * sin(ta) + aTo.y * cos(ta), aTo.z);
  vec3 p = mix(b * (.86 + .035 * sin(uT * 1.1)) * (1. + w * .11) * 1.5, to + .008 * vec3(cos(uT + aRnd.x * 40.), sin(uT * .9 + aRnd.x * 70.), 0.), m);
  vec4 world = modelMatrix * vec4(p, 1.); gl_Position = projectionMatrix * viewMatrix * world;
  float size = mix(.8 + near * .9 + lit * 1.1, 1.1 + aRnd.x * 1.1, m) * 1.25 * uD, shown = max(size, 2.5); gl_PointSize = shown;
  vA = mix(min(1., (.16 + .95 * near) * (.42 + .7 * lit)), .5 + .35 * aRnd.y + .15 * aRnd.x, m) * size / shown * smoothstep(-.12, .06, world.y - uR); vHot = aRnd.y;
}`,
      fragmentShader: `uniform vec3 uC; varying float vA, vHot; void main() { float a = vA * smoothstep(.5, .15, length(gl_PointCoord - .5)); gl_FragColor = vec4(mix(vec3(.94, .94, .92), uC, vHot) * a, a); }`,
    }));
    dust.frustumCulled = false; dust.renderOrder = 5; root.add(dust); front.value = -3;
  }
  const bare = () => { rotors.forEach((r) => { r.back.visible = r.disc.visible = front.value > r.hold.getWorldPosition(new T.Vector3()).y + 0.3; }); eye.visible = front.value > eye.position.y + 0.3; };
  const forgeStep = (dt) => {
    if (begun) age += real || dt; // real time, so a slow screen skips ahead instead of dragging the entrance out
    const u = dust.material.uniforms; u.uG.value = Math.max(0, Math.min(1, (age - 0.4) / 1.7)); u.uA.value = angle; u.uD.value = dpr;
    front.value = age < 2.2 ? -3 : -2.5 + 5.4 * ease((age - 2.2) / 1.5); bare();
    if (age < 3.8) return;
    forging = false; front.value = 9; bare(); mark = angle; root.remove(dust); dust.geometry.dispose(); dust.material.dispose(); dust = null;
    onForged?.(); if (queue.length) show(queue.shift());
  };
  if (forging) bare();

  // Runs at the screen's own refresh rate (120 Hz where the browser allows it). If frames run late, it lowers its resolution, never its speed.
  let raf = 0, last = 0, seen = false, late = [], best = 99;
  const loop = (now) => {
    raf = requestAnimationFrame(loop); const ms = now - last; last = now; real = Math.min(0.6, ms / 1000); step(Math.min(0.05, ms / 1000)); draw();
    if (ms < 200) late.push(ms);
    if (late.length >= 60) { const s = [...late].sort((a, b) => a - b), avg = late.reduce((a, b) => a + b) / 60; best = Math.min(best, s[30]); late = []; if ((avg > best * 1.3 || avg > 22) && dpr > 1) { dpr = Math.max(1, dpr - 0.25); size(); } }
  };
  const run = () => { const on = seen && !document.hidden && !still; if (on && !raf) { last = performance.now(); lastY = scrollY; late = []; raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };

  const at = (e) => { const r = canvas.getBoundingClientRect(); return Math.atan2(-(e.clientY - r.top - H / 2), e.clientX - r.left - W / 2); };
  const down = (e) => { if (still) return; drag = at(e); canvas.setPointerCapture?.(e.pointerId); };
  const move = (e) => { const r = canvas.getBoundingClientRect(); tx = (e.clientX - r.left) / W - 0.5; ty = (e.clientY - r.top) / H - 0.5; if (drag === null) return; const a = at(e); let d = a - drag; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; drag = a; speed -= d * 5; };
  const up = () => { drag = null; };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (e.intersectionRatio >= 0.45) begun = true; run(); }, { threshold: [0, 0.45] });
  pose(); size(); ro.observe(canvas); io.observe(canvas); document.addEventListener("visibilitychange", run);

  const stop = () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", run);
    canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); env.dispose(); gl.dispose();
  };
  if (!forging) onForged?.();
  return { stop, show, next, step, draw, push: (v) => { speed += v; } };
}
