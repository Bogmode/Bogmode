"use client";
import { useEffect, useRef } from "react";
import { ANIMALS } from "./shards";
import { SKIN_TOTEM } from "./totems";
import { useSkin } from "./SkinProvider";

// The flat version of the symbol, for small sizes: a triangle with a dot on each corner that turns as the page scrolls, unless `still`.
// Inside is an eye, or the current totem with `animal`. The inside stays level while the triangle turns. The metal version is Symbol.js, used once, on the About page.
const path = (p) => `M${p.map((q) => q.join(" ")).join("L")}Z`;
const CORNERS = [[0, -164], [142, 82], [-142, 82]];

export function Shards({ name }) {
  const { shards, eye } = ANIMALS[name] || ANIMALS.dragon;
  return <g className="tri-animal">{shards.map((p, i) => <path key={i} d={path(p)} />)}<circle className="tri-eye" cx={eye[0]} cy={eye[1]} r="5" /></g>;
}

export default function TriMark({ size = 26, animal = false, still = false, className = "" }) {
  const g = useRef(null), { skin } = useSkin();
  useEffect(() => {
    if (still || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, live = true;
    const turn = () => { raf = 0; g.current?.setAttribute("transform", `rotate(${(scrollY * 0.14).toFixed(1)})`); };
    const ask = () => { if (live && !raf) raf = requestAnimationFrame(turn); };
    const io = new IntersectionObserver(([e]) => { live = e.isIntersecting; ask(); }); io.observe(g.current.ownerSVGElement);
    addEventListener("scroll", ask, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", ask); };
  }, [still]);
  return (
    <svg className={`tri-mark ${className}`} width={size} height={size} viewBox="-190 -190 380 380" aria-hidden="true">
      <g ref={g}><path className="tri-frame" strokeWidth={animal ? 12 : 24} d={path(CORNERS)} />{CORNERS.map(([x, y]) => <circle key={x} className="tri-dot" cx={x} cy={y} r={animal ? 17 : 32} />)}</g>
      {!animal && <g><path className="tri-lid" d="M-66 0L-24 -36H24L66 0L24 36H-24Z" /><circle className="tri-pupil" r="21" /></g>}
      {animal && <Shards name={SKIN_TOTEM[skin]} />}
    </svg>
  );
}
