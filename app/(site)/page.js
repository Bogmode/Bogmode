import Link from "next/link";
import OpsStage from "@/components/OpsStage";
import BuildWall from "@/components/BuildWall";
import NewsList from "@/components/NewsList";
import TotemMark from "@/components/TotemMark";
import { getSite, getSystems, getProjects, getNews, getDivisions } from "@/lib/content";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [site, systems, projects, news, divisions] = await Promise.all([getSite(), getSystems(), getProjects(), getNews(), getDivisions()]);
  const dayJob = systems.filter((s) => s.nda);

  return (
    <>
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1>{site.headline}</h1>
          <div>
            <p className="lede">{site.lede}</p>
            <div className="hero-actions">
              <Link href="#work" className="action primary">SEE THE WORK</Link>
              <Link href="/sprint" className="action secondary">AGENT SETUP SPRINT</Link>
            </div>
          </div>
        </div>
        <OpsStage />
      </header>

      <section id="work" className="proof">
        <div className="big-head">
          <h2>Built for a real business.</h2>
          <p>By day I run the systems behind a B2B ingredient company. Names and numbers are removed.</p>
        </div>
        <ul className="proof-list">
          {dayJob.map((s) => (
            <li key={s.slug}>
              <Link href={`/systems/${s.slug}`}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <span className={`status${s.status === "IN USE" ? " live" : ""}`}>{s.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="builds">
        <div className="big-head">
          <h2>Built because I wanted it to exist.</h2>
          <p>Simulators, explorers and toys from my own workshop. Open any of them. <Link href="/systems">All work</Link></p>
        </div>
        <BuildWall projects={projects} />
      </section>

      <section className="sprint-band">
        <div className="sprint-band-in">
          <h2>One workflow. Two weeks. One fixed price.</h2>
          <div>
            <p>The Agent Setup Sprint takes one repeating process off your team and leaves you with an agent that flags what needs a person.</p>
            <Link href="/sprint" className="action primary">HOW THE SPRINT WORKS</Link>
          </div>
        </div>
      </section>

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
        <div className="home-invitation"><h3>Looking at this for a specific role?</h3><p>Pick the role and the problems your team has. The fit engine pulls the most relevant work from this portfolio.</p><Link href="/fit" className="action secondary">MATCH THE WORK</Link></div>
      </section>
    </>
  );
}
