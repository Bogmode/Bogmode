import { SPRINT_LIVE } from "./lib/flags.mjs";

const CLOSED = ["/systems", "/work", "/divisions", "/playground", "/feeds", "/fit", "/projects", "/project-previews", "/planner", "/scales", "/plates", "/fuel"];

const nextConfig = {
  // The dynamic contact route reads its Keystatic content at runtime.
  outputFileTracingIncludes: {
    "/contact": ["./content/site.json"],
  },
  // The site before the Dec 26, 2026 relaunch is closed: every old page goes home. The files stay in the repo.
  // To reopen one, take its path out of CLOSED (and put it back in the sitemap or a menu).
  async redirects() { return [
    ...CLOSED.flatMap((p) => [p, `${p}/:path*`]).map((source) => ({ source, destination: "/", permanent: false })),
    { source: "/news/:slug((?!(?:drone-shepherd-is-coming|you-agree-with-a-bison)$).+)", destination: "/", permanent: false },
    ...(SPRINT_LIVE ? [] : [{ source: "/sprint", destination: "/", permanent: false }]),
  ]; },
  async headers() { return [{ source: "/:path*", headers: [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ] }]; },
};
export default nextConfig;
