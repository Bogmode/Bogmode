"use client";
import { useEffect, useRef } from "react";
import { give, poke } from "./deck/store";
import Blueprint, { Note } from "./Blueprint";

const STOPS = [
  ["Start with one drone.", "You fly it yourself."],
  ["Then run ten.", "They work out who goes where."],
  ["Then the whole farm.", "You just watch the field."],
  ["Same job. Different fleet.", "AI agents. One of them needs you."],
];

// The 3D loads after the page is readable, over a still of its first frame. If it can't run (no WebGL, no JS, failed load)
// the story turns into a normal section with the four lines side by side.
export default function FleetStory({ headline, lede }) {
  const story = useRef(null), stage = useRef(null), canvas = useRef(null), end = useRef(null);
  useEffect(() => {
    let stop = null, gone = false;
    import("./fleetScene").then((m) => { if (!gone) stop = m.default(story.current, stage.current, canvas.current); }).catch(() => { if (!gone && story.current) story.current.dataset.off = "true"; });
    return () => { gone = true; stop?.(); };
  }, []);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { give("farm"); io.disconnect(); } }); io.observe(end.current); return () => io.disconnect(); }, []);
  return (
    <div className="fleet" ref={story}>
      <noscript><style>{`.bm .fleet{height:auto!important}.bm .fleet .fleet-stage{position:relative!important;height:auto!important;background-image:none!important}.bm .fleet .fleet-cap{position:static!important;transform:none!important;width:auto!important;opacity:1!important;visibility:visible!important}`}</style></noscript>
      <div className="fleet-stage" ref={stage} onClick={poke}>
        <canvas ref={canvas} aria-hidden="true" />
        <header className="fleet-hero bp-host">
          <Blueprint kind="drone" className="at-hero" />
          <div className="fleet-in">
            <h1>{headline.split(/(?<=\.)\s+/).map((l) => <span key={l}>{l} </span>)}</h1>
            <div><p className="lede">{lede}</p><Note className="poke">go on, poke them.</Note></div>
          </div>
        </header>
        {STOPS.map(([h, p]) => <div className="fleet-cap" key={h}><h2>{h}</h2><p>{p}</p></div>)}
      </div>
      <i className="fleet-end" ref={end} />
    </div>
  );
}
