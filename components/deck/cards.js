import { TOTEMS } from "../totems";

// The deck: 20 cards found by using the site. Art is path data in a 0-100 box: [path, "s" stroke | "k" ink | "w" white with an outline].
const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const at = (s, x, y, k) => { let i = 0; return s.replace(/-?\d+(\.\d+)?/g, (n) => (i++ % 2 ? y + n * k : x + n * k).toFixed(1)); }; // only for M/L paths
const poly = (p) => `M${p.map((q) => q.join(" ")).join("L")}Z`;
const drone = (x, y, k = 1) => [[at("M-14 -12L14 12M14 -12L-14 12", x, y, k), "s"], ...[[-15, -13], [15, -13], [-15, 13], [15, 13]].map(([a, b]) => [c(x + a * k, y + b * k, 9 * k), "s"]), [at("M-6 -9L6 -9L8 0L6 9L-6 9L-8 0Z", x, y, k), "k"]];
const side = (x, y, k = 1) => [[at("M-20 -5L-4 -5M4 -5L20 -5M-12 -5L-12 0M12 -5L12 0M-12 0L12 0", x, y, k), "s"], [at("M-6 -3L6 -3L8 2L5 6L-5 6L-8 2Z", x, y, k), "k"]];
const sheep = (x, y, k = 1, f = 1) => [[at(`M${-6 * f} 7L${-6 * f} 14M${6 * f} 7L${6 * f} 14`, x, y, k), "s"], [at(`M${-13 * f} 0L${-11 * f} -6L${-5 * f} -9L${2 * f} -8L${8 * f} -8L${12 * f} -2L${11 * f} 5L${5 * f} 8L${-3 * f} 8L${-10 * f} 6Z`, x, y, k), "w"], [at(`M${10 * f} -9L${17 * f} -7L${18 * f} -1L${13 * f} 1L${9 * f} -3Z`, x, y, k), "k"]];
const cur = (x, y, k = 1, m = "w") => [[at("M0 0L0 24L6 19L11 29L16 27L11 17L19 17Z", x, y, k), m]];
const fish = (x, y, k = 1) => [[at("M-12 0L-5 -5L4 -4L10 0L4 4L-5 5ZM10 0L16 -5L16 5Z", x, y, k), "w"], [c(x - 7 * k, y - 1 * k, 1.2 * k), "k"]];
const ray = (n, x, y, a, b, o = 0) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.2832 + o; return `M${(x + Math.cos(t) * a).toFixed(1)} ${(y + Math.sin(t) * a).toFixed(1)}L${(x + Math.cos(t) * b).toFixed(1)} ${(y + Math.sin(t) * b).toFixed(1)}`; }).join("");
const ring = (n, r, o, f) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.2832 + o; return f(50 + Math.cos(t) * r, 50 + Math.sin(t) * r, t); }).flat();

const ORANGE = "#FF5A1F", GREEN = "#35C46A", CYAN = "#05B6CB", LIME = "#B9EE2B", PINK = "#FF9BE3", BONE = "#E9E6DC", ICE = "#BFE3F5", NIGHT = "#6C7BFF", GOLD = "#F6C445";
export const WINTER_ENDS = new Date(2027, 2, 21); // the last day to find No. 20 is March 20, 2027

