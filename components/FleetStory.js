"use client";
import { useEffect, useRef } from "react";
import Blueprint, { Note } from "./Blueprint";

const STOPS = [
  ["Start with one drone.", "You fly it yourself."],
  ["Then run ten.", "They work out who goes where."],
  ["Then the whole farm.", "You just watch the field."],
  ["Same job. Different fleet.", "AI agents. One of them needs you."],
];

// The 3D loads after the page is readable. Without it the words stack up as a normal section.
export default function FleetStory({ headline, lede }) {
  const story = useRef(null), stage = useRef(null), canvas = useRef(null);
  useEffect(() => {
    let stop = null, gone = false;
    import("./fleetScene").then((m) => { if (!gone) stop = m.default(story.current, stage.current, canvas.current); }).catch(() => {});
    return () => { gone = true; stop?.(); };
  }, []);
  return (
    <div className="fleet" ref={story}>
      <div className="fleet-stage" ref={stage}>
        <canvas ref={canvas} aria-hidden="true" />
        <header className="fleet-hero bp-host">
          <Blueprint kind="drone" className="at-hero" />
          <div className="fleet-in">
            <h1>{headline.split(/(?<=\.)\s+/).map((l) => <span key={l}>{l} </span>)}</h1>
            <div><p className="lede">{lede}</p><Note>start with one.</Note></div>
          </div>
        </header>
        {STOPS.map(([h, p]) => <div className="fleet-cap" key={h}><h2>{h}</h2><p>{p}</p></div>)}
      </div>
    </div>
  );
}
