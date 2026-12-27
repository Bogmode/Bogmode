import Image from "next/image";
import Link from "next/link";
import Lines from "@/components/Lines";
import Alive from "@/components/Alive";
import Blueprint, { Note } from "@/components/Blueprint";
import Symbol from "@/components/Symbol";
import FleetStory from "@/components/FleetStory";
import { AGENT_JOBS } from "@/lib/agentJobs";
import { SPRINT_LIVE, SPRINT_PRICE } from "@/lib/flags.mjs";
import { getSite } from "@/lib/content";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const site = await getSite();
  return (
    <>
      <FleetStory headline={site.headline} lede={site.lede} />

      <section className="home-game bp-host" id="work">
        <Blueprint kind="field" className="at-wide" />
        <div className="split-head">
          <h2>Drone Shepherd</h2>
          <div><p>The drones herd the flock. You shepherd the drones.</p><Link href="/drone-shepherd" className="action primary">SEE THE GAME</Link></div>
        </div>
        <Link href="/drone-shepherd" className="home-shot">
          <Image src="/images/news/drone-shepherd-is-coming/cover.webp" alt="Two drones over a flock of sheep at sunset, with a red barn in the distance" fill data-parallax="-0.05" sizes="(max-width: 1320px) 100vw, 1264px" />
          <Note className="light">you run these.</Note>
        </Link>
      </section>

      <section className="home-agents">
        <div className="fleet-in">
          <div>
            <h2><Lines>See every agent. Step in when it matters.</Lines></h2>
            <p>One window for every AI agent on your Mac.</p>
            <Link href="/agents" className="action primary">SEE THE APP</Link>
          </div>
          <Alive areas={AGENT_JOBS} panel />
        </div>
      </section>

      {SPRINT_LIVE && (
        <section className="home-sprint">
          <div className="fleet-in">
            <div>
              <h2><Lines>One workflow. Two weeks. One fixed price.</Lines></h2>
              <p>{SPRINT_PRICE}. I set up an agent in your business. You decide the exceptions.</p>
              <Link href="/sprint" className="action primary">HOW THE SPRINT WORKS</Link>
              <Note className="ink" tilt={-2}>i take one at a time.</Note>
            </div>
            <div>
              <div className="week"><h3>Week one</h3><p>Map it. Build it on the tools you already use.</p></div>
              <div className="week"><h3>Week two</h3><p>Run it next to your team. Fix it. Hand it over.</p></div>
            </div>
          </div>
        </section>
      )}

      <section className="home-symbol">
        <div className="fleet-in">
          <Symbol />
          <div>
            <h2>It takes the shape of the job.</h2>
            <p>Every business runs its own way. I build around yours.</p>
            <Note className="light" tilt={-3}>spin it.</Note>
          </div>
        </div>
      </section>

      <section className="home-end bp-host">
        <Blueprint kind="gears" className="at-right" />
        <div className="split-head">
          <h2><Lines>I'm Bogdan. I build this in Winnipeg.</Lines></h2>
          <div><p>Got an idea or a problem? I reply to everything.</p><Link href="/contact" className="action primary">SEND A NOTE</Link></div>
        </div>
      </section>
    </>
  );
}
