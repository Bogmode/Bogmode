import { SPRINT_LIVE } from "./lib/flags.mjs";

const nextConfig = {
  // The dynamic contact route reads its Keystatic content at runtime.
  outputFileTracingIncludes: {
    "/contact": ["./content/site.json"],
  },
  // Pages from before the Dec 26, 2026 relaunch answer 410 Gone from proxy.js.
  async redirects() { return [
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
