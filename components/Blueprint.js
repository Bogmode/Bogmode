"use client";
import { useEffect, useRef } from "react";
import { TOTEMS } from "./totems";

// Construction drawings in the accent colour. Background texture only: put one first inside a `.bp-host`, behind real content,
// never as a section of its own. Scrolling opens them up:
// --p runs 0 → 1 as the drawing comes in (parts fly out from the centre, lines draw), --s is its place on screen (-1 to 1) for depth, --r turns the gears.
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

// A gear train that really meshes: every pair shares a tooth size, and the ratios come from the tooth counts.
// Scrolling turns the first gear (--r, in degrees) and the last one carries the propeller.
const n1 = (v) => Math.round(v * 10) / 10, polar = (r, a) => `${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))}`;
const TRAIN = (() => {
  const M = 9, out = [];
  [[40, 0, 6], [18, -0.75, 0], [30, 0.35, 5], [14, -1.05, 0], [24, 0.15, 4]].forEach(([z, a, spokes]) => {
    const b = out.at(-1), r = (z * M) / 2, pitch = (2 * Math.PI) / z;
    if (!b) { out.push({ z, r, spokes, x: 300, y: 430, at: 0, ratio: 1 }); return; }
    const d = ((b.z + z) * M) / 2;
    out.push({ z, r, spokes, x: b.x + d * Math.cos(a), y: b.y + d * Math.sin(a), at: a + Math.PI - pitch / 2 + (((a - b.at) % ((2 * Math.PI) / b.z)) * b.z) / z, ratio: (-b.ratio * b.z) / z });
  });
  return out.map((g) => {
    const s = (2 * Math.PI) / g.z, tip = g.r + M * 0.95, root = g.r - M * 1.15, hub = Math.max(16, g.r * 0.2), rim = root - 13;
    const teeth = Array.from({ length: g.z }, (_, i) => [[root, -0.31], [g.r, -0.25], [tip, -0.12], [tip, 0.12], [g.r, 0.25], [root, 0.31]].map(([r, k]) => polar(r, (i + k) * s)).join("L")).join("L");
    const holes = Array.from({ length: g.spokes }, (_, k) => { const a = (k * 2 * Math.PI) / g.spokes, w = Math.PI / g.spokes - 0.17, h = hub + 9; return `M${polar(h, a - w * 0.55)}L${polar(rim, a - w)}A${n1(rim)} ${n1(rim)} 0 0 1 ${polar(rim, a + w)}L${polar(h, a + w * 0.55)}A${n1(h)} ${n1(h)} 0 0 0 ${polar(h, a - w * 0.55)}Z`; }).join("");
    return { ...g, x: n1(g.x), y: n1(g.y), hub: n1(hub), d: `M${teeth}Z${holes}M${n1(-hub * 0.28)} ${n1(-hub * 0.55)}V${n1(-hub * 0.95)}H${n1(hub * 0.28)}V${n1(-hub * 0.55)}` };
  });
})();

function Gears() {
  const a = TRAIN[0], b = TRAIN[2], last = TRAIN.length - 1;
  return (
    <>
      {TRAIN.map((g, i) => (
        <g key={g.z} transform={`translate(${g.x} ${g.y})`}>
          <g className="bp-thin"><circle r={g.r} strokeDasharray="10 4 2 4" />{i === last && <circle r="212" />}</g>
          <path className="bp-axis" d={`M${-g.r - 34} 0H${g.r + 34}M0 ${-g.r - 34}V${g.r + 34}`} />
          <g className="bp-gear bp-line" style={{ "--k": Math.round(g.ratio * 1e4) / 1e4, "--at": `${Math.round((g.at * 18000) / Math.PI) / 100}deg` }}>
            <path d={g.d} /><circle r={g.hub} /><circle r={n1(g.hub * 0.6)} />
            {!g.spokes && [0, 1, 2, 3, 4].map((k) => <circle key={k} cx={n1(g.r * 0.58 * Math.cos(k * 1.2566))} cy={n1(g.r * 0.58 * Math.sin(k * 1.2566))} r={n1(g.r * 0.12)} />)}
            {i === last && [0, 180].map((q) => <path key={q} transform={`rotate(${q})`} d="M14 -6C60 -26 150 -30 205 -10C212 -6 212 2 204 4C150 6 60 14 14 8ZM60 -16L66 8M95 -20L100 7M130 -21L134 6M165 -18L168 5" />)}
          </g>
          <g className="bp-dim"><path d={`M${polar(g.r * 0.72, 0.9)}L${polar(g.r + 44, 0.9)}h46`} /><text x={n1((g.r + 44) * Math.cos(0.9) + 4)} y={n1((g.r + 44) * Math.sin(0.9) - 6)}>z{g.z}</text></g>
        </g>
      ))}
      <Dim x1={a.x} y1={a.y + 250} x2={b.x} y2={a.y + 250} /><text className="bp-dim" x={n1((a.x + b.x) / 2 - 24)} y={a.y + 240}>{n1(b.x - a.x)}</text>
    </>
  );
}

