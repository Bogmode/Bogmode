import { pageMeta, share } from "@/lib/meta";
import Link from "next/link";
import Lines from "@/components/Lines";
import Blueprint from "@/components/Blueprint";
import { AGENT_JOBS } from "@/lib/agentJobs";
import AgentBuild from "@/components/AgentBuild";
import Alive from "@/components/Alive";
import { SPRINT_LIVE } from "@/lib/flags.mjs";

const DESC = "One window for every AI agent on your Mac. Send the work, watch it run, stop it when you need to. A desktop app by Bogdan Tkachuk.";
const ASK = "I'd like early access to Agents.\nAgents I use now: \nWhat I use them for: \n";

export const metadata = pageMeta({ title: "Agents, one window for your AI agents", description: DESC, path: "/agents", image: share("agents", "The Agents page. See every agent. Step in when it matters.") });

const JSON_LD = {
  "@context": "https://schema.org", "@type": "SoftwareApplication", name: "БОГMODE Agents", description: DESC, url: "https://bogmode.ca/agents",
  applicationCategory: "BusinessApplication", operatingSystem: "macOS", author: { "@id": "https://bogmode.ca/#bogdan" }, publisher: { "@id": "https://bogmode.ca/#studio" },
};

export default function AgentsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1><Lines>See every agent. Step in when it matters.</Lines></h1>
          <div>
            <p className="lede">One window for every AI agent on your Mac.</p>
            <div className="hero-actions"><Link href={`/contact?brief=${encodeURIComponent(ASK)}`} className="action primary">ASK FOR EARLY ACCESS</Link></div>
          </div>
        </div>
        <Alive areas={AGENT_JOBS} />
      </header>

      <div className="bp-host">
        <Blueprint kind="gears" notes="check" className="at-right" />
        <section className="ab-section">
          <h2><Lines>They build. You decide.</Lines></h2>
          <AgentBuild />
        </section>
        <section className="facts">
          <div><h2>Send</h2><p>Give a task to one agent, or to all of them at once.</p></div>
          <div><h2>Watch</h2><p>See what's running, what's done and what failed. Stop any run.</p></div>
          <div><h2>Check</h2><p>One agent builds. Another reviews the work.</p></div>
        </section>
        <section>
          <p className="quiet-end">It's an early build that runs on my own Mac today.</p>
          {SPRINT_LIVE && <Link href="/sprint" className="action secondary">OR HAVE ME SET ONE UP FOR YOU</Link>}
        </section>
      </div>
    </>
  );
}
