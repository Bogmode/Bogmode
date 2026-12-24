"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSkin } from "./SkinProvider";
import { SKIN_TOTEM, sampleTotem } from "./totems";
import { createDust } from "./dust";

// Homepage hero: a simulated operations run. Work arrives from four inboxes, a swarm shaped
// like the active totem handles it (it breathes as a sphere, gathers into the animal, then lets go), and anything that needs judgment stops and waits for the visitor.
// Sample data only. Pauses off-screen and in background tabs; reduced motion gets one still frame.

const INBOXES = ["ORDERS", "QUOTES", "INVOICES", "SUPPORT"];
const OUTS = ["REPLY DRAFTED", "RECORD UPDATED", "FILED"];

const DECISIONS = [
  { from: 1, text: "A customer wants 30% off this quote. Your limit is 15%.", yes: "Hold at 15%", no: "Approve 30%", yesNote: "Held at 15%. Reply drafted.", noNote: "Approved at 30%. Quote updated." },
  { from: 2, text: "This invoice is $410 higher than the purchase order.", yes: "Query supplier", no: "Pay it", yesNote: "Supplier queried. Invoice on hold.", noNote: "Marked to pay. Difference noted." },
  { from: 0, text: "New order, but there is no account at this address.", yes: "Ask for details", no: "Open account", yesNote: "Details requested. Order on hold.", noNote: "Account opened. Order booked." },
  { from: 3, text: "A support email mentions an injury on site.", yes: "I'll call them", no: "Draft a reply", yesNote: "Yours now. Thread moved to you.", noNote: "Draft ready. Nothing goes out until you read it." },
];

