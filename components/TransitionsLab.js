"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import styles from "./TransitionsLab.module.css";

const s = styles;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && !document.hidden), { threshold: 0.2 });
    const vis = () => { if (document.hidden) setInView(false); };
    io.observe(el);
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [ref]);
  return inView;
}

/* 01 TOGGLE SQUASH */
function Squash({ label, initial = false }) {
  const [on, setOn] = useState(initial);
  const knob = useRef(null);
  const flip = () => {
    const next = !on;
    setOn(next);
    if (reduced()) return;
    const origin = next ? "left center" : "right center";
    knob.current.animate(
      [
        { transform: "scale(1, 1)", transformOrigin: origin },
        { transform: "scale(1.55, 0.78)", transformOrigin: origin, offset: 0.35 },
        { transform: "scale(0.94, 1.06)", transformOrigin: origin, offset: 0.7 },
        { transform: "scale(1, 1)", transformOrigin: origin },
      ],
      { duration: 420, easing: "ease-out" }
    );
  };
  return (
    <label className={s.toggleRow}>
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={on} className={s.tog} onClick={flip}>
        <i ref={knob} className={s.knob} />
      </button>
    </label>
  );
}

/* 02 HOLD TO CONFIRM */
function Hold() {
  const fill = useRef(null);
  const anim = useRef(null);
  const [done, setDone] = useState(false);
  const start = () => {
    if (done) return;
    let a = anim.current;
    if (!a) {
      a = fill.current.animate(
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
        { duration: reduced() ? 600 : 1400, fill: "forwards", easing: "cubic-bezier(.45,0,.55,1)" }
      );
      a.onfinish = () => {
        if (a.playbackRate > 0) {
          setDone(true);
          setTimeout(() => { a.cancel(); anim.current = null; setDone(false); }, 1800);
        } else { a.cancel(); anim.current = null; }
      };
      anim.current = a;
    } else { a.playbackRate = 1; a.play(); }
  };
  const stop = () => {
    const a = anim.current;
    if (a && a.playState === "running" && a.playbackRate > 0) a.playbackRate = -3;
  };
  return (
    <button
      type="button"
      className={`${s.hold} ${done ? s.holdDone : ""}`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); start(); }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
      onContextMenu={(e) => e.preventDefault()}
      aria-live="polite"
    >
      <span className={s.holdLabel}>{done ? "DELETED" : "HOLD TO DELETE"}</span>
      <span ref={fill} className={s.holdFill} aria-hidden="true">{done ? "DELETED" : "HOLD TO DELETE"}</span>
    </button>
  );
}

/* 03 MAGNETIC BUTTON */
function Magnetic() {
  const btn = useRef(null);
  const lbl = useRef(null);
  const st = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });
  const tick = () => {
    const p = st.current;
    p.x += (p.tx - p.x) * 0.18;
    p.y += (p.ty - p.y) * 0.18;
    btn.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
    lbl.current.style.transform = `translate(${p.x * 0.45}px, ${p.y * 0.45}px)`;
    if (Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.1) p.raf = requestAnimationFrame(tick);
    else p.raf = 0;
  };
  const kick = () => { if (!st.current.raf) st.current.raf = requestAnimationFrame(tick); };
  const move = (e) => {
    if (reduced()) return;
    const p = st.current;
    const r = btn.current.getBoundingClientRect();
    const cx = r.left + r.width / 2 - p.x, cy = r.top + r.height / 2 - p.y;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    const near = Math.hypot(dx, dy) < 150;
    p.tx = near ? dx * 0.4 : 0;
    p.ty = near ? dy * 0.4 : 0;
    kick();
  };
  const leave = () => { st.current.tx = 0; st.current.ty = 0; kick(); };
  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);
  return (
    <div className={s.magStage} onPointerMove={move} onPointerLeave={leave} onPointerUp={leave}>
      <button ref={btn} type="button" className={s.mag}>
        <span ref={lbl}>GET IN TOUCH</span>
      </button>
    </div>
  );
}

