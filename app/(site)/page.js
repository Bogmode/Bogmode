import Link from "next/link";
import OpsStage from "@/components/OpsStage";
import BuildWall from "@/components/BuildWall";
import NewsList from "@/components/NewsList";
import TotemMark from "@/components/TotemMark";
import { SPRINT_LIVE } from "@/lib/flags.mjs";
import { getSite, getProjects, getNews, getDivisions } from "@/lib/content";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [site, projects, news, divisions] = await Promise.all([getSite(), getProjects(), getNews(), getDivisions()]);

  return (
    <>
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1>{site.headline}</h1>
          <div>
            <p className="lede">{site.lede}</p>
            <div className="hero-actions">
              <Link href="#work" className="action primary">SEE THE WORK</Link>
              {SPRINT_LIVE ? <Link href="/sprint" className="action secondary">AGENT SETUP SPRINT</Link> : <Link href="/contact" className="action secondary">SEND A NOTE</Link>}
            </div>
          </div>
        </div>
        <OpsStage />
      </header>

      <section id="work">
        <div className="big-head">
          <h2>Built because I wanted it to exist.</h2>
          <p>Simulators, explorers and toys from my own workshop. Open any of them. <Link href="/systems">All work</Link></p>
        </div>
        <BuildWall projects={projects} />
      </section>

      {SPRINT_LIVE && <section className="sprint-band">
        <div className="sprint-band-in">
          <h2>One workflow. Two weeks. One fixed price.</h2>
          <div>
            <p>The Agent Setup Sprint takes one repeating process off your team and leaves you with an agent that flags what needs a person.</p>
            <Link href="/sprint" className="action primary">HOW THE SPRINT WORKS</Link>
          </div>
        </div>
      </section>}

      <section id="divisions">
        <div className="big-head"><h2>One studio, five divisions.</h2></div>
        <div className="division-strip">
          {divisions.map((d) => (
            <Link key={d.slug} href={`/divisions/${d.slug}`} className="panel division-tile">
              <TotemMark totem={d.totem} size={56} />
              <strong>{d.name}</strong>
              <span className="division-tag">{d.tagline}</span>
            </Link>
          ))}
        </div>
      </section>

      {news.length > 0 && (
        <section id="news">
          <div className="big-head"><h2>Latest from the workshop.</h2><p><Link href="/news">All news</Link></p></div>
          <NewsList posts={news.slice(0, 3)} />
        </section>
      )}

      <section className="home-personal">
        <div><h2>Everything, all at once.</h2><p>Business and technology. Cameras and communities. One thread runs through all of it: I like making things happen.</p><Link href="/about" className="tag-link">MEET BOGDAN</Link></div>
        <div className="home-invitation"><h3>Have something in mind?</h3><p>A workflow that eats your week, or an idea you want to exist. Send a note and I will reply personally.</p><Link href="/contact" className="action secondary">SEND A NOTE</Link></div>
      </section>
    </>
  );
}