function startStage(canvas, dustCanvas, box, api, on, skin) {
  const g = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 820px)").matches;
  const N = small ? 3200 : 9000;
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  const frameGap = small ? 1000 / 60 : 0; // no point drawing 120 fps on a phone
  let live = N; // points in play; drops if the device can't hold the frame rate

  let W = 0, H = 0, geo = null, accent = "#FF5A1F";
  let shape = sampleTotem(SKIN_TOTEM[skin] || "wolf", N, 2);
  const px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), rnd = new Float32Array(N);
  const hotDot = new Float32Array(N), ball = new Float32Array(N * 3), dots = new Float32Array(N * 4);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    rnd[i] = Math.random(); hotDot[i] = Math.random() < 0.4 ? 1 : 0;
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), shell = 0.82 + 0.18 * Math.random();
    ball[i * 3] = Math.cos(golden * i) * r * shell; ball[i * 3 + 1] = y * shell; ball[i * 3 + 2] = Math.sin(golden * i) * r * shell;
  }
  // Shuffled, so thinning the swarm thins it evenly instead of cutting the bottom off the sphere.
  for (let i = N - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    for (let k = 0; k < 3; k++) { const v = ball[i * 3 + k]; ball[i * 3 + k] = ball[j * 3 + k]; ball[j * 3 + k] = v; }
  }
  const dust = createDust(dustCanvas, hotDot);

  // swarm → gather into the totem → hold → let go
  const CYCLE = 13, ease = (x) => x * x * (3 - 2 * x);
  let cycleStart = 0;
  const gathered = () => {
    if (reduce) return 1;
    const u = (t - cycleStart) % CYCLE;
    return u < 2.6 ? 0 : u < 4.4 ? ease((u - 2.6) / 1.8) : u < 11.2 ? 1 : 1 - ease((u - 11.2) / 1.8);
  };

  const readAccent = () => { accent = getComputedStyle(box).getPropertyValue("--accent").trim() || accent; dust?.color(accent); };
  let monoFont = "monospace"; // read on resize: asking for computed style every frame is slow

  function layout() {
    const tall = W <= 1100; // same breakpoint as ops.css
    if (tall) {
      const c = { x: W / 2, y: H * 0.5 }, R = Math.min(W * 0.32, H * 0.25);
      const xs = (n, i) => W * ((i + 0.5) / n);
      const inY = 34, outY = H - 30;
      geo = {
        tall, c, R,
        ins: INBOXES.map((_, i) => [[xs(4, i), inY], [xs(4, i), inY + 34], [c.x + (i - 1.5) * R * 0.3, c.y - R * 1.02], [c.x + (i - 1.5) * R * 0.2, c.y - R * 0.2]]),
        outs: OUTS.map((_, i) => [[c.x + (i - 1) * R * 0.3, c.y + R * 0.2], [c.x + (i - 1) * R * 0.35, c.y + R * 1.05], [xs(3, i), outY - 34], [xs(3, i), outY - 14]]),
        gate: [[c.x + R * 0.3, c.y], [c.x + R * 1.1, c.y], [W - 22, c.y]],
      };
    } else {
      const right = W - Math.min(400, W * 0.31);
      const left = Math.max(28, (W - 1264) / 2);
      const R = Math.min(H * 0.4, 230), c = { x: left + (right - left) * 0.47, y: H * 0.53 };
      const inY = (i) => H * (0.25 + i * 0.187), outY = (i) => H * (0.62 + i * 0.13);
      const x0 = left + 86, x1 = c.x - R * 1.28, o0 = c.x + R * 1.2, o1 = right - 158;
      geo = {
        tall, c, R, left,
        ins: INBOXES.map((_, i) => [[x0, inY(i)], [x1, inY(i)], [c.x - R * 0.9, c.y + (i - 1.5) * R * 0.26], [c.x - R * 0.1, c.y + (i - 1.5) * R * 0.2]]),
        outs: OUTS.map((_, i) => [[c.x + R * 0.1, c.y + i * R * 0.16], [c.x + R * 0.86, c.y + R * (0.1 + i * 0.2)], [o0 + 20, outY(i)], [Math.max(o1, o0 + 50), outY(i)]]),
        gate: [[c.x + R * 0.1, c.y - R * 0.1], [c.x + R * 0.9, c.y - R * 0.2], [o0 + 20, H * 0.36], [right + 2, H * 0.36]],
      };
    }
    for (const k of ["ins", "outs"]) geo[k] = geo[k].map(measure);
    geo.gate = measure(geo.gate);
    geo.back = measure([...geo.gate.pts].reverse());
  }
  function measure(pts) {
    let len = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
    return { pts, seg, len };
  }
  function at(path, d) {
    let r = Math.max(0, Math.min(d, path.len));
    for (let i = 0; i < path.seg.length; i++) {
      if (r <= path.seg[i] || i === path.seg.length - 1) {
        const t = path.seg[i] ? r / path.seg[i] : 0, a = path.pts[i], b = path.pts[i + 1];
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
      r -= path.seg[i];
    }
    return path.pts[0];
  }

  const items = [];
  let t = 0, nextSpawn = 0.2, nextAsk = 3.2, askIdx = 0, asking = false, seq = 0;
  function spawn(ask) {
    const lane = ask ? DECISIONS[askIdx % DECISIONS.length].from : (seq * 3 + (Math.random() * 2 | 0)) % 4;
    seq++;
    items.push({ lane, out: seq % 3, st: "in", d: 0, wait: 0.7 + Math.random() * 0.8, ask: ask ? askIdx % DECISIONS.length : -1, x: 0, y: 0 });
    if (ask) { askIdx++; asking = true; }
  }
  api.current = {
    decide() {
      const it = items.find((i) => i.st === "held");
      if (it) { it.st = "back"; it.d = 0; it.ask = -1; }
      asking = false; nextAsk = t + 7;
    },
    skin(s) { shape = sampleTotem(SKIN_TOTEM[s] || "wolf", N, 2); readAccent(); drawBoard(); cycleStart = t - 1.8; scatter(0.5); if (reduce) settle(); },
    recolor() { readAccent(); drawBoard(); if (reduce) draw(); },
  };

  const mouse = { x: -999, y: -999 };
  function scatter(f = 1) {
    for (let i = 0; i < N; i++) { const a = rnd[i] * 6.283 + i; const s = (260 + 420 * rnd[(i * 7) % N]) * f; vx[i] += Math.cos(a) * s; vy[i] += Math.sin(a) * s; }
  }

  function step(dt) {
    t += dt;
    if (t > nextSpawn && items.length < 16) { spawn(false); nextSpawn = t + 0.55 + Math.random() * 0.5; }
    if (!asking && t > nextAsk) spawn(true);
    const speed = geo.tall ? 170 : 250;
    const hot = [];
    for (let k = items.length - 1; k >= 0; k--) {
      const it = items[k];
      if (it.st === "in") {
        const p = geo.ins[it.lane]; it.d += speed * dt; [it.x, it.y] = at(p, it.d);
        if (it.d >= p.len) { it.st = "work"; }
      } else if (it.st === "work") {
        it.wait -= dt; it.x += Math.cos(t * 5 + it.lane) * 26 * dt; it.y += Math.sin(t * 4 + it.out) * 26 * dt; hot.push(it);
        if (it.wait <= 0) { it.st = it.ask >= 0 ? "flag" : "out"; it.d = 0; }
      } else if (it.st === "out") {
        const p = geo.outs[it.out]; it.d += speed * dt; [it.x, it.y] = at(p, it.d);
        if (it.d >= p.len) { items.splice(k, 1); on.handled(); }
      } else if (it.st === "flag") {
        it.d += speed * dt; [it.x, it.y] = at(geo.gate, it.d);
        if (it.d >= geo.gate.len) { it.st = "held"; on.ask(it.ask); }
      } else if (it.st === "back") {
        it.d += speed * 1.3 * dt; [it.x, it.y] = at(geo.back, it.d);
        if (it.d >= geo.back.len) { it.st = "work"; it.wait = 0.5; }
      } else { [it.x, it.y] = at(geo.gate, geo.gate.len); }
    }
    const { c, R } = geo, damp = Math.exp(-dt * 4.2), g01 = gathered(), reach = geo.tall ? 1000 : 3600; // how far (px²) a work item pulls the swarm
    const ca = Math.cos(t * 0.16), sa = Math.sin(t * 0.16), breathe = 0.86 + Math.sin(t * 1.1) * 0.035;
    for (let i = 0; i < live; i++) {
      const k3 = i * 3, k4 = i * 4, q0 = rnd[i];
      const u = Math.max(0, Math.min(1, g01 * 1.5 - q0 * 0.5)), m = u * u * (3 - 2 * u);
      let hx = 0, hy = 0, size = 0, alpha = 0;
      if (m < 1) {
        // sphere: turn it, then push the surface in and out with slow waves
        const bx = ball[k3] * ca + ball[k3 + 2] * sa, by = ball[k3 + 1], bz = ball[k3 + 2] * ca - ball[k3] * sa;
        const wave = Math.sin(bx * 3.1 + t * 0.7) * Math.cos(by * 3.7 - t * 0.5) + 0.5 * Math.sin(bz * 5.3 + by * 2.3 + t * 0.9);
        const lift = breathe * (1 + wave * 0.11) * 3.4 / (3.4 - bz), near = (bz + 1) * 0.5, lit = Math.max(0, Math.min(1, wave * 0.5 + 0.45)), w = 1 - m;
        hx = (c.x + bx * lift * R) * w; hy = (c.y - by * lift * R) * w;
        size = (0.8 + near * 0.9 + lit * 1.1) * w; alpha = Math.min(1, (0.16 + 0.95 * near) * (0.42 + 0.7 * lit)) * w;
      }
      if (m > 0) {
        hx += (c.x + shape[k3] * R + Math.cos(t * (0.8 + q0) + i) * 1.8) * m;
        hy += (c.y - shape[k3 + 1] * R + Math.sin(t * (0.7 + q0) + i * 1.7) * 1.8) * m;
        size += (1.1 + q0 * 1.1) * m; alpha += (0.5 + 0.35 * hotDot[i] + 0.15 * q0) * m;
      }
      dots[k4 + 2] = size; dots[k4 + 3] = alpha;
      let ax = (hx - px[i]) * 22, ay = (hy - py[i]) * 22;
      for (const it of hot) {
        const dx = it.x - px[i], dy = it.y - py[i], q = dx * dx + dy * dy;
        if (q < reach) { const f = 1 - q / reach; ax += (-dy * 40 + dx * 26) * f; ay += (dx * 40 + dy * 26) * f; }
      }
      const mx = px[i] - mouse.x, my = py[i] - mouse.y, mq = mx * mx + my * my;
      if (mq < 4900 && mq > 1) { const f = (1 - mq / 4900) * 2600 / Math.sqrt(mq); ax += mx * f; ay += my * f; }
      vx[i] = (vx[i] + ax * dt) * damp; vy[i] = (vy[i] + ay * dt) * damp;
      px[i] += vx[i] * dt; py[i] += vy[i] * dt;
    }
  }

  function line(path) { g.beginPath(); path.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  // Lines and labels. With WebGL these are drawn once and left alone; everything that moves is on the other canvas.
  function drawBoard() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineWidth = 1; g.strokeStyle = "rgba(255,255,255,.13)";
    geo.ins.forEach(line); geo.outs.forEach(line);
    g.strokeStyle = accent; g.globalAlpha = 0.55; g.setLineDash([5, 6]); line(geo.gate); g.setLineDash([]); g.globalAlpha = 1;
    g.font = `500 ${geo.tall ? 10 : 11}px ${monoFont}`; g.textBaseline = "middle"; g.fillStyle = "#aeb3ba";
    INBOXES.forEach((n, i) => {
      const [x, y] = geo.ins[i].pts[0];
      if (geo.tall) { g.textAlign = "center"; g.fillText(n, x, y - 14); } else { g.textAlign = "left"; g.fillText(n, geo.left, y); }
    });
    OUTS.forEach((n, i) => {
      const p = geo.outs[i].pts, [x, y] = p[p.length - 1];
      if (geo.tall) { g.textAlign = "center"; g.fillText(n.split(" ")[0], x, y + 16); } else { g.textAlign = "left"; g.fillText(n, x + 12, y); }
    });
  }
  function draw() {
    for (const it of items) {
      it.open = !(it.st === "out" || it.st === "back" || (it.ask >= 0 && it.st !== "in"));
      it.size = (it.st === "held" ? 13 : 9) + (it.open ? 1.5 : 0);
    }
    if (dust) {
      for (let i = 0; i < live; i++) { dots[i * 4] = px[i]; dots[i * 4 + 1] = py[i]; }
      dust.draw(dots, W, H, dpr, live, items);
      return;
    }
    // no WebGL: a lighter 2D version, every third point
    drawBoard();
    for (let i = 0; i < live; i += 3) { g.fillStyle = hotDot[i] ? accent : "#e9ebee"; const s = 1 + rnd[i] * 0.7; g.fillRect(px[i], py[i], s, s); }
    for (const it of items) {
      const s = it.size;
      g.fillStyle = it.open ? "#fff" : accent; g.fillRect(it.x - s / 2, it.y - s / 2, s, s);
      if (it.open) { g.fillStyle = "#111214"; g.fillRect(it.x - s / 2 + 1.5, it.y - s / 2 + 1.5, s - 3, s - 3); }
    }
  }
  function settle() {
    for (let i = 0; i < N; i++) { px[i] = geo.c.x + shape[i * 3] * geo.R; py[i] = geo.c.y - shape[i * 3 + 1] * geo.R; dots[i * 4 + 2] = 1.1 + rnd[i] * 1.1; dots[i * 4 + 3] = 0.5 + 0.35 * hotDot[i] + 0.15 * rnd[i]; }
    draw();
  }

  let first = true;
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    monoFont = getComputedStyle(box).getPropertyValue("--mono") || "monospace";
    canvas.width = W * dpr; canvas.height = H * dpr; layout();
    dustCanvas.width = canvas.width; dustCanvas.height = canvas.height;
    Object.assign(dustCanvas.style, { top: `${canvas.offsetTop}px`, left: `${canvas.offsetLeft}px`, width: `${W}px`, height: `${H}px` });
    if (first) {
      first = false;
      for (let i = 0; i < N; i++) { px[i] = reduce ? 0 : Math.random() * W; py[i] = reduce ? 0 : Math.random() * H; }
      if (reduce) {
        geo.ins.forEach((p, i) => { const [x, y] = at(p, p.len * (0.2 + i * 0.12)); items.push({ lane: i, out: 0, st: "in", ask: -1, d: 0, x, y }); });
        const [x, y] = at(geo.gate, geo.gate.len); items.push({ st: "held", ask: 0, d: 0, x, y }); on.ask(0);
      }
    }
    drawBoard();
    if (reduce) settle(); else draw();
  }

  // Every 45 frames: if they came in slower than ~50 fps, or our own work ate over 7 ms each, drop a quarter of the points.
  let seen = 0, gapSum = 0, workSum = 0, warm = 0;
  function pace(gap, work) {
    if (gap > 120 || ++warm < 60) return; // page still loading, or a one-off hitch
    seen++; gapSum += gap; workSum += work;
    if (seen < 45) return;
    if ((gapSum / seen > 20 || workSum / seen > 7) && live > N * 0.4) live = Math.max(N * 0.4, live * 0.75) | 0;
    seen = gapSum = workSum = 0;
  }

  let raf = 0, running = false, last = 0;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (frameGap && now - last < frameGap - 2) return;
    const gap = now - last, dt = Math.min(gap / 1000, 0.05), began = performance.now(); last = now;
    step(dt); draw(); pace(gap, performance.now() - began);
  };
  const play = () => { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); };
  const pause = () => { running = false; cancelAnimationFrame(raf); };
  let visible = false;
  const sync = () => (visible && !document.hidden ? play() : pause());
  readAccent();
  document.fonts?.ready.then(() => { if (api.current && geo) drawBoard(); }); // labels were drawn before the mono font arrived
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }); io.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  const move = (e) => { if (e.pointerType === "touch") return; const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };
  const leave = () => { mouse.x = mouse.y = -999; };
  const down = () => { if (!reduce) scatter(1); window.dispatchEvent(new Event("bm:scatter")); };
  const recolor = () => requestAnimationFrame(() => api.current?.recolor());
  canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerleave", leave); canvas.addEventListener("pointerdown", down);
  window.addEventListener("bm:recolor", recolor);
  return () => {
    pause(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerleave", leave); canvas.removeEventListener("pointerdown", down);
    window.removeEventListener("bm:recolor", recolor); dust?.dispose(); api.current = null;
  };
}

