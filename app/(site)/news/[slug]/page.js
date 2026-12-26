import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crosshair from "@/components/Crosshair";
import Rise from "@/components/Rise";
import Scramble from "@/components/Scramble";
import NumberRain from "@/components/NumberRain";
import RichText from "@/components/RichText";
import ProjectIdentity from "@/components/ProjectIdentity";
import { formatDate } from "@/components/NewsList";
import { getNews, getNewsPost } from "@/lib/content";

export async function generateStaticParams() {
  const posts = await getNews();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getNewsPost(slug);
  return p ? { title: `${p.title} — БОГMODE`, description: p.summary, alternates: { canonical: `/news/${slug}` }, openGraph: { title: `${p.title} — БОГMODE`, description: p.summary, url: `/news/${slug}`, images: [p.cover || "/opengraph-image.png"] }, twitter: { card: "summary_large_image", title: `${p.title} — БОГMODE`, description: p.summary, images: [p.cover || "/opengraph-image.png"] } } : { title: "БОГMODE" };
}

export default async function NewsPost({ params }) {
  const { slug } = await params;
  const p = await getNewsPost(slug);
  if (!p) notFound();
  return (
    <article className="detail">
      <NumberRain />
      <Rise mode="mount">
        <Link href="/drone-shepherd" className="back">← DRONE SHEPHERD</Link>
        <div className="eyebrow"><Crosshair size={13} /> {formatDate(p.date)}</div>
      </Rise>
      <Rise mode="mount" delay={90}>
        <h1><Scramble text={p.title} /></h1>
        <p className="lede">{p.summary}</p>
      </Rise>
      {p.cover && <Rise mode="mount" delay={130}><div className="news-cover"><Image src={p.cover} alt={p.coverAlt || ""} fill priority sizes="(max-width: 940px) 100vw, 900px" /></div></Rise>}
      {!p.cover && p.art && <Rise mode="mount" delay={130}><ProjectIdentity kind={p.art} banner /></Rise>}
      <Rise mode="mount" delay={160}><RichText node={p.body} /></Rise>
    </article>
  );
}
