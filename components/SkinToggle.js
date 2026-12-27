"use client";

import { useRef, useState } from "react";
import { useSkin } from "./SkinProvider";
import Link from "next/link";
import TotemMark from "./TotemMark";
import { TOTEM_CARDS } from "./game/totemData";

const N = TOTEM_CARDS.length;

// Six totems on a drum. Turn it by dragging, with the arrow keys or by tapping a side card; the site changes with it.
export default function SkinToggle() {
  const { skin, setSkin } = useSkin();
  const selected = Math.max(0, TOTEM_CARDS.findIndex((card) => card.skin === skin));
  const current = TOTEM_CARDS[selected];
  const [turn, setTurn] = useState(0); // keeps counting past 6 so the drum never spins the long way round
  const [drag, setDrag] = useState(null);
  const dialog = useRef(null), trigger = useRef(null), options = useRef([]), moved = useRef(false);

  function open() { setTurn(selected); dialog.current.showModal(); options.current[selected]?.focus(); }
  function spin(next, focus) {
    const i = ((next % N) + N) % N;
    setTurn(next); setSkin(TOTEM_CARDS[i].skin);
    if (focus) options.current[i]?.focus({ preventScroll: true });
  }
  function toCard(i) { const d = ((i - turn) % N + N) % N; return turn + (d > N / 2 ? d - N : d); }
  function surprise() { spin(turn + N + 1 + Math.floor(Math.random() * (N - 1))); }
  function keys(e) {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); spin(turn + d, true); }
  }
  function down(e) { moved.current = false; setDrag({ x: e.clientX, by: 0 }); }
  function move(e) {
    if (!drag) return;
    const by = (drag.x - e.clientX) / 110;
    if (Math.abs(by) > .06 && !moved.current) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
    setDrag({ ...drag, by });
  }
  function up() { if (drag && moved.current) spin(Math.round(turn + drag.by)); setDrag(null); }

  return (
    <div className="form-bar">
      <button
        type="button"
        ref={trigger}
        className="form-trigger"
        aria-haspopup="dialog"
        aria-controls="form-wheel"
        aria-label={`Change totem. Current totem: ${current.skin}`}
        onClick={open}
      >
        <span className="form-trigger-icon"><TotemMark totem={current.totem} size={20} /></span>
        <span>TOTEM <strong>{current.skin}</strong></span>
        <span aria-hidden="true">⌄</span>
      </button>
      <dialog
        ref={dialog}
        id="form-wheel"
        className="form-dialog"
        aria-labelledby="form-wheel-title"
        onClose={() => trigger.current?.focus()}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
      >
        <div className="form-panel">
          <header className="form-heading">
            <h2 id="form-wheel-title">Choose a totem</h2>
            <button type="button" className="form-close" aria-label="Close totem picker" onClick={() => dialog.current.close()}>×</button>
          </header>
          <div className="drum" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)} onKeyDown={keys}>
            <div className="drum-in" data-drag={drag ? "" : undefined} style={{ "--turn": turn + (drag?.by || 0) }}>
              {TOTEM_CARDS.map((card, i) => (
                <button
                  type="button"
                  key={card.skin}
                  ref={(el) => { options.current[i] = el; }}
                  className="drum-card"
                  style={{ "--i": i }}
                  data-form={card.skin}
                  aria-label={`${card.skin}, ${card.totem}`}
                  aria-pressed={i === selected}
                  tabIndex={i === selected ? 0 : -1}
                  onClick={() => { if (!moved.current) spin(toCard(i)); }}
                >
                  <TotemMark totem={card.totem} size={104} />
                  <span>{card.skin}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="form-detail" aria-live="polite">{current.line}</p>
          <div className="drum-act">
            <button type="button" className="action" onClick={surprise}>SURPRISE ME</button>
            <button type="button" className="action primary" onClick={() => dialog.current.close()}>KEEP THE {current.totem.toUpperCase()}</button>
          </div>
          <p className="drum-deck"><Link href="/deck" onClick={() => dialog.current.close()}>Each one is a card. See your deck</Link></p>
        </div>
      </dialog>
    </div>
  );
}
