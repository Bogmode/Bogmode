const nextConfig = {
  // The dynamic contact route reads its Keystatic content at runtime.
  outputFileTracingIncludes: {
    "/contact": ["./content/site.json"],
  },
  // Human Fuel is a static site on GitHub Pages (Bogmode/human-fuel), served here at /fuel.
  async rewrites() { return [
    // ProvenSky planner, lite build (Bogmode/drone-sim: planner-app `npm run build:lite`), static in public/planner.
    { source: "/planner", destination: "/planner/index.html" },
    { source: "/fuel", destination: "https://bogmode.github.io/human-fuel/" },
    { source: "/fuel/:path*", destination: "https://bogmode.github.io/human-fuel/:path*" },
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
