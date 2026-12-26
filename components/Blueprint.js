"use client";
import { useEffect, useRef } from "react";
import { TOTEMS } from "./totems";

// Construction drawings in the accent colour. Background texture only: put one first inside a `.bp-host`, behind real content,
// never as a section of its own. Scrolling opens them up:
// --p runs 0 → 1 as the drawing comes in (parts fly out from the centre, lines draw), --s is its place on screen (-1 to 1) for depth.
// Totems are measured from the same silhouettes the swarm gathers into. Reduced motion and no-JS get the finished drawing.

const Dim = ({ x1, y1, x2, y2 }) => {
  const v = x1 === x2, k = 5;
  return <g className="bp-dim"><path d={`M${x1} ${y1}L${x2} ${y2}`} />{[[x1, y1], [x2, y2]].map(([x, y]) => <path key={`${x}-${y}`} d={v ? `M${x - 9} ${y}h18M${x - k} ${y + k}L${x + k} ${y - k}` : `M${x} ${y - 9}v18M${x - k} ${y + k}L${x + k} ${y - k}`} />)}</g>;
};

function Totem({ name }) {
  const s = 3.6, pts = TOTEMS[name].map(([x, y]) => [120 + x * s, 40 + y * s]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
  const cx = (l + r) / 2, cy = t + (b - t) * 0.56, n = (v) => Math.round(v * 10) / 10;
  return (
    <>
      <g className="bp-thin bp-open" style={{ "--ox": `${n(cx)}px`, "--oy": `${n(cy)}px` }}>{pts.filter((_, i) => i % 2 === 0).map(([x, y]) => <path key={`${x}${y}`} d={`M${n(cx)} ${n(cy)}L${n(x)} ${n(y)}`} />)}<circle cx={n(cx)} cy={n(cy)} r="96" /><circle cx={n(cx)} cy={n(cy)} r="38" /></g>
      <path className="bp-axis" d={`M${n(cx)} ${t - 30}V${b + 34}M${l - 60} ${n(cy)}H${r + 60}M${l - 60} ${b}H${r + 60}`} />
      <path className="bp-line" pathLength="1" d={`M${pts.map((p) => p.map(n).join(" ")).join("L")}Z`} />
      <g className="bp-line">{pts.map(([x, y]) => <rect className="bp-part" style={{ "--dx": `${n((x - cx) * 0.34)}px`, "--dy": `${n((y - cy) * 0.34)}px` }} key={`${x}-${y}`} x={n(x - 2.5)} y={n(y - 2.5)} width="5" height="5" />)}</g>
      <Dim x1={n(l)} y1={b + 26} x2={n(r)} y2={b + 26} /><Dim x1={r + 44} y1={t} x2={r + 44} y2={b} />
    </>
  );
}

function Drone() {
  const m = [[170, 120], [430, 120], [170, 330], [430, 330]];
  return (
    <>
      <path className="bp-axis" d="M300 20V430M60 225H1180M170 40V410M430 40V410" />
      <g className="bp-thin">{m.map(([x, y]) => <g key={`${x}${y}`} className="bp-from" style={{ "--dx": `${300 - x}px`, "--dy": `${225 - y}px` }}><circle cx={x} cy={y} r="92" /><path d={`M${x - 104} ${y}h208M${x} ${y - 104}v208`} /></g>)}</g>
      <path className="bp-line" pathLength="1" d="M262 160H338L356 190V262L338 292H262L244 262V190ZM250 176L182 128M350 176L418 128M250 276L182 322M350 276L418 322M280 292V312H320V292M272 186H328V244H272Z" />
      {m.map(([x, y], i) => <g key={i} className="bp-from" style={{ "--dx": `${300 - x}px`, "--dy": `${225 - y}px` }}><circle className="bp-line" cx={x} cy={y} r="13" /><g className="bp-spin" style={{ transformOrigin: `${x}px ${y}px`, animationDirection: i % 3 ? "reverse" : "normal" }}><path className="bp-line" d={`M${x - 80} ${y - 5}L${x} ${y}L${x + 80} ${y + 5}M${x - 80} ${y + 4}L${x} ${y}L${x + 80} ${y - 4}`} /></g></g>)}
      <Dim x1={170} y1={440} x2={430} y2={440} />
      <g className="bp-elev bp-open" style={{ "--ox": "920px", "--oy": "240px" }}>
        <path className="bp-line" pathLength="1" d="M860 214H980L996 230L980 250H860L844 230ZM844 226H752M996 226H1088M742 226V204H762V226M1078 226V204H1098V226M880 250L858 292H834M960 250L982 292H1006M904 250V272H936V250M912 272V282H928V272" />
        <path className="bp-line" d="M672 200H832M1008 200H1168" /><path className="bp-axis" d="M920 150V330M640 292H1190" />
        <Dim x1={752} y1={330} x2={1088} y2={330} />
        <path className="bp-thin" d="M920 282L820 410M920 282L1020 410M820 410H1020" />
      </g>
    </>
  );
}

function Field() {
  const flock = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 15 * Math.sqrt(i + 0.5); return [Math.round(520 + Math.cos(a) * r * 1.5), Math.round(215 + Math.sin(a) * r)]; });
  const crew = [[330, 90], [300, 330], [430, 390]];
  return (
    <>
      <g className="bp-thin"><path d="M60 40L1120 20L1180 400L110 420ZM120 80L1090 62M130 150L1100 135M135 290L1130 280M140 360L1150 345" /><circle cx="520" cy="215" r="150" /></g>
      <path className="bp-axis" d="M520 215H1010" />
      <g className="bp-line">{flock.map(([x, y]) => <circle key={`${x}${y}`} className="bp-from" style={{ "--dx": `${Math.round((x - 520) * 2.6)}px`, "--dy": `${Math.round((y - 215) * 1.9)}px` }} cx={x} cy={y} r="7" />)}</g>
      {crew.map(([x, y]) => <g key={x} className="bp-from" style={{ "--dx": `${x - 640}px`, "--dy": `${(y - 215) * 1.2}px` }}><path className="bp-line" d={`M${x - 12} ${y - 12}L${x + 12} ${y + 12}M${x + 12} ${y - 12}L${x - 12} ${y + 12}`} />{[[-12, -12], [12, -12], [-12, 12], [12, 12]].map(([a, b]) => <circle key={`${a}${b}`} className="bp-line" cx={x + a} cy={y + b} r="8" />)}</g>)}
      <path className="bp-route" d="M352 96C440 40 600 40 690 110M322 330C360 300 372 250 366 200M456 386C560 400 660 370 710 310" />
      <path className="bp-line" pathLength="1" d="M1010 130V178M1010 252V300M1010 130H1130V300H1010M1010 178L976 160M1010 252L976 270M690 110L672 104M690 110L686 92M366 200L358 217M366 200L375 216M710 310L692 316M710 310L708 328" />
    </>
  );
}