/* 04 TAP PILL GLIDE */
const TABS = ["Overview", "Activity", "Runs", "Settings"];
function Glide() {
  const [active, setActive] = useState(0);
  const prev = useRef(0);
  const wrap = useRef(null);
  const ind = useRef(null);
  const btns = useRef([]);
  const place = (animate) => {
    const b = btns.current[active], w = wrap.current, el = ind.current;
    if (!b || !w || !el) return;
    const left = b.offsetLeft, right = w.clientWidth - (b.offsetLeft + b.offsetWidth);
    const fwd = active > prev.current;
    const ease = "cubic-bezier(.3,.9,.3,1)";
    el.style.transition = !animate || reduced() ? "none"
      : fwd ? `left .5s ${ease} .06s, right .3s ${ease}` : `left .3s ${ease}, right .5s ${ease} .06s`;
    el.style.left = left + "px";
    el.style.right = right + "px";
    prev.current = active;
  };
  useLayoutEffect(() => { place(prev.current !== active); }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const r = () => place(false);
    window.addEventListener("resize", r);
    return () => window.removeEventListener("resize", r);
  });
  return (
    <div ref={wrap} className={s.tabs} role="tablist">
      <i ref={ind} className={s.tabInd} aria-hidden="true" />
      {TABS.map((t, i) => (
        <button key={t} ref={(el) => (btns.current[i] = el)} type="button" role="tab" aria-selected={active === i} onClick={() => setActive(i)}>
          {t}
        </button>
      ))}
    </div>
  );
}

/* 05 SKELETON HANDOFF */
function Slot({ i, className, children }) {
  return (
    <div className={`${s.slot} ${className || ""}`} style={{ "--i": i }}>
      <span className={s.sk} aria-hidden="true" />
      <div className={s.real}>{children}</div>
    </div>
  );
}

function Skeleton() {
  const box = useRef(null);
  const inView = useInView(box);
  const [loaded, setLoaded] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!inView || loaded) return;
    const t = setTimeout(() => setLoaded(true), 1500);
    return () => clearTimeout(t);
  }, [inView, loaded, run]);
  const reload = () => { setLoaded(false); setRun((n) => n + 1); };
  return (
    <div ref={box} className={s.skWrap}>
      <div className={`${s.skCard} ${loaded ? s.loaded : ""} ${inView ? s.live : ""}`} aria-busy={!loaded}>
        <div className={s.skHead}>
          <Slot i={0} className={s.avatar}><span>PS</span></Slot>
          <div className={s.skLines}>
            <Slot i={1} className={s.l1}>Pipeline sync</Slot>
            <Slot i={2} className={s.l2}>Last run 2 min ago</Slot>
          </div>
        </div>
        <Slot i={3} className={s.l3}>142 records checked. 3 flagged for review.</Slot>
        <div className={s.skStats}>
          <Slot i={4}><b>142</b> checked</Slot>
          <Slot i={5}><b>3</b> flagged</Slot>
          <Slot i={6}><b>0</b> failed</Slot>
        </div>
      </div>
      <button type="button" className={s.ghost} onClick={reload} disabled={!loaded}>RELOAD</button>
    </div>
  );
}

/* 06 BUTTON TO PROGRESS */
function ToProgress() {
  const [phase, setPhase] = useState("idle");
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (phase === "run") {
      let p = 0, t;
      const step = () => {
        p = Math.min(100, p + 6 + Math.random() * 18);
        setPct(p);
        if (p < 100) t = setTimeout(step, 180 + Math.random() * 220);
        else t = setTimeout(() => setPhase("done"), 350);
      };
      t = setTimeout(step, 450);
      return () => clearTimeout(t);
    }
    if (phase === "done") {
      const t = setTimeout(() => { setPhase("idle"); setPct(0); }, 1900);
      return () => clearTimeout(t);
    }
  }, [phase]);
  return (
    <div className={s.bpWrap}>
      <button type="button" className={`${s.bp} ${s[phase]}`} onClick={() => phase === "idle" && setPhase("run")} aria-live="polite">
        <span className={s.bpFill} style={{ transform: `scaleX(${pct / 100})` }} aria-hidden="true" />
        <span className={s.bpLabel}>{phase === "done" ? "UPLOADED ✓" : "UPLOAD FILE"}</span>
      </button>
      <span className={s.bpPct} style={{ opacity: phase === "run" ? 1 : 0 }}>{Math.round(pct)}%</span>
    </div>
  );
}

