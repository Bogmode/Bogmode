import { useSyncExternalStore } from "react";
import { CARDS, WINTER_ENDS } from "./cards";

// What this visitor has found. Kept in this browser only; nothing is sent anywhere.
const KEY = "bm-deck-v1", FOIL = 1 / 8, IDS = new Set(CARDS.map((c) => c.id)), NONE = { cards: {}, visited: [], pokes: 0 };
let data = null;
const subs = new Set(), finds = new Set();

function load() {
  if (data) return data;
  data = NONE;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) data = { ...NONE, ...saved };
    else { // carry over progress from the old achievements
      const old = JSON.parse(localStorage.getItem("bm-quest-v1") || "null");
      if (old) {
        const ids = [...(old.totems || []), ...(old.ach || []).map((a) => ({ scatterbrain: "scatter", "seen-god": "god", cheater: "cheat", cartographer: "map" })[a])].filter((i) => IDS.has(i));
        data = { cards: Object.fromEntries(ids.map((i) => [i, { at: Date.now(), foil: false }])), visited: old.visited || [], pokes: old.scatters || 0 };
      }
    }
  } catch {}
  return data;
}
function set(next) { data = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {} subs.forEach((f) => f()); }

export function give(id, quiet = false) {
  const d = load();
  if (!IDS.has(id) || d.cards[id] || (id === "snow" && new Date() >= WINTER_ENDS)) return;
  set({ ...d, cards: { ...d.cards, [id]: { at: Date.now(), foil: Math.random() < FOIL } } });
  if (!quiet) finds.forEach((f) => f(id));
}
export function visit(path) { const d = load(); if (!d.visited.includes(path)) set({ ...d, visited: [...d.visited, path] }); return data.visited; }
export function poke() { const n = load().pokes + 1; set({ ...data, pokes: n }); give("contact"); if (n >= 10) give("scatter"); }
export const onFind = (f) => { finds.add(f); return () => finds.delete(f); };
const sub = (f) => { subs.add(f); return () => subs.delete(f); };
export const useDeck = () => useSyncExternalStore(sub, load, () => NONE);