const DRAWINGS = { drone: [Drone, "40 0 1160 470"], field: [Field, "40 0 1160 440"] };

export default function Blueprint({ kind, className = "" }) {
  const box = useRef(null);
  const [Draw, view] = DRAWINGS[kind] || [() => <Totem name={kind} />, "20 0 600 460"];
  useEffect(() => {
    const el = box.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, live = false;
    const place = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = innerHeight, mid = r.top + r.height / 2;
      const p = r.top + scrollY < vh * 0.5 ? Math.min(1, 0.55 + scrollY / vh) : Math.max(0, Math.min(1, (vh * 1.02 - r.top) / Math.min(vh * 0.62, r.height * 0.9 + vh * 0.25)));
      el.style.setProperty("--p", (1 - (1 - p) ** 2).toFixed(3));
      el.style.setProperty("--s", Math.max(-1, Math.min(1, (mid - vh / 2) / (vh / 2))).toFixed(3));
    };
    const ask = () => { if (live && !raf) raf = requestAnimationFrame(place); };
    const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; el.dataset.live = live; ask(); }, { rootMargin: "10% 0px" });
    io.observe(el); place();
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);
  return (
    <div className={`bp bp-${DRAWINGS[kind] ? kind : "totem"} ${className}`} ref={box} aria-hidden="true">
      <svg viewBox={view} preserveAspectRatio="xMidYMid meet" aria-hidden="true"><Draw /></svg>
    </div>
  );
}

const ARROWS = { down: "M22 3C10 14 9 30 20 46M20 46L9 38M20 46L24 33", left: "M56 8C38 2 20 8 5 24M5 24L8 10M5 24L19 21", right: "M4 8C22 2 40 8 55 24M55 24L52 10M55 24L41 21", up: "M20 47C8 34 9 18 22 4M22 4L10 11M22 4L25 18" };

// A line in Bogdan's own handwriting (letters and basic punctuation only: the font has no digits, dashes or Cyrillic).
// Use it to point at something real, sparingly.
export function Note({ children, arrow, tilt = -3, className = "" }) {
  return (
    <span className={`note${arrow ? ` to-${arrow}` : ""} ${className}`} style={{ "--tilt": `${tilt}deg` }}>
      {children}{arrow && <svg viewBox="0 0 60 50" aria-hidden="true"><path d={ARROWS[arrow]} /></svg>}
    </span>
  );
}
