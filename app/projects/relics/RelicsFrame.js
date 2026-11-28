"use client";
import { useEffect, useState } from "react";

// Full-screen RELICS. Carries the visitor's skin into the embed so the accent matches the site.
export default function RelicsFrame({ className }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let skin = null;
    try { skin = localStorage.getItem("bm-skin"); } catch {}
    setSrc(`/project-previews/relics/index.html${skin ? `?skin=${skin}` : ""}${location.hash || ""}`);
  }, []);
  if (!src) return <div className={className} />;
  return <iframe className={className} src={src} title="RELICS — four relics you can poke" sandbox="allow-scripts allow-same-origin" allow="autoplay" />;
}