export default function OpsStage() {
  const canvas = useRef(null), dust = useRef(null), box = useRef(null), api = useRef(null);
  const { skin } = useSkin();
  const firstSkin = useRef(skin);
  const [handled, setHandled] = useState(0);
  const [ask, setAsk] = useState(null);
  const [note, setNote] = useState("");

  useEffect(() => startStage(canvas.current, dust.current, box.current, api, {
    handled: () => setHandled((n) => n + 1),
    ask: (i) => { setNote(""); setAsk(i); },
  }, firstSkin.current), []);

  useEffect(() => {
    if (skin === firstSkin.current) return;
    firstSkin.current = skin;
    const id = requestAnimationFrame(() => api.current?.skin(skin));
    return () => cancelAnimationFrame(id);
  }, [skin]);

  const decide = useCallback((text) => { setAsk(null); setNote(text); api.current?.decide(); }, []);
  const d = ask === null ? null : DECISIONS[ask];

  return (
    <div className="ops-stage" ref={box}>
      <canvas ref={canvas} role="img" aria-label="Simulated run: work arrives from orders, quotes, invoices and support inboxes, an agent swarm handles it, and exceptions stop for a person." />
      <canvas ref={dust} className="ops-dust" aria-hidden="true" />
      <div className="ops-desk">
        <div className="ops-card" data-waiting={d ? "true" : "false"}>
          <p className="ops-card-head">{d ? <>NEEDS YOU <span>{INBOXES[d.from]}</span></> : "NOTHING WAITING ON YOU"}</p>
          <div className="ops-card-body" aria-live="off">
            {d ? <p>{d.text}</p> : <p className="ops-idle">{note || "The agent is working through the inbox. It stops here when something needs a decision."}</p>}
          </div>
          {d && (
            <div className="ops-card-actions">
              <button type="button" onClick={() => decide(d.yesNote)}>{d.yes}</button>
              <button type="button" onClick={() => decide(d.noNote)}>{d.no}</button>
            </div>
          )}
        </div>
        <p className="ops-meta">Simulated run, sample data. <b>{handled}</b> handled so far.</p>
        <p className="sr-only" role="status">{note}</p>
      </div>
    </div>
  );
}
