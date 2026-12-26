import Image from "next/image";
import Link from "next/link";
import Blueprint, { Note } from "@/components/Blueprint";
import TotemSwarm from "@/components/TotemSwarm";

const DESC = "A game about running drones. They herd the flock, you shepherd the drones.";
const ART = "/images/news/drone-shepherd-is-coming";

export const metadata = {
  title: "Drone Shepherd · БОГMODE",
  description: DESC,
  alternates: { canonical: "/drone-shepherd" },
  openGraph: { title: "Drone Shepherd", description: DESC, url: "/drone-shepherd", images: [`${ART}/cover.webp`] },
};

export default function DroneShepherdPage() {
  return (
    <>
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1>Drone Shepherd</h1>
          <div>
            <p className="lede">The drones herd the flock. You shepherd the drones.</p>
            <div className="hero-actions"><Link href="/news/drone-shepherd-is-coming" className="action primary">FOLLOW THE BUILD</Link></div>
          </div>
        </div>
        <div className="game-shot"><Image src={`${ART}/cover.webp`} alt="Two drones over a flock of sheep at sunset, with a red barn in the distance" fill data-parallax="-0.05" priority sizes="100vw" /></div>
      </header>

      <section className="facts">
        <div><h2>Herd</h2><p>Bring the flock home before the light goes.</p></div>
        <div><h2>Run the crew</h2><p>Pick the way, send the drones, sort out the trouble.</p></div>
        <div><h2>Fly</h2><p>Or take the controls and do it yourself.</p></div>
      </section>

      <section className="sheet">
        <Blueprint kind="field">
          <Note at={["39%", "-4%"]} on={["40%", "0%"]} arrow="down">the flock.</Note>
          <Note at={["9%", "12%"]} arrow="right" tilt={-4} className="only-desk">your crew.</Note>
          <Note at={["36%", "90%"]} arrow="left" tilt={-4} className="only-phone">your crew.</Note>
          <Note at={["86%", "78%"]} arrow="up" tilt={2} className="only-desk">home.</Note>
        </Blueprint>
      </section>

      <section className="shots" aria-label="Screenshots from the prototype">
        <figure><div><Image src={`${ART}/crew.webp`} alt="Six drones and a van beside a hay field, each drone labelled with its trade" fill data-parallax="-0.05" sizes="(max-width: 820px) 100vw, 640px" /></div><figcaption>Hay to cut before the rain.</figcaption></figure>
        <figure><div><Image src={`${ART}/coast.webp`} alt="Four drones over dark water, steering a school of herring past rocks" fill data-parallax="-0.05" sizes="(max-width: 820px) 100vw, 640px" /></div><figcaption>Herring to steer across a bay.</figcaption></figure>
      </section>

      <section>
        <p className="quiet-end">It's an early prototype. These shots are from the build, and a lot will still change.</p>
        <p className="hand-line"><Note>not done yet.</Note></p>
        <TotemSwarm />
      </section>
    </>
  );
}
