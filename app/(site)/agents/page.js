import Link from "next/link";
import Blueprint, { Note } from "@/components/Blueprint";
import Alive from "@/components/Alive";
import { SPRINT_LIVE } from "@/lib/flags.mjs";

const DESC = "One window for every AI agent on your Mac. Send the work, watch it run, stop it when you need to.";
const ASK = "I'd like early access to Agents.\nAgents I use now: \nWhat I use them for: \n";

const AREAS = [
  ["BUILDER", ["reading the repo", "writing the change", "done, passing it on"]],
  ["REVIEWER", ["reading the diff", "asking why", "looks right"]],
  ["TESTS", ["running the suite", "one failed", "fixed, running again"]],
  ["DOCS", ["reading what changed", "updating the guide", "saved"]],
  ["RESEARCH", ["opening sources", "comparing notes", "writing it down"]],
  ["CLEANUP", ["looking for old runs", "archiving", "all tidy"]],
];

export const metadata = {
  title: "Agents · БОГMODE",
  description: DESC,
  alternates: { canonical: "/agents" },
  openGraph: { title: "Agents", description: DESC, url: "/agents", images: ["/opengraph-image.png"] },
};

export default function AgentsPage() {
  return (
    <>
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1>See every agent. Step in when it matters.</h1>
          <div>
            <p className="lede">One window for every AI agent on your Mac.</p>
            <div className="hero-actions"><Link href={`/contact?brief=${encodeURIComponent(ASK)}`} className="action primary">ASK FOR EARLY ACCESS</Link></div>
          </div>
        </div>
        <Alive areas={AREAS} />
      </header>

      <section className="facts">
        <div><h2>Send</h2><p>Give a task to one agent, or to all of them at once.</p></div>
        <div><h2>Watch</h2><p>See what's running, what's done and what failed. Stop any run.</p></div>
        <div><h2>Check</h2><p>One agent builds. Another reviews the work.</p></div>
      </section>

      <section className="end-row">
        <div><p className="quiet-end">It's an early build that runs on my own Mac today.</p>
        {SPRINT_LIVE && <Link href="/sprint" className="action secondary">OR HAVE ME SET ONE UP FOR YOU</Link>}</div>
        <Blueprint kind="hare">
          <Note at={["62%", "4%"]} arrow="left">all ears.</Note>
          <Note at={["2%", "74%"]} on={["0%", "70%"]} arrow="right" tilt={-5}>ready to go.</Note>
        </Blueprint>
      </section>
    </>
  );
}
