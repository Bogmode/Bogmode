import { CARDS, TOTAL } from "./cards";

// One renderer for the page and for the share picture, so what you save is what you saw.
const INK = "#0f1113", W = 300, H = 420, SANS = "'Geologica Variable', sans-serif", MONO = "'JetBrains Mono Variable', monospace";
export const RATIO = H / W;
export const fontsReady = () => Promise.all([`700 30px ${SANS}`, `400 15px ${SANS}`, `600 13px ${MONO}`, "400 60px Myfont"].map((f) => document.fonts.load(f, "Aa БОГ"))).catch(() => {});
const day = (t) => new Date(t).toLocaleDateString("en-CA", { day: "numeric", month: "short", year: "numeric" }).toUpperCase();

function lines(g, text, max) { const out = [""]; for (const w of text.split(" ")) { const t = `${out.at(-1)} ${w}`.trim(); if (g.measureText(t).width > max && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; }
function field(g, h) { g.beginPath(); g.moveTo(10, 10); g.lineTo(290, 10); g.lineTo(290, h - 28); g.lineTo(262, h); g.lineTo(10, h); g.closePath(); }

// Draws at 0,0 in a 300 x 420 box; scale the context first. got = { at, foil } or nothing for a card still out there.
export function drawCard(g, card, got, { mini = false, sheen = 0.3 } = {}) {
  const h = mini ? 336 : 286;
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  g.save(); field(g, h); g.clip();
  g.fillStyle = got ? card.color : "#1b1d21"; g.fillRect(0, 0, W, H);
  g.strokeStyle = got ? "rgba(15,17,19,.13)" : "rgba(255,255,255,.06)"; g.lineWidth = 1; g.beginPath();
  for (let i = 10; i <= 290; i += 20) { g.moveTo(i, 10); g.lineTo(i, h); } for (let i = 10; i <= h; i += 20) { g.moveTo(10, i); g.lineTo(290, i); } g.stroke();
  if (got?.foil) {
    const f = g.createLinearGradient(-60 + sheen * 200, 0, 220 + sheen * 200, h);
    ["#ff7ad9", "#ffe66b", "#7dffb0", "#6bd5ff", "#b18cff", "#ff7ad9"].forEach((c, i) => f.addColorStop(i / 5, c));
    g.globalAlpha = .82; g.fillStyle = f; g.fillRect(0, 0, W, H); g.globalAlpha = .5; g.fillStyle = "#fff";
    for (let i = 0; i < 26; i++) { const x = 20 + ((i * 97) % 262), y = 18 + ((i * 61) % (h - 30)), s = 2 + (i % 3) * 2; g.beginPath(); g.moveTo(x, y - s * 2); g.lineTo(x + s * .5, y); g.lineTo(x, y + s * 2); g.lineTo(x - s * .5, y); g.fill(); }
    g.globalAlpha = 1;
  }
  if (got) {
    g.save(); const k = mini ? 2.3 : 1.95; g.translate(W / 2 - 50 * k, (mini ? 186 : 156) - 50 * k); g.scale(k, k); g.lineWidth = 2.3; g.lineJoin = "miter"; g.lineCap = "square"; g.strokeStyle = INK;
    for (const [d, m] of card.art) { const p = new Path2D(d); if (m !== "s") { g.fillStyle = m === "k" ? INK : "#fff"; g.fill(p); } g.stroke(p); }
    g.restore();
  }
  g.restore();
  g.textBaseline = "alphabetic"; g.font = `600 ${mini ? 19 : 13}px ${MONO}`; g.fillStyle = got ? INK : "#8d939a";
  g.fillText(String(card.no).padStart(2, "0"), 22, mini ? 38 : 32);
  g.textAlign = "right"; g.fillText(got?.foil ? "FOIL" : mini ? "" : card.set, 278, mini ? 38 : 32); g.textAlign = "left";
  if (!got) return;
  g.fillStyle = "#fff"; let s = mini ? 34 : 29; do { g.font = `700 ${s--}px ${SANS}`; } while (g.measureText(card.name).width > 270); g.fillText(card.name, 15, mini ? 388 : 322);
  if (mini) return;
  g.font = `400 15px ${SANS}`; g.fillStyle = "#d5d8db"; lines(g, card.line, 268).forEach((t, i) => g.fillText(t, 15, 347 + i * 20));
  g.font = `500 12px ${MONO}`; g.fillStyle = "#9da3ab"; g.fillText(`FOUND ${day(got.at)}`, 15, 405); g.textAlign = "right"; g.fillText(`${card.no}/${TOTAL}`, 285, 405); g.textAlign = "left";
}

// A 1080 x 1920 picture: one card, or the whole deck when card is empty.
export async function sharePicture(cards, card) {
  await fontsReady();
  const c = Object.assign(document.createElement("canvas"), { width: 1080, height: 1920 }), g = c.getContext("2d"), n = Object.keys(cards).length;
  g.fillStyle = card ? "#0f1113" : "#e9ebec"; g.fillRect(0, 0, 1080, 1920);
  g.strokeStyle = card ? "rgba(255,255,255,.06)" : "rgba(15,17,19,.07)"; g.lineWidth = 2; g.beginPath(); for (let i = 60; i < 1920; i += 60) { g.moveTo(0, i); g.lineTo(1080, i); if (i < 1080) { g.moveTo(i, 0); g.lineTo(i, 1920); } } g.stroke();
  const main = card ? "#fff" : "#0f1113";
  g.font = `800 64px ${MONO}`; const a = g.measureText("БОГ").width, b = g.measureText("MODE").width, x0 = 540 - (a + b) / 2; g.fillStyle = "#ff5a1f"; g.fillText("БОГ", x0, 250); g.fillStyle = main; g.fillText("MODE", x0 + a, 250);
  if (card) { g.save(); g.translate(540, 910); g.rotate(-.045); g.scale(2.55, 2.55); g.translate(-W / 2, -H / 2); g.fillStyle = cards[card.id].foil ? "#fff" : card.color; g.fillRect(-4, -4, W + 8, H + 8); drawCard(g, card, cards[card.id]); g.restore(); }
  else CARDS.forEach((k, i) => { g.save(); g.translate(100 + (i % 4) * 225, 350 + Math.floor(i / 4) * 243); g.scale(.55, .55); g.beginPath(); g.rect(0, 0, W, H); g.clip(); drawCard(g, k, cards[k.id], { mini: true }); g.restore(); });
  g.textAlign = "center"; g.font = "400 104px Myfont, cursive"; g.fillStyle = "#ff5a1f"; g.strokeStyle = "#ff5a1f"; g.lineWidth = 2;
  const say = card ? (cards[card.id].foil ? "shiny one." : "found one.") : n === TOTAL ? "full deck." : "still looking."; g.save(); g.translate(540, card ? 1590 : 1655); g.rotate(-.045); g.fillText(say, 0, 0); g.strokeText(say, 0, 0); g.restore();
  g.font = `600 40px ${MONO}`; g.fillStyle = main; g.fillText(`${n}/${TOTAL}  bogmode.ca/deck`, 540, 1740);
  return new Promise((r) => c.toBlob(r, "image/png"));
}
