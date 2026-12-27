"use client";
import { useEffect, useRef } from "react";
import { drawCard, fontsReady } from "./draw";

export default function CardFace({ card, got, mini = false, width = 300 }) {
  const ref = useRef(null);
  useEffect(() => {
    let live = true;
    const paint = () => { const c = ref.current; if (!live || !c) return; const k = (width / 300) * Math.min(2, devicePixelRatio || 1); c.width = 300 * k; c.height = 420 * k; const g = c.getContext("2d"); g.scale(k, k); drawCard(g, card, got, { mini }); };
    paint(); fontsReady().then(paint);
    return () => { live = false; };
  }, [card, got, mini, width]);
  return <canvas ref={ref} className="card-face" aria-hidden="true" />;
}
