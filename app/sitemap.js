import { SPRINT_LIVE } from "@/lib/flags.mjs";
import { getProjects, getNews, getDivisions } from "@/lib/content";

export default async function sitemap() {
  const [projects, news, divisions] = await Promise.all([getProjects(), getNews(), getDivisions()]);
  return ["", "/drone-shepherd", "/agents", ...(SPRINT_LIVE ? ["/sprint"] : []), "/about", "/contact", "/systems", "/playground", "/playground/gmail-outreach", "/feeds", "/privacy", "/terms", "/systems/upstreams", "/systems/fiend", "/systems/dronewashers", "/news", "/planner", "/scales", "/projects/relics", ...divisions.map((d) => `/divisions/${d.slug}`), ...projects.map((p) => `/work/${p.slug}`), ...news.map((n) => `/news/${n.slug}`)].map(path => ({ url: "https://bogmode.ca" + path }));
}
