import { SPRINT_LIVE } from "./lib/flags.mjs";

const nextConfig = {
  // The dynamic contact route reads its Keystatic content at runtime.
  outputFileTracingIncludes: {
    "/contact": ["./content/site.json"],
  },
  // Human Fuel is offline for now (Dec 2026). To restore: swap these redirects for rewrites of /fuel and /fuel/:path*
  // to https://bogmode.github.io/human-fuel/ and take "human-fuel" out of HIDDEN_PROJECTS in lib/content.js.
  async redirects() { return [
    ...(SPRINT_LIVE ? [] : [{ source: "/sprint", destination: "/", permanent: false }]),
    { source: "/fuel", destination: "/systems", permanent: false },
    { source: "/fuel/:path*", destination: "/systems", permanent: false },
    // Employer work and the fit engine that pointed to it, taken down Dec 2026.
    ...["/systems/nda", "/systems/ai-product-intelligence", "/systems/business-intelligence", "/systems/revenue-lifecycle-engine", "/work/label-ingestion-pipeline", "/work/claude-code-skill-library", "/fit"]
      .map((source) => ({ source, destination: "/systems", permanent: false })),
    { source: "/work/human-fuel", destination: "/systems", permanent: false },
  ]; },
  async rewrites() { return [
    // ProvenSky planner, lite build (Bogmode/drone-sim: planner-app `npm run build:lite`), static in public/planner.
    { source: "/planner", destination: "/planner/index.html" },
    // Scales of Existence is a self-contained static page in public/scales.
    { source: "/scales", destination: "/scales/index.html" },
    // The Way Things Work plates: self-contained static page in public/plates (source: Bogmode/the-way-things-work).
    { source: "/plates", destination: "/plates/index.html" },
  ]; },
  async headers() { return [{ source: "/:path*", headers: [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ] }]; },
};
export default nextConfig;
