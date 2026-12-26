"use client";
import { useEffect, useRef, useState } from "react";
import { useSkin } from "./SkinProvider";
import TotemMark from "./TotemMark";
import { SKIN_TOTEM, sampleTotem } from "./totems";
import { createDust } from "./dust";

// The homepage swarm on its own, without the inboxes: breathes as a sphere, gathers into the active totem, lets go.
// With `tour`, each breath gathers into the next animal in its own colour: the brand, then the two products.
// Pauses off-screen and in background tabs; reduced motion gets one still frame of the totem.
const TOUR = [null, { totem: "stag", color: "#35C46A", name: "Drone Shepherd" }, { totem: "hare", color: "#05B6CB", name: "Agents" }];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

function startSwarm(canvas, box, api, skin, tour, onName) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 820px)").matches;
  const N = small ? 2400 : 6000, dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  const frameGap = small ? 1000 / 60 : 0, CYCLE = 13, ease = (x) => x * x * (3 - 2 * x);
  const hot = new Float32Array(N), rnd = new Float32Array(N), ball = new Float32Array(N * 3), dots = new Float32Array(N * 4);
  const px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    rnd[i] = Math.random(); hot[i] = Math.random() < 0.4 ? 1 : 0;
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), shell = 0.82 + 0.18 * Math.random();
    ball.set([Math.cos(golden * i) * r * shell, y * shell, Math.sin(golden * i) * r * shell], i * 3);
  }
  const dust = createDust(canvas, hot);
  if (!dust) { box.dataset.off = "true"; return () => {}; }

  let shape = sampleTotem(SKIN_TOTEM[skin] || "wolf", N, 2), W = 0, H = 0, R = 0, cy = 0, t = 0, cycleStart = 0, placed = false;
  const mouse = { x: -999, y: -999 };
  const accent = () => { const c = getComputedStyle(box).getPropertyValue("--accent").trim(); return /^#[0-9a-f]{6}$/i.test(c) ? c : c === "#fff" ? "#ffffff" : "#FF5A1F"; };
  let own = skin, stop = 0, turn = 0, from = null, fade = 1, named = false;
  const target = () => (tour && TOUR[stop]?.color) || accent();
  const tint = () => { fade = 1; dust.color(target()); };
  const next = () => {
    from = rgb(target()); stop = (stop + 1) % TOUR.length; fade = 0;
    shape = sampleTotem(TOUR[stop]?.totem || SKIN_TOTEM[own] || "wolf", N, 2);
  };
  const scatter = (f) => { for (let i = 0; i < N; i++) { const a = rnd[i] * 6.283 + i, s = (220 + 360 * rnd[(i * 7) % N]) * f; vx[i] += Math.cos(a) * s; vy[i] += Math.sin(a) * s; } };
  const gathered = () => { const u = (t - cycleStart) % CYCLE; return u < 2.6 ? 0 : u < 4.4 ? ease((u - 2.6) / 1.8) : u < 11.2 ? 1 : 1 - ease((u - 11.2) / 1.8); };

  function step(dt) {
    t += dt;
    if (tour) {
      const k = Math.floor((t - cycleStart) / CYCLE), u = (t - cycleStart) % CYCLE;
      if (k > turn) { turn = k; next(); }
      if (fade < 1) { fade = Math.min(1, fade + dt / 1.6); const to = rgb(target()); dust.color(`rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * fade)).join(",")})`); }
      const show = u > 3.4 && u < 11.2;
      if (show !== named) { named = show; onName(show ? TOUR[stop]?.name || "" : ""); }
    }
    const g = gathered(), damp = Math.exp(-dt * 4.2), ca = Math.cos(t * 0.16), sa = Math.sin(t * 0.16), breathe = 0.86 + Math.sin(t * 1.1) * 0.035;
    for (let i = 0; i < N; i++) {
      const a = i * 3, k = i * 4, q = rnd[i], m = ease(Math.max(0, Math.min(1, g * 1.5 - q * 0.5))), w = 1 - m;
      const bx = ball[a] * ca + ball[a + 2] * sa, by = ball[a + 1], bz = ball[a + 2] * ca - ball[a] * sa;
      const wave = Math.sin(bx * 3.1 + t * 0.7) * Math.cos(by * 3.7 - t * 0.5) + 0.5 * Math.sin(bz * 5.3 + by * 2.3 + t * 0.9);
      const lift = breathe * (1 + wave * 0.11) * 3.4 / (3.4 - bz), near = (bz + 1) * 0.5, lit = Math.max(0, Math.min(1, wave * 0.5 + 0.45));
      const hx = W / 2 + bx * lift * R * w + (shape[a] * R + Math.cos(t * (0.8 + q) + i) * 1.6) * m;
      const hy = cy - by * lift * R * w - (shape[a + 1] * R + Math.sin(t * (0.7 + q) + i * 1.7) * 1.6) * m;
      dots[k + 2] = (0.8 + near * 0.9 + lit * 1.1) * w + (1.1 + q * 1.1) * m;
      dots[k + 3] = Math.min(1, (0.16 + 0.95 * near) * (0.42 + 0.7 * lit)) * w + (0.5 + 0.35 * hot[i] + 0.15 * q) * m;
      let ax = (hx - px[i]) * 22, ay = (hy - py[i]) * 22;
      const mx = px[i] - mouse.x, my = py[i] - mouse.y, mq = mx * mx + my * my;
      if (mq < 4900 && mq > 1) { const f = (1 - mq / 4900) * 2600 / Math.sqrt(mq); ax += mx * f; ay += my * f; }
      vx[i] = (vx[i] + ax * dt) * damp; vy[i] = (vy[i] + ay * dt) * damp;
      dots[k] = px[i] += vx[i] * dt; dots[k + 1] = py[i] += vy[i] * dt;
    }
  }
  const draw = () => dust.draw(dots, W, H, dpr, N, []);
  function still() {
    for (let i = 0; i < N; i++) dots.set([W / 2 + shape[i * 3] * R, cy - shape[i * 3 + 1] * R, 1.1 + rnd[i] * 1.1, 0.5 + 0.35 * hot[i] + 0.15 * rnd[i]], i * 4);
    draw();
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = W * dpr; canvas.height = H * dpr; const cut = box.closest(".ops-hero") ? (W > 820 ? 72 : 28) : 0; // the diagonal takes this much off the top
    cy = (H + cut) / 2; R = Math.min(W * 0.36, (H - cut) * 0.42);
    if (!placed) { placed = true; for (let i = 0; i < N; i++) { px[i] = Math.random() * W; py[i] = Math.random() * H; } }
    if (reduce) still(); else draw();
  }

  let raf = 0, running = false, visible = false, last = 0;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (frameGap && now - last < frameGap - 2) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    step(dt); draw();
  };
  const sync = () => {
    const go = visible && !document.hidden && !reduce;
    if (go && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!go) { running = false; cancelAnimationFrame(raf); }
  };
  const recolor = () => requestAnimationFrame(() => { if (!api.current) return; tint(); if (reduce) still(); });
  api.current = (s) => { own = s; stop = turn = 0; shape = sampleTotem(SKIN_TOTEM[s] || "wolf", N, 2); tint(); cycleStart = t - 1.8; if (reduce) still(); else scatter(0.5); };
  tint();
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }); io.observe(canvas);
  const move = (e) => { if (e.pointerType === "touch") return; const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };
  const leave = () => { mouse.x = mouse.y = -999; };
  const down = () => { if (!reduce) scatter(1); window.dispatchEvent(new Event("bm:scatter")); };
  document.addEventListener("visibilitychange", sync); window.addEventListener("bm:recolor", recolor);
  canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerleave", leave); canvas.addEventListener("pointerdown", down);
  return () => {
    visible = false; sync(); ro.disconnect(); io.disconnect(); api.current = null; dust.dispose();
    document.removeEventListener("visibilitychange", sync); window.removeEventListener("bm:recolor", recolor);
    canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerleave", leave); canvas.removeEventListener("pointerdown", down);
  };
}

export default function TotemSwarm({ tour = false }) {
  const canvas = useRef(null), box = useRef(null), api = useRef(null);
  const { skin } = useSkin();
  const shown = useRef(skin);
  const [name, setName] = useState("");
  useEffect(() => startSwarm(canvas.current, box.current, api, shown.current, tour, setName), [tour]);
  useEffect(() => {
    if (skin === shown.current) return;
    shown.current = skin;
    const id = requestAnimationFrame(() => api.current?.(skin));
    return () => cancelAnimationFrame(id);
  }, [skin]);
  return <div className="totem-swarm" ref={box} aria-hidden="true"><canvas ref={canvas} /><TotemMark totem={SKIN_TOTEM[skin]} size={260} />{tour && <span className="swarm-name" style={{ opacity: name ? 1 : 0 }}>{name}</span>}</div>;
}
