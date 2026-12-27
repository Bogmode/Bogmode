"use client";
import { useEffect, useRef, useState } from "react";
import { CARDS, TOTAL, WINTER_ENDS } from "./cards";
import { give, useDeck } from "./store";
import { sharePicture } from "./draw";
import CardFace from "./CardFace";

export default function Deck() {
  const { cards } = useDeck(), n = CARDS.filter((c) => cards[c.id]).length;
  const [open, setOpen] = useState(null), [msg, setMsg] = useState("");
  const dialog = useRef(null), tilt = useRef(null), files = useRef({});
  useEffect(() => { give("snow"); }, []);

  // Phones only open the share sheet right after a tap, so the picture is made before anyone asks for it.
  const key = open?.id || "all";
  useEffect(() => {
    let live = true; files.current[key] = null;
    if (key === "all" && !Object.keys(cards).length) return;
    sharePicture(cards, open).then((b) => { if (live && b) files.current[key] = new File([b], `bogmode-${key === "all" ? "deck" : `card-${key}`}.png`, { type: "image/png" }); });
    return () => { live = false; };
  }, [key, open, cards]);

  function save(file) { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); setMsg("Saved as a picture."); }
  async function share() {
    const file = files.current[key];
    if (!file) { setMsg("Still drawing it. Try again."); return; }
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== "AbortError") save(file); } } else save(file);
  }
  function show(c) { setMsg(""); setOpen(c); dialog.current.showModal(); }
  function lean(e) { const r = tilt.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; tilt.current.style.cssText = `--rx:${(-y * 22).toFixed(1)}deg;--ry:${(x * 26).toFixed(1)}deg;--mx:${((x + .5) * 100).toFixed(0)}%;--my:${((y + .5) * 100).toFixed(0)}%`; }
  const gone = (c) => c.id === "snow" && new Date() >= WINTER_ENDS;

  return (
    <>
      <div className="deck-bar"><p><b>{n}</b> of {TOTAL} found</p><button type="button" className="action primary" onClick={() => { setMsg(""); share(); }}>SHARE MY DECK</button></div>
      <p className="deck-msg" role="status">{!open && msg}</p>
      <ul className="deck">
        {CARDS.map((c) => (
          <li key={c.id}>
            {cards[c.id]
              ? <button type="button" className={`deck-card${cards[c.id].foil ? " foil" : ""}`} onClick={() => show(c)} aria-label={`${c.name}${cards[c.id].foil ? ", foil" : ""}. Open card.`}><CardFace card={c} got={cards[c.id]} mini width={240} /></button>
              : <div className="deck-card out"><CardFace card={c} mini width={240} /><p>{gone(c) ? "Gone. Winter 2026 only." : c.hint}</p></div>}
          </li>
        ))}
      </ul>
      <p className="quiet-end">One in eight comes out foil. Your deck stays in this browser.</p>
      <dialog ref={dialog} className="card-dialog" aria-label={open?.name} onClose={() => setOpen(null)} onClick={(e) => { if (e.target === e.currentTarget) dialog.current.close(); }}>
        {open && <>
          <div className={`card-tilt${cards[open.id]?.foil ? " foil" : ""}`} ref={tilt} onPointerMove={lean} onPointerLeave={() => { tilt.current.style.cssText = ""; }}><CardFace card={open} got={cards[open.id]} width={340} /></div>
          <div className="card-act"><button type="button" className="action primary" onClick={share}>SHARE CARD</button><button type="button" className="action" onClick={() => dialog.current.close()}>CLOSE</button></div>
          <p className="deck-msg" role="status">{msg}</p>
        </>}
      </dialog>
    </>
  );
}
