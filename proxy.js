import { NextResponse } from "next/server";

// Two jobs: keep the content editor off the live site, and answer 410 Gone for every page of the site before the Dec 26, 2026 relaunch,
// so search engines drop them for good. To reopen a page, take its path out of the matcher below (and put it back in the sitemap or a menu).
const OPEN_NEWS = ["drone-shepherd-is-coming", "you-agree-with-a-bison"];
const GONE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>This page is gone</title><link rel="icon" href="/icon.svg"><style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:start;gap:18px;padding:24px;background:#131317;color:#efefea;font:300 17px/1.5 system-ui,sans-serif}h1{margin:0;font-size:clamp(34px,6vw,60px);line-height:1;letter-spacing:-.03em}p{margin:0}a{color:#131317;background:#ff5a1f;padding:12px 18px;text-decoration:none;font-weight:600}</style></head><body><img src="/logo.svg" width="56" height="56" alt=""><h1>This page is gone.</h1><p>The old site is closed. The new one is here.</p><a href="/">Go to the homepage</a></body></html>`;

export function proxy(request) {
  const { pathname } = request.nextUrl;
  if (/^\/(api\/)?keystatic(\/|$)/.test(pathname)) return process.env.NODE_ENV === "production" ? new NextResponse(null, { status: 404 }) : NextResponse.next();
  if (pathname.startsWith("/news/") && OPEN_NEWS.includes(pathname.split("/")[2])) return NextResponse.next();
  return new NextResponse(GONE, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });
}

export const config = { matcher: [
  "/keystatic/:path*", "/api/keystatic/:path*", "/news/:slug+",
  "/systems/:path*", "/work/:path*", "/divisions/:path*", "/playground/:path*", "/feeds/:path*", "/fit/:path*",
  "/projects/:path*", "/project-previews/:path*", "/planner/:path*", "/scales/:path*", "/plates/:path*", "/fuel/:path*",
] };
