import Image from "next/image";
import Link from "next/link";
import Blueprint, { Note } from "@/components/Blueprint";
import NewsList from "@/components/NewsList";
import TotemSwarm from "@/components/TotemSwarm";
import { SPRINT_LIVE } from "@/lib/flags.mjs";
import { getSite, getNews } from "@/lib/content";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [site, news] = await Promise.all([getSite(), getNews()]);
  return (
    <>
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1>{site.headline}</h1>
          <div>
            <p className="lede">{site.lede}</p>
            <Note arrow="down" className="hero-note-hand">poke it.</Note>
          </div>
        </div>
        <TotemSwarm tour />
      </header>

      <section className="doors" id="work">
        <Link href="/drone-shepherd" className="door" style={{ "--door": "#35C46A" }}>
          <div className="door-art"><Image src="/images/news/drone-shepherd-is-coming/cover.webp" alt="Two drones over a flock of sheep at sunset" fill data-parallax="-0.05" sizes="(max-width: 820px) 100vw, 640px" /><Note at={["8%", "80%"]} on={["6%", "78%"]} className="light">you run these.</Note></div>
          <h2>Drone Shepherd</h2>
          <p>The game. Drones herd the flock, you run the drones.</p>
        </Link>
        <Link href="/agents" className="door" style={{ "--door": "#05B6CB" }}>
          <div className="door-art"><Blueprint kind="hare"><Note at={["60%", "6%"]} arrow="left" tilt={-4}>all ears.</Note></Blueprint></div>
          <h2>Agents</h2>
          <p>The app. Every AI agent you use, in one window.</p>
        </Link>
      </section>

      {SPRINT_LIVE && (
        <section className="sprint-band">
          <div className="sprint-band-in">
            <h2>Want an agent in your business?</h2>
            <div>
              <p>One workflow. Two weeks. One fixed price.</p>
              <Link href="/sprint" className="action primary">SEE THE SPRINT</Link>
              <p className="band-note"><Note className="ink" tilt={-2}>i take one at a time.</Note></p>
            </div>
          </div>
        </section>
      )}

      {news.length > 0 && (
        <section id="news">
          <div className="big-head"><h2>Latest</h2><p><Link href="/news">All news</Link></p></div>
          <NewsList posts={news.slice(0, 2)} />
        </section>
      )}

      <section className="sheet">
        <Blueprint kind="drone">
          <Note at={["43%", "8%"]} on={["52%", "3%"]} arrow="left">spins.</Note>
          <Note at={["70%", "90%"]} on={["40%", "93%"]} tilt={-2}>that's it.</Note>
        </Blueprint>
      </section>
    </>
  );
}
