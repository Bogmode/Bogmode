"use client";
import { useEffect, useRef, useState } from "react";

// The embed follows the visitor's skin.
const withSkin = (src) => {
  const skin = typeof document !== "undefined" && document.querySelector(".bm")?.dataset.skin;
  return skin ? `${src}${src.includes("?") ? "&" : "?"}skin=${skin}` : src;
};

// Demo-first: the project page opens on something you can touch.
// Nothing loads until the visitor asks for it, so the page stays light and still.
export default function DemoStage({ src, poster, title, fullHref }) {
  const [on, setOn] = useState(false);
  const frame = useRef(null);
  const stage = useRef(null);
  // Motion rule: pause the demo while it's off-screen or the tab is hidden.
  useEffect(() => {
    if (!on || !stage.current) return;
    let inView = true;
    const tell = () => frame.current?.contentWindow?.postMessage({ bmVisibility: inView && !document.hidden }, "*");
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; tell(); }, { threshold: 0.05 });
    io.observe(stage.current);
    document.addEventListener("visibilitychange", tell);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", tell); };
  }, [on]);
  return (
    <div className="demo-stage" ref={stage}>
      {on ? (
        <iframe ref={frame} src={withSkin(src)} title={`${title} — interactive demo`} sandbox="allow-scripts allow-same-origin" allow="autoplay" />
      ) : (
        <button type="button" className="demo-start" onClick={() => setOn(true)} style={poster ? { backgroundImage: `url(${poster})` } : undefined}>
          <span className="demo-play">PLAY {title.toUpperCase()} →</span>
        </button>
      )}
      <div className="demo-bar">
        <span>{on ? "LIVE" : "TAP TO LOAD"}</span>
        {fullHref && <a href={fullHref}>FULL SCREEN →</a>}
      </div>
    </div>
  );
}