/* 07 ORIGIN-AWARE MENU */
const MW = 176, MH = 148;
function OriginMenu() {
  const stage = useRef(null);
  const [m, setM] = useState(null);
  const close = () => setM((v) => (v && !v.out ? { ...v, out: true } : v));
  useEffect(() => {
    if (!m) return;
    if (m.out) { const t = setTimeout(() => setM(null), reduced() ? 0 : 160); return () => clearTimeout(t); }
    const down = (e) => { if (!e.target.closest(`.${s.menu}`) && !e.target.closest(`.${s.trig}`)) close(); };
    const key = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [m]);
  const open = (e, id) => {
    const sr = stage.current.getBoundingClientRect(), tr = e.currentTarget.getBoundingClientRect();
    const cx = tr.left - sr.left + tr.width / 2, cy = tr.top - sr.top + tr.height / 2;
    let x = tr.left - sr.left, y = tr.bottom - sr.top + 6;
    if (x + MW > sr.width - 8) x = tr.right - sr.left - MW;
    if (y + MH > sr.height - 8) y = tr.top - sr.top - MH - 6;
    x = clamp(x, 8, sr.width - MW - 8);
    y = clamp(y, 8, sr.height - MH - 8);
    setM({ id, x, y, ox: cx - x, oy: cy - y, key: Date.now(), out: false });
  };
  return (
    <div ref={stage} className={s.menuStage}>
      {["tl", "c", "br"].map((p) => (
        <button key={p} type="button" className={`${s.trig} ${s["t_" + p]}`} aria-haspopup="menu" aria-expanded={m?.id === p && !m.out}
          onClick={(e) => (m?.id === p && !m.out ? close() : open(e, p))}>⋯</button>
      ))}
      {m && (
        <div key={m.key} role="menu" className={`${s.menu} ${m.out ? s.menuOut : ""}`}
          style={{ left: m.x, top: m.y, transformOrigin: `${m.ox}px ${m.oy}px` }}>
          {["Rename", "Duplicate", "Move to…", "Archive"].map((t) => (
            <button key={t} type="button" role="menuitem" onClick={close}>{t}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* 08 SEARCH EXPAND */
function SearchExpand() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef(null);
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }); }, [open]);
  return (
    <div className={`${s.search} ${open ? s.searchOpen : ""}`}>
      <button type="button" className={s.searchBtn} aria-label={open ? "Search" : "Open search"} onClick={() => (open ? input.current?.focus() : setOpen(true))}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" strokeLinecap="square" /></svg>
      </button>
      <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" tabIndex={open ? 0 : -1}
        onKeyDown={(e) => { if (e.key === "Escape") { setQ(""); setOpen(false); } }}
        onBlur={() => { if (!q) setOpen(false); }} aria-label="Search projects" />
      <button type="button" className={s.searchClear} tabIndex={open && q ? 0 : -1} aria-label="Clear"
        style={{ opacity: open && q ? 1 : 0 }} onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(""); input.current?.focus(); }}>×</button>
    </div>
  );
}

/* 09 VELOCITY TILT */
function Tilt() {
  const card = useRef(null);
  const p = useRef({ x: 0, y: 0, vx: 0, vy: 0, rot: 0, drag: false, sx: 0, sy: 0, lx: 0, lt: 0, raf: 0 });
  const tick = () => {
    const c = p.current;
    if (!c.drag) {
      c.vx += -c.x * 0.09; c.vy += -c.y * 0.09;
      c.vx *= 0.76; c.vy *= 0.76;
      c.x += c.vx; c.y += c.vy;
    } else c.vx *= 0.82;
    const target = clamp(c.vx * 1.4, -26, 26);
    c.rot += (target - c.rot) * 0.22;
    card.current.style.transform = `translate(${c.x}px, ${c.y}px) rotate(${c.rot}deg) scale(${c.drag ? 1.04 : 1})`;
    const settled = !c.drag && Math.abs(c.x) + Math.abs(c.y) + Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.rot) < 0.08;
    if (settled) { card.current.style.transform = ""; c.raf = 0; } else c.raf = requestAnimationFrame(tick);
  };
  const down = (e) => {
    const c = p.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    c.drag = true; c.sx = e.clientX - c.x; c.sy = e.clientY - c.y; c.lx = e.clientX; c.lt = performance.now();
    card.current.classList.add(s.dragging);
    if (!c.raf) c.raf = requestAnimationFrame(tick);
  };
  const move = (e) => {
    const c = p.current;
    if (!c.drag) return;
    const now = performance.now(), dt = Math.max(1, now - c.lt);
    const nx = e.clientX - c.sx, ny = e.clientY - c.sy;
    c.vx = reduced() ? 0 : ((e.clientX - c.lx) / dt) * 16;
    c.vy = 0;
    c.x = nx; c.y = ny; c.lx = e.clientX; c.lt = now;
  };
  const up = () => {
    const c = p.current;
    c.drag = false;
    card.current.classList.remove(s.dragging);
    if (reduced()) { c.x = c.y = c.vx = c.vy = c.rot = 0; }
    if (!c.raf) c.raf = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(p.current.raf), []);
  return (
    <div className={s.tiltStage}>
      <div ref={card} className={s.tiltCard} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <span className={s.tiltTag}>DRAG ME</span>
        <b>Run 0427</b>
        <span>3 exceptions</span>
      </div>
    </div>
  );
}

