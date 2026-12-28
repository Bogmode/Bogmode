import { pageMeta, share } from "@/lib/meta";
import Image from "next/image";
import Link from "next/link";
import Blueprint from "@/components/Blueprint";
import ThermalReveal from "@/components/ThermalReveal";
import Give from "@/components/deck/Give";
import TotemSwarm from "@/components/TotemSwarm";

const DESC = "Drone Shepherd is a game about running drones on a farm. The drones herd the sheep. You shepherd the drones. In development in Winnipeg.";
const ART = "/images/news/drone-shepherd-is-coming";

export const metadata = pageMeta({ title: "Drone Shepherd, a drone herding game", description: DESC, path: "/drone-shepherd", image: share("drone-shepherd", "Two drones over a flock of sheep at sunset, with a red barn in the distance") });

const JSON_LD = {
  "@context": "https://schema.org", "@type": "VideoGame", name: "Drone Shepherd", description: DESC, url: "https://bogmode.ca/drone-shepherd",
  image: "https://bogmode.ca/images/share/drone-shepherd.jpg", genre: "Simulation", author: { "@id": "https://bogmode.ca/#bogdan" }, publisher: { "@id": "https://bogmode.ca/#studio" },
};

export default function DroneShepherdPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1>Drone Shepherd</h1>
          <div>
            <p className="lede">The drones herd the flock. You shepherd the drones.</p>
            <div className="hero-actions"><Link href="/news/you-agree-with-a-bison" className="action primary">FOLLOW THE BUILD</Link></div>
          </div>
        </div>
        <div className="game-shot"><Image src={`${ART}/cover.webp`} alt="Two drones over a flock of sheep at sunset, with a red barn in the distance" fill data-parallax="-0.05" priority sizes="100vw" /><ThermalReveal src={`${ART}/thermal.webp`} width={1200} height={630} /></div>
      </header>

      <div className="bp-host">
        <Blueprint kind="field" notes="flock" className="at-wide" />
        <section className="facts">
          <div><h2>Herd</h2><p>Bring the flock home before the light goes.</p></div>
          <div><h2>Run the crew</h2><p>Pick the way, send the drones, sort out the trouble.</p></div>
          <div><h2>Fly</h2><p>Or take the controls and do it yourself.</p></div>
        </section>

      <section className="shots" aria-label="Screenshots from the prototype">
        <figure><div><Image src={`${ART}/crew.webp`} alt="Six drones and a van beside a hay field, each drone labelled with its trade" fill data-parallax="-0.05" sizes="(max-width: 820px) 100vw, 640px" /></div><figcaption>Hay to cut before the rain.</figcaption></figure>
        <figure><div><Give id="herring" label="Tap the herring"><Image src={`${ART}/coast.webp`} alt="Four drones over dark water, steering a school of herring past rocks" fill data-parallax="-0.05" sizes="(max-width: 820px) 100vw, 640px" /></Give></div><figcaption>Herring to steer across a bay.</figcaption></figure>
      </section>

      <section>
        <p className="quiet-end">It's an early prototype. These shots are from the build, and a lot will still change.</p>
        <TotemSwarm />
      </section>
      </div>
    </>
  );
}
