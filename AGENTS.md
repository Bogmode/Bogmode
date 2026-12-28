<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# bogmode.ca — rules for agents (Claude, Codex)

**What this is:** БОГMODE, Bogdan Tkachuk's studio site. Next.js (app router) + Keystatic (content in `content/`) + three.js, deployed on Vercel from `main`.

**Look & feel — keep it coherent**
- Six skins (`components/SkinProvider.js`, CSS `.bm[data-skin=…]` in `app/globals.css`): asiimov, verdant, vulcan, manticore, donatello, mono. A skin changes the accent and the totem animal (`components/totems.js`), never the base. Drone Shepherd is verdant, Agents and Sprint are vulcan.
- Blueprint drawings (`Blueprint`) are background texture behind real content, never their own section. Handwriting (`Note`) points at real things, sparingly. Handwritten notes on the drawings (`NOTES` in `Blueprint.js`) are written as you scroll: a few words each, only in empty room, never over text. Check them at 1280, 1440, 1728 and 390 px.
- Body copy is Geologica 300 and short. Leave space empty.
- One grid: everything starts on the header's left edge, and two-column sections use the shared right column ("One grid" in `app/ops.css`). Don't set your own columns.
- Zero border-radius, mono labels in caps, crosshair/corner-bracket motifs, faint grid, film grain.
- The symbol is a triangle with a rotor on each corner and an animal inside. Metal and 3D once, on the About page (`components/Symbol.js`); flat everywhere else (`components/TriMark.js`): an eye inside in the header, the visitor's animal in the footer. Animal pieces live in `components/shards.js`. The triangle turns, what's inside stays upright; one full turn of the header mark gives its eye a soft pulse.
- Type: headings and the wordmark are Geologica 800–900 with `"SHRP" 100`. Mono (JetBrains Mono) is for labels only. Eight sizes, as `--t-*` variables in `app/ops.css`; don't add more.
- The wordmark is always `<GlitchMark />` (БОГMODE ⇄ GODMODE melt). Never hard-code "БОГMODE" as plain text in UI.
- Colours come from CSS variables (`--paper --panel --ink --muted --line --accent --accent-ink --glow`). No hard-coded colours in components except inside dark overlays.

**Adding something new**
- One big moment per page. Homepage: the drones. About: the metal symbol. Agents and Sprint: the particle hare.
- Motion needs a cause: a scroll, a drag, an agent working.
- Reuse the triangle, the animals, the drones, the particles or the blueprints. If an idea needs a new style, it doesn't go in.
- Something in, something out.

**Motion rules (non-negotiable)**
- Every animation pauses off-screen (IntersectionObserver) and in background tabs.
- `prefers-reduced-motion: reduce` → still frame / final state, no loops.
- Mobile: cap frame rate (15–20 fps for canvas/ASCII), DPR ≤ 1.5. The metal symbol is the one exception to the frame cap: it runs at the screen's refresh rate and lowers its resolution if frames run late.

**Content rules**
- Never render text that starts with "TODO" — `getProjects()` and `RichText` already filter it; keep it that way.
- Employer (day-job) work is never published here, even anonymized. Entries with `nda: true` are filtered out in `lib/content.js`; keep it that way.
- Copy is short, plain, first person.

**Workflow**
- Branch from `main`, open a PR, include desktop + mobile screenshots for any visual change.
- Check: `npm run build` passes; no console errors on `/`, `/drone-shepherd`, `/agents`, `/sprint`, `/about`, `/contact`.
- Log notable changes in `docs/devlog/` (Logseq outline format).
