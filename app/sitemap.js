import { SPRINT_LIVE } from "@/lib/flags.mjs";
import { getNews } from "@/lib/content";

export default async function sitemap() {
  const news = await getNews();
  return ["", "/drone-shepherd", "/agents", ...(SPRINT_LIVE ? ["/sprint"] : []), "/about", "/contact", "/deck", "/privacy", "/terms", ...news.map((n) => `/news/${n.slug}`)].map((path) => ({ url: "https://bogmode.ca" + path }));
}