// Working notes in Bogdan's handwriting, written on the drawing while you scroll past it, sometimes crossed out and tried again.
// Each set belongs to one spot on the site, because the notes sit where that page has empty room. [text, x, y, tilt, at, extra]
// `at` is how far down the screen the note is when it gets written (1 = bottom edge). extra: cut = when it's crossed out, line = underlined, to = a pointer line, wide / narrow = desktop or phone only.
// Letters and basic punctuation only: the font has no digits, dashes or Cyrillic.
const NOTES = {
  end: [["test it", -60, 164, -5, 0.66, { wide: true, cut: 0.4 }], ["test it", 330, 70, -5, 0.8, { narrow: true, cut: 0.42 }], ["not this time", 150, 420, -3, 0.8, {}], ["launch it", 372, 484, -5, 0.78, { line: true }]],
  name: [["too heavy", -190, 150, -4, 0.7, { wide: true, cut: 0.46 }], ["too heavy", 300, 64, -4, 0.8, { narrow: true, cut: 0.42 }], ["thinner arms", -170, 226, -4, 0.56, { wide: true, to: "M64 214C84 206 100 196 112 178M112 178L98 188M112 178L114 194" }], ["there.", 420, 452, -5, 0.78, {}]],
  gate: [["wind from here", 90, 40, -3, 0.72, { wide: true, to: "M100 62C160 74 230 72 292 58M292 58L278 52M292 58L282 70" }], ["easy now", 640, 150, -5, 0.6, { wide: true }]],
  flock: [["wide", 40, 158, -4, 0.62, { wide: true, cut: 0.44 }], ["wider", 150, 168, -4, 0.42, { wide: true, line: true }], ["leave her be", 560, 164, -3, 0.36, { wide: true }]],
  check: [["who checks this?", 60, 140, -4, 0.7, { wide: true }], ["the other one", 120, 206, -3, 0.5, { wide: true, to: "M372 190C394 182 414 182 434 192M434 192L421 182M434 192L418 197" }]],
  pace: [["too fast", 560, 508, -4, 0.8, { wide: true, cut: 0.62 }], ["slower", 490, 578, -4, 0.68, { wide: true }], ["better", 655, 582, -5, 0.58, { wide: true, line: true }]],
};

function Handwriting({ set }) {
  return NOTES[set].map(([text, x, y, tilt, at, { cut, line, to, wide, narrow }]) => {
    const w = text.length * 17;
    return (
      <g key={`${text}${x}`} className={`bn${wide ? " bn-wide" : narrow ? " bn-narrow" : ""}`} data-y={y} data-at={at} data-cut={cut}>
        {to && <path className="bn-stroke" pathLength="1" d={to} />}
        <g transform={`rotate(${tilt} ${x} ${y})`}>
          <text x={x} y={y}>{[...text].map((c, i) => <tspan key={i} style={{ "--i": i }}>{c}</tspan>)}</text>
          {line && <path className="bn-stroke" pathLength="1" d={`M${x - 4} ${y + 13}C${x + w * 0.3} ${y + 8} ${x + w * 0.7} ${y + 17} ${x + w} ${y + 9}`} />}
          {cut && <path className="bn-stroke bn-cut" pathLength="1" d={`M${x - 8} ${y - 8}C${x + w * 0.3} ${y - 18} ${x + w * 0.6} ${y - 6} ${x + w + 6} ${y - 17}`} />}
        </g>
      </g>
    );
  });
}

const DRAWINGS = { drone: [Drone, "40 0 1160 470"], field: [Field, "40 0 1160 440"], gears: [Gears, "90 20 1180 690"] };

export default function Blueprint({ kind, notes, className = "" }) {
  const box = useRef(null);
  const [Draw, view] = DRAWINGS[kind] || [() => <Totem name={kind} />, "20 0 600 460"];
  useEffect(() => {
    const el = box.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, live = false;
    const hand = [...el.querySelectorAll(".bn")].map((g) => ({ g, y: +g.dataset.y, at: +g.dataset.at, cut: +g.dataset.cut || 0 })), [, top, , tall] = view.split(" ").map(Number);
    if (hand.length) el.dataset.hand = "";
    const place = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = innerHeight, mid = r.top + r.height / 2;
      const p = r.top + scrollY < vh * 0.5 ? Math.min(1, 0.55 + scrollY / vh) : Math.max(0, Math.min(1, (vh * 1.02 - r.top) / Math.min(vh * 0.62, r.height * 0.9 + vh * 0.25)));
      el.style.setProperty("--p", (1 - (1 - p) ** 2).toFixed(3));
      const last = scrollY + vh > document.documentElement.scrollHeight - 8; // the end of the page finishes every note
      hand.forEach(({ g, y, at, cut }) => { const f = (r.top + ((y - top) / tall) * r.height) / vh; g.toggleAttribute("data-on", live && (last || f < at)); g.toggleAttribute("data-off", live && cut > 0 && (last || f < cut)); });
      el.style.setProperty("--r", ((vh - r.top) * 0.11).toFixed(2));
      el.style.setProperty("--s", Math.max(-1, Math.min(1, (mid - vh / 2) / (vh / 2))).toFixed(3));
    };
    const ask = () => { if (live && !raf) raf = requestAnimationFrame(place); };
    const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; el.dataset.live = live; ask(); }, { rootMargin: "10% 0px" });
    io.observe(el); place();
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, [view]);
  return (
    <div className={`bp bp-${DRAWINGS[kind] ? kind : "totem"} ${className}`} ref={box} aria-hidden="true">
      <svg viewBox={view} preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g className="bp-draw"><Draw /></g>{notes && <Handwriting set={notes} />}</svg>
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
