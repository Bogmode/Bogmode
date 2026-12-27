"use client";
import { useEffect, useRef, useState } from "react";
import { give } from "./deck/store";

// A small team builds a page in front of you, then stops for your answer. A scripted sample, not a live run.
// Each step: [ms until the next one, { agent: [left %, top %, what it says] }]. The page parts appear at the step in PARTS.
const STEPS = [
  [900, { b: [12, 22, ""], r: [88, 84, ""], t: [70, 92, ""] }],
  [1300, { b: [88, 82, "window first"], r: [84, 20, "watching"], t: [60, 92, ""] }],
  [1300, { b: [40, 27, "name it"], r: [84, 24, ""], t: [66, 86, "writing tests"] }],
  [1300, { b: [26, 50, "count goes here"], r: [66, 14, "good name"], t: [72, 80, ""] }],
  [1500, { b: [62, 58, "chart"], r: [34, 56, ""], t: [30, 84, "one test ready"] }],
  [1500, { b: [22, 80, "button"], r: [76, 44, "chart is crooked"], t: [48, 88, ""] }],
  [1300, { b: [40, 88, ""], r: [70, 50, "fixed"], t: [25, 81, "clicking it"] }],
  [1600, { b: [32, 74, "on it"], r: [80, 40, ""], t: [30, 83, "nothing happens"] }],
  [1500, { b: [46, 86, "now?"], r: [82, 34, "reading"], t: [25, 81, "it works"] }],
  [0, { b: [10, 86, ""], r: [92, 3, "looks right"], t: [92, 70, "all passed"] }],
];
const AGAIN = [
  [1500, { b: [28, 52, "counting again"], r: [84, 30, "why?"], t: [70, 88, ""] }],
  [1700, { b: [30, 50, "found one behind the barn"], r: [70, 36, ""], t: [30, 80, "testing"] }],
];
const ASK = STEPS.length - 1, WHO = { b: "BUILDER", r: "REVIEWER", t: "TESTS" };

export default function AgentBuild() {
  const box = useRef(null);
  const [run, setRun] = useState({ list: STEPS, i: ASK, sheep: 214, state: "ask" }); // server and reduced motion: finished, waiting for you
  const [go, setGo] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRun({ list: STEPS, i: 0, sheep: 214, state: "work" });
    let seen = false;
    const sync = () => setGo(seen && !document.hidden);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: 0.35 });
    io.observe(box.current); document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  useEffect(() => {
    if (!go || run.state !== "work") return;
    const id = setTimeout(() => setRun((r) => {
      if (r.list === AGAIN && r.i === AGAIN.length - 1) return { list: STEPS, i: ASK, sheep: 215, state: "ask" };
      const i = r.i + 1;
      return { ...r, i, state: r.list === STEPS && i === ASK ? "ask" : "work" };
    }), run.list[run.i][0]);
    return () => clearTimeout(id);
  }, [go, run]);

  const no = () => { give("215"); setRun((r) => (matchMedia("(prefers-reduced-motion: reduce)").matches ? { ...r, sheep: 215 } : { list: AGAIN, i: 0, sheep: r.sheep, state: "work" })); };
  const step = run.list === STEPS ? run.i : ASK, at = run.list[run.i][1], on = (n) => (step >= n ? "" : undefined);
  const sheep = run.list === AGAIN && run.i === 1 ? 215 : run.sheep;
  return (
    <div className="ab" ref={box} data-state={run.state}>
      <div className="ab-stage">
        <div className="ab-page" data-on={on(1)}>
          <p className="ab-bar"><i /><i /><i /></p>
          <p className="ab-title" data-on={on(2)}><span>Sheep counter</span></p>
          <p className="ab-count" data-on={on(3)}><b>{sheep}</b> home tonight</p>
          <div className="ab-chart" data-on={on(4)} data-fixed={on(6)} aria-hidden="true">{[38, 62, 50, 78, 70, 92, 84].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
          <p className="ab-btn" data-on={on(5)} data-press={step === 6 || step === 8 ? "" : undefined}>COUNT AGAIN</p>
          {run.state === "live" && <p className="ab-live">live.</p>}
        </div>
        {run.state !== "live" && Object.entries(at).map(([k, [x, y, say]]) => (
          <span className={`ab-cur ab-${k}`} key={k} data-left={x > 50 ? "" : undefined} style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">
            <svg viewBox="0 0 16 20"><path d="M1 1v15l4.2-3.6L8 19l2.8-1.2L8 11.6h6z" /></svg>
            <span><b>{WHO[k]}</b>{say && <em>{say}</em>}</span>
          </span>
        ))}
      </div>
      <div className="ab-foot" role="status">
        {run.state === "work" && <p>Three agents are working.</p>}
        {run.state === "ask" && <><p>{sheep === 215 ? "They fixed the count. Put it live?" : "They're done. Put it live?"}</p><div><button type="button" className="action primary" onClick={() => { give("shipped"); setRun((r) => ({ ...r, state: "live" })); }}>SHIP IT</button>{sheep === 214 && <button type="button" className="action" onClick={no}>NOT YET</button>}</div></>}
        {run.state === "live" && <><p>You made one decision. They did the rest.</p><div><button type="button" className="action" onClick={() => setRun({ list: STEPS, i: 0, sheep: 214, state: matchMedia("(prefers-reduced-motion: reduce)").matches ? "ask" : "work" })}>RUN IT AGAIN</button></div></>}
      </div>
    </div>
  );
}