/* 10 LIQUID HEART */
const HEART = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";
const WAVE = "M0 2 Q3 0 6 2 T12 2 T18 2 T24 2 T30 2 T36 2 V26 H0 Z";
function LiquidHeart() {
  const box = useRef(null);
  const btn = useRef(null);
  const burst = useRef(null);
  const inView = useInView(box);
  const cid = "lh" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [liked, setLiked] = useState(false);
  const toggle = () => {
    const next = !liked;
    setLiked(next);
    if (!next || reduced()) return;
    btn.current.animate([{ transform: "scale(1)" }, { transform: "scale(.84)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 520, easing: "ease-out" });
    for (let i = 0; i < 10; i++) {
      const d = document.createElement("i");
      burst.current.appendChild(d);
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4, r = 52 + Math.random() * 26;
      d.animate(
        [{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(0)`, opacity: 0 }],
        { duration: 650 + Math.random() * 250, delay: 380, easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" }
      ).onfinish = () => d.remove();
    }
  };
  return (
    <div ref={box} className={`${s.heartWrap} ${liked && inView ? s.waving : ""}`}>
      <button ref={btn} type="button" className={`${s.heart} ${liked ? s.liked : ""}`} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"} onClick={toggle}>
        <svg viewBox="0 0 24 24" width="88" height="88" aria-hidden="true">
          <defs><clipPath id={cid}><path d={HEART} /></clipPath></defs>
          <g clipPath={`url(#${cid})`}>
            <g className={s.level} style={{ transform: `translateY(${liked ? 0.6 : 24}px)` }}>
              <path className={s.wave} d={WAVE} />
            </g>
          </g>
          <path d={HEART} className={s.outline} />
        </svg>
        <span ref={burst} className={s.burst} />
      </button>
      <span className={s.count}>{liked ? 129 : 128}</span>
    </div>
  );
}

const DEMOS = [
  ["Toggle squash", "The knob stretches toward where it is going, then settles. It has mass instead of teleporting.", <div key="t" className={s.col}><Squash label="Notifications" /><Squash label="Auto sync" initial /></div>],
  ["Hold to confirm", "Destructive actions need intent. Hold to fill it. Let go early and it drains back.", <Hold key="h" />],
  ["Magnetic button", "Inside a radius the button leans toward the pointer. The label moves less than the frame, so it reads as depth.", <Magnetic key="m" />],
  ["Tap pill glide", "The leading edge moves first and the trailing edge catches up. One indicator, never a jump.", <Glide key="g" />],
  ["Skeleton handoff", "Each placeholder hands off to its real content in place, staggered top to bottom. Nothing shifts.", <Skeleton key="s" />],
  ["Button to progress", "The button becomes the progress bar, then turns back into the result. Same object the whole way.", <ToProgress key="p" />],
  ["Origin-aware menu", "The menu grows out of whatever opened it. Try each trigger.", <OriginMenu key="o" />],
  ["Search expand", "The icon opens into the field it stands for. Escape closes it.", <SearchExpand key="se" />],
  ["Velocity tilt", "Drag the card. It tilts by how fast you move it, not where it is, then springs home.", <Tilt key="v" />],
  ["Liquid heart", "The like fills up instead of flipping a color. Tap again to drain it.", <LiquidHeart key="l" />],
];

export default function TransitionsLab() {
  return (
    <div className={s.grid}>
      {DEMOS.map(([title, desc, demo], i) => (
        <article key={title} className={s.card}>
          <header className={s.head}>
            <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
            <h2>{title}</h2>
          </header>
          <p>{desc}</p>
          <div className={s.stage}>{demo}</div>
        </article>
      ))}
    </div>
  );
}