const totem = (id, name, animal, color, line, hint) => ({ id, name, set: "TOTEM", color, line, hint, art: [[poly(TOTEMS[animal]), "w"]] });
export const CARDS = [
  totem("asiimov", "Wolf", "wolf", ORANGE, "Hunts in formation. Never flies alone.", "Wear the wolf."),
  totem("verdant", "Stag", "stag", GREEN, "Watches the field. Moves when it matters.", "Wear the stag."),
  totem("vulcan", "Hare", "hare", CYAN, "Fast on the work. Stops when it needs you.", "Wear the hare."),
  totem("manticore", "Manticore", "manticore", LIME, "Part lion, part bet, all tail.", "Wear the manticore."),
  totem("donatello", "Dragon", "dragon", PINK, "Builds worlds, then guards them.", "Wear the dragon."),
  totem("mono", "Bear", "bear", BONE, "Slow to start. Impossible to stop.", "Wear the bear."),
  { id: "contact", name: "First contact", set: "FLEET", color: ORANGE, line: "You poked a drone. It remembers.", hint: "Poke the flock.", art: [...drone(46, 44, 1.7), ...cur(60, 56, 1.25)] },
  { id: "scatter", name: "Scatterbrain", set: "FLEET", color: GOLD, line: "Ten times. They still came back.", hint: "Scatter them ten times.", art: [[ray(14, 50, 50, 10, 24), "s"], ...ring(7, 37, 0.3, (x, y) => drone(x, y, 0.42)), [c(50, 50, 4), "k"]] },
  { id: "farm", name: "Whole farm", set: "FLEET", color: GREEN, line: "One drone, then ten, then this.", hint: "Follow the fleet to the end.", art: [["M4 94L26 52L50 52L44 94ZM56 94L50 52L74 52L96 94Z", "w"], ["M16 94L32 52M30 94L41 52M70 94L59 52M84 94L68 52M2 52L98 52", "s"], ...side(24, 30, 0.8), ...side(52, 16, 0.95), ...side(78, 34, 0.75)] },
  { id: "warm", name: "Warm bodies", set: "FARM", color: GREEN, line: "Dark field. Easy count.", hint: "Look through the thermal camera.", art: [["M6 22L6 6L22 6M78 6L94 6L94 22M94 78L94 94L78 94M22 94L6 94L6 78", "s"], ...sheep(34, 40, 1.15), ...sheep(70, 56, 1, -1), ...sheep(36, 74, 0.95)] },
  { id: "herring", name: "Herring run", set: "FARM", color: CYAN, line: "Sheep, but wet.", hint: "Tap the herring.", art: [[24, 26, 1], [60, 20, 0.9], [40, 44, 1.2], [76, 42, 1], [22, 62, 0.9], [58, 66, 1.15], [34, 84, 0.95], [82, 82, 0.8]].flatMap((f) => fish(...f)) },
  { id: "215", name: "Number 215", set: "FARM", color: GOLD, line: "Found behind the barn. Not sorry.", hint: "Ask the agents to count again.", art: [...sheep(80, 74, 1.25), ["M8 90L8 46L20 28L38 18L56 28L68 46L68 90Z", "w"], ["M24 90L24 58L52 58L52 90M24 58L52 90M52 58L24 90M8 46L68 46M2 90L98 90", "s"], ["M32 32L44 32L44 41L32 41Z", "k"]] },
  { id: "shipped", name: "Shipped", set: "CREW", color: CYAN, line: "One click. Yours.", hint: "Put the agents' work live.", art: [["M8 20L92 20L92 80L8 80Z", "w"], ["M8 20L92 20L92 32L8 32Z", "k"], ["M24 56L38 70L62 42", "s"], ...cur(66, 58, 1.2)] },
  { id: "call", name: "Your call", set: "CREW", color: ORANGE, line: "It stopped and asked. Good agent.", hint: "Answer an agent that is waiting.", art: [["M12 14L88 14L88 60L56 60L42 80L42 60L12 60Z", "w"], [c(32, 37, 4.5), "k"], [c(50, 37, 4.5), "k"], [c(68, 37, 4.5), "k"], ...cur(66, 66, 1)] },
  { id: "map", name: "Cartographer", set: "CREW", color: BONE, line: "You saw all of it. There's more coming.", hint: "Visit all six pages.", art: [["M8 24L36 12L64 24L92 12L92 78L64 90L36 78L8 90Z", "w"], ["M36 12L36 78M64 24L64 90M16 66L28 52L46 58L58 42L74 50", "s"], [c(80, 36, 7), "s"], [c(80, 36, 2.2), "k"], ["M80 24L80 48M68 36L92 36", "s"]] },
  { id: "god", name: "Saw god", set: "HIDDEN", color: NIGHT, line: "Three letters changed. You noticed.", hint: "Watch the name.", art: [[ray(18, 50, 56, 40, 48), "s"], ["M50 14L88 82L12 82Z", "w"], ["M28 62L40 52L60 52L72 62L60 71L40 71Z", "s"], [c(50, 61.5, 6), "k"]] },
  { id: "cheat", name: "Cheater", set: "HIDDEN", color: PINK, line: "Up, up, down, down. You know the rest.", hint: "Some codes still work.", art: [["M4 28L96 28L96 74L4 74Z", "w"], ["M20 38L30 38L30 46L38 46L38 56L30 56L30 64L20 64L20 56L12 56L12 46L20 46Z", "k"], [c(68, 57, 7), "k"], [c(84, 45, 7), "k"], ["M46 64L56 64M46 58L56 58", "s"]] },
  { id: "lost", name: "Signal lost", set: "HIDDEN", color: ORANGE, line: "It wandered off. You went after it.", hint: "Go somewhere that isn't there.", art: [...drone(58, 56, 1.35), ["M8 92L16 84M22 78L30 71M10 18L18 26M10 26L18 18M24 40L30 46M24 46L30 40M84 12L92 20M84 20L92 12", "s"]] },
  { id: "night", name: "Night shift", set: "HIDDEN", color: NIGHT, line: "Everyone else is asleep. The fleet isn't.", hint: "Come back after midnight.", art: [["M78 6L66 12L60 24L64 36L76 42L88 38L78 34L73 24L75 14Z", "w"], ...side(34, 26, 1.2), ["M30 36L12 84M38 36L58 84", "s"], ...sheep(34, 74, 1.1), ["M4 90L96 90", "s"]] },
  { id: "snow", name: "First snow", set: "WINTER 2026", color: ICE, line: "Only found this winter. Then it's gone.", hint: "Here until March 20.", art: [[ray(6, 50, 50, 6, 36, 0.5236), "s"], ...ring(6, 24, 0.5236, (x, y, t) => [[`M${x} ${y}L${x + Math.cos(t + 0.8) * 12} ${y + Math.sin(t + 0.8) * 12}M${x} ${y}L${x + Math.cos(t - 0.8) * 12} ${y + Math.sin(t - 0.8) * 12}`, "s"]]), ...ring(6, 40, 0.5236, (x, y) => [[c(x, y, 6), "w"]]), [poly(Array.from({ length: 6 }, (_, i) => [50 + Math.cos(i * 1.0472) * 9, 50 + Math.sin(i * 1.0472) * 9])), "k"]] },
].map((k, i) => ({ ...k, no: i + 1 }));
export const TOTAL = CARDS.length;
