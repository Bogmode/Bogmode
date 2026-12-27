"use client";
import { useEffect, useRef, useState } from "react";
import { SKIN_TOTEM } from "./totems";
import { useSkin } from "./SkinProvider";
import { Shards } from "./TriMark";

// The metal symbol, once per site. The 3D loads when it comes near the screen. The first time in a visit, the particles gather and harden into it.
// Without JavaScript or WebGL, the flat version stands in.
const NAMES = { dragon: "Dragon", hare: "Hare", wolf: "Wolf", stag: "Stag", manticore: "Manticore", bear: "Bear" };

export default function Symbol() {
  const canvas = useRef(null), api = useRef(null), { skin } = useSkin(), mine = SKIN_TOTEM[skin];
  const first = useRef(mine), [ready, setReady] = useState(false), [state, setState] = useState("flat"), [name, setName] = useState(mine);
  first.current = mine;
  useEffect(() => {
    let gone = false, forge = true;
    try { forge = !sessionStorage.getItem("bm-forged"); } catch {}
    setState("live");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import("./symbolScene").then((m) => { if (gone) return; api.current = m.default(canvas.current, { animal: first.current, onAnimal: setName, forge, onForged: () => { setReady(true); try { sessionStorage.setItem("bm-forged", "1"); } catch {} } }); if (process.env.NODE_ENV !== "production") window.__symbol = api.current; setName(first.current); }).catch(() => { if (!gone) setState("flat"); });
    }, { rootMargin: "60% 0px" });
    io.observe(canvas.current);
    return () => { gone = true; io.disconnect(); api.current?.stop(); api.current = null; };
  }, []);
  useEffect(() => { if (api.current) api.current.show(mine); else setName(mine); }, [mine]);
  return (
    <div className="symbol" data-state={state}>
      <svg viewBox="-215 -215 430 430" aria-hidden="true"><path className="tri-frame" strokeWidth="6" d="M0 -182L158 91H-158Z" /><Shards name={name} /></svg>
      <canvas ref={canvas} role="img" aria-label="A metal triangle with a rotor on each corner and an animal inside" />
      {ready && <button type="button" className="action symbol-shift" onClick={() => api.current?.next()} aria-label={`${NAMES[name]}. Shift to the next animal`}>{NAMES[name]}</button>}
    </div>
  );
}
