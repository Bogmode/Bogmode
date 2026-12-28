import { pageMeta } from "@/lib/meta";
import Link from "next/link";
import Blueprint, { Note } from "@/components/Blueprint";
import Symbol from "@/components/Symbol";
import { SPRINT_LIVE } from "@/lib/flags.mjs";
import { getSite } from "@/lib/content";

export const metadata = pageMeta({ title: "About Bogdan Tkachuk", description: "I'm Bogdan Tkachuk. I run a crew of AI agents from Winnipeg and build a game, an app and a service around one idea: machines do the routine, a person makes the call.", path: "/about" });

const WORK = [
  ["/drone-shepherd", "Drone Shepherd", "The game. You run a crew of drones, and pushing harder is usually the wrong move."],
  ["/agents", "Agents", "The app. Every AI agent in one window. You see who's working and who's stuck."],
  ...(SPRINT_LIVE ? [["/sprint", "Agent Setup Sprint", "The service. I set up one agent in your business, and your team keeps the final say."]] : []),
];

export default async function AboutPage() {
  const site = await getSite();
  return (
    <div className="me">
      <header className="me-top">
        <div>
          <h1>I&apos;m the one person.</h1>
          {site.about.map((p) => <p className="lede" key={p}>{p}</p>)}
        </div>
        <figure>
          <Note arrow="down" tilt={-4}>me.</Note>
          <img src={site.portrait} width="960" height="1440" alt="Bogdan in orange-tinted glasses and a navy work jacket, leaning on a table" />
        </figure>
      </header>

      <section className="me-story">
        <h2>The same game, twice.</h2>
        <div>
          <p>In December I had two AI chats working on my game at the same time. Both did good work. A few days in I had two different games, and both were called version four.</p>
          <p>Neither one had made a mistake. They just couldn&apos;t see each other, and I wasn&apos;t looking.</p>
          <p>So now I build things that show me what the crew is doing, and stop when they need me.</p>
        </div>
      </section>

      <section className="me-shape">
        <div className="fleet-in">
          <Symbol />
          <div>
            <h2>It takes the shape of the job.</h2>
            <p>A game, an app, a service. The machines do the routine part. A person makes the call.</p>
            <ul>{WORK.map(([href, name, line]) => <li key={href}><Link href={href}><h3>{name}</h3><p>{line}</p><span aria-hidden="true">→</span></Link></li>)}</ul>
          </div>
        </div>
      </section>

      <section className="me-end bp-host">
        <Blueprint kind="drone" notes="name" className="at-right" />
        <div>
          <h2>The name</h2>
          <p>Bogdan starts with <span lang="uk">Бог</span>. Look it up.</p>
        </div>
        <div>
          <p>Got an idea or a problem? I reply to everything.</p>
          <div className="hero-actions"><Link className="action primary" href="/contact">SEND A NOTE</Link></div>
          <p className="me-links">{site.links?.linkedin && <a href={site.links.linkedin}>LinkedIn</a>}{site.instagramUrl && <a href={site.instagramUrl}>Instagram</a>}</p>
        </div>
      </section>
    </div>
  );
}
