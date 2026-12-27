"use client";
import { useEffect, useRef, useState } from "react";
import { give } from "./deck/store";
import TotemSwarm from "./TotemSwarm";

// The swarm at work: several areas busy at the same time, each typing what it is doing, then letting it go.
// Now and then one of them stops and waits for a tap. Sample text only. Pauses off-screen and in background tabs;
// reduced motion shows one finished line per area.

const TYPE = 26, WIPE = 14;

function runArea(lines, i, busy, say) {
  let timer = 0, k = i, stopped = false, waiting = false;
  const wait = (ms) => new Promise((r) => { timer = setTimeout(r, ms); });
  const type = async (t) => { for (let n = 1; n <= t.length && !stopped; n++) { say({ text: t.slice(0, n), on: true }); await wait(TYPE + Math.random() * 30); } };
  const wipe = async (t) => { for (let n = 1; n <= t.length && !stopped; n++) { say({ text: t.slice(n), pad: n, on: false }); await wait(WIPE); } };
  let release = null;
  (async () => {
    await wait(300 + i * 620);
    while (!stopped) {
      const line = lines[k++ % lines.length];
      await type(line);
      await wait(1300 + Math.random() * 1800);
      if (!busy.current && k > 2 && Math.random() < 0.3) {
        busy.current = waiting = true;
        await wipe(line); await type("your call.");
        say({ text: "your call.", ask: true });
        await new Promise((r) => { release = r; });
        busy.current = waiting = false;
        if (stopped) return;
        await wipe("your call."); await type("got it."); await wait(900); await wipe("got it.");
      } else await wipe(line);
      await wait(500 + Math.random() * 1500);
    }
  })();
  return { stop() { stopped = true; clearTimeout(timer); if (waiting) busy.current = false; release?.(); }, answer() { release?.(); release = null; } };
}

export default function Alive({ areas, panel = false }) {
  const box = useRef(null), jobs = useRef([]), busy = useRef(false);
  const [state, setState] = useState(() => areas.map(([, lines]) => ({ text: lines[0], on: true })));

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const stop = () => { jobs.current.forEach((j) => j.stop()); jobs.current = []; };
    const sync = () => {
      const go = visible && !document.hidden;
      if (go && !jobs.current.length) {
        busy.current = false;
        setState(areas.map(() => ({ text: "" })));
        jobs.current = areas.map(([, lines], i) => runArea(lines, i, busy, (v) => setState((s) => s.map((x, n) => (n === i ? v : x)))));
      }
      if (!go) stop();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.15 });
    io.observe(box.current);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); stop(); };
  }, [areas]);

  return (
    <div className={panel ? "alive-panel" : "alive"} ref={box}>
      {panel ? <p className="alive-title">Your fleet</p> : <TotemSwarm />}
      <ul className={panel ? "alive-rows" : "alive-areas"} aria-label="A sample run: several jobs worked on at the same time">
        {areas.map(([name], i) => {
          const s = state[i];
          return (
            <li key={name} data-ask={s.ask ? "true" : undefined} data-on={s.text ? "true" : undefined}>
              <span className="alive-name">{name}</span>
              {s.ask
                ? <button type="button" onClick={() => { jobs.current[i]?.answer(); give("call"); }} aria-label={`${name}: your call. Tap to answer.`}>{s.text}</button>
                : <span className="alive-line" aria-hidden="true">{s.text}{s.on && <i />}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
