"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useSkin } from "../SkinProvider";
import { CARDS, TOTAL } from "../deck/cards";
import { give, onFind, poke, useDeck, visit } from "../deck/store";
import CardFace from "../deck/CardFace";

// Watches for the things that earn a card, says so when one turns up, and runs the GODMODE cheat.
const PLACES = ["/", "/drone-shepherd", "/agents", "/sprint", "/about", "/contact"];
const CALM = ["/sprint", "/contact"]; // people here came to talk business: cards still count, nothing pops up
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export default function Quest() {
  const pathname = usePathname(), { skin } = useSkin(), { cards } = useDeck();
  const [toasts, setToasts] = useState([]), [cheat, setCheat] = useState(false), [ready, setReady] = useState(false);
  const ref = useRef(null), first = useRef(true);
  const n = CARDS.filter((c) => cards[c.id]).length;

  useEffect(() => {
    setReady(true);
    try { setCheat(localStorage.getItem("bm-cheat") === "1"); } catch {}
    const stop = onFind((id) => setToasts((t) => [...t, id]));
    if (new Date().getHours() < 5) give("night");
    let buf = [], typed = "";
    const onGod = () => give("god");
    const onKey = (e) => {
      if (e.target?.closest?.("input, textarea, [contenteditable]")) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      buf = [...buf, k].slice(-KONAMI.length); typed = (typed + (k.length === 1 ? k : "")).slice(-7);
      if (KONAMI.every((x, i) => buf[i] === x) || typed === "godmode") { buf = []; typed = ""; give("cheat"); setCheat((c) => { try { localStorage.setItem("bm-cheat", c ? "0" : "1"); } catch {} return !c; }); }
    };
    window.addEventListener("bm:scatter", poke); window.addEventListener("bm:god", onGod); window.addEventListener("keydown", onKey);
    return () => { stop(); window.removeEventListener("bm:scatter", poke); window.removeEventListener("bm:god", onGod); window.removeEventListener("keydown", onKey); };
  }, []);

  useEffect(() => {
    const root = ref.current?.closest(".bm");
    if (cheat) root?.setAttribute("data-cheat", "god"); else root?.removeAttribute("data-cheat");
    window.dispatchEvent(new Event("bm:recolor"));
  }, [cheat]);
  useEffect(() => { if (PLACES.includes(pathname)) { const seen = visit(pathname); if (PLACES.every((p) => seen.includes(p))) give("map"); } }, [pathname]);
  useEffect(() => { give(skin, first.current); first.current = false; }, [skin]); // the totem you arrive with is just there, no announcement
  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => setToasts((x) => x.slice(1)), 4200);
    return () => clearTimeout(t);
  }, [toasts]);

  const calm = CALM.includes(pathname), found = !calm && CARDS.find((c) => c.id === toasts[0]);
  return (
    <>
      <span ref={ref} hidden />
      <div className="quest-hud" hidden={!ready || calm || pathname === "/deck" || n < 2}>
        <Link className="quest-chip" href="/deck">
          <span>DECK {n}/{TOTAL}</span>
          <span className="quest-bar" aria-hidden="true"><i style={{ width: `${(n / TOTAL) * 100}%` }} /></span>
          {cheat && <span className="quest-cheat">CHEATS ENABLED</span>}
        </Link>
      </div>
      <div className="quest-toasts" aria-live="polite">
        {found && cards[found.id] && (
          <Link className="quest-toast" href="/deck" key={found.id}>
            <CardFace card={found} got={cards[found.id]} mini width={80} />
            <span><small>{cards[found.id].foil ? "FOIL CARD FOUND" : "CARD FOUND"}</small><b>{found.name}</b><em>{n} of {TOTAL}. See the deck.</em></span>
          </Link>
        )}
      </div>
    </>
  );
}
