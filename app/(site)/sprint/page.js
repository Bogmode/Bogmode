import Link from "next/link";
import { notFound } from "next/navigation";
import { SPRINT_LIVE } from "@/lib/flags.mjs";
import WorkflowEstimator from "@/components/WorkflowEstimator";
import Image from "next/image";
import { SHOTS } from "@/components/BuildWall";

const DESC = "One repeating workflow, automated with an AI agent and human review, in two weeks for one fixed price. For Canadian small and mid-size businesses.";

export const metadata = {
  title: "Agent Setup Sprint — БОГMODE",
  description: DESC,
  alternates: { canonical: "/sprint" },
  openGraph: { title: "Agent Setup Sprint", description: DESC, url: "/sprint", images: ["/opengraph-image.png"] },
};

// Set this once the price is decided, e.g. "$3,500 CAD". Until then the page says how the price is set.
const PRICE = null;

const DAYS = [
  ["Start of week 1", "Map it", "You walk me through the workflow as it really happens. I write down the steps, the rules and the exceptions."],
  ["Rest of week 1", "Build it", "I build the agent on real examples from your business and connect it to the tools you already use."],
  ["Week 2", "Run it side by side", "The agent works next to your team. We compare results and fix what it gets wrong."],
  ["End of week 2", "Hand it over", "Your team gets the running agent, a short guide and a walkthrough."],
];

const FAQ = [
  ["What does it cost?", PRICE ? `${PRICE} for one workflow. The price is fixed before work starts.` : "One fixed price for one workflow. You get the number in writing after the first call, before any work starts."],
  ["What if the agent gets something wrong?", "It will meet cases it has not seen. That is why anything outside your rules stops and waits for a person instead of going out."],
  ["Do we need to change our software?", "Usually not. I start with the inbox, spreadsheet, CRM or accounting tool you use now. If a tool cannot be connected, I tell you on the first call."],
  ["When do we talk?", "Evenings after 4:30 or weekends, Central Time. I run sprints outside my day job, so I take one at a time. Between calls you get written updates."],
  ["What happens after two weeks?", "You can run it yourself, or keep me on monthly to watch it, fix it and extend it. That part is optional."],
];

const JSON_LD = {
  "@context": "https://schema.org", "@type": "Service", name: "Agent Setup Sprint", description: DESC,
  url: "https://bogmode.ca/sprint", areaServed: { "@type": "Country", name: "Canada" }, provider: { "@id": "https://bogmode.ca/#bogdan" },
};

export default function SprintPage() {
  if (!SPRINT_LIVE) notFound();
  return (
    <div className="sprint">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <header className="sprint-hero">
        <h1>Agent Setup Sprint</h1>
        <p className="lede">I take one repeating workflow off your team. Two weeks, one fixed price. The agent does the routine part and stops when something needs a person.</p>
      </header>

      <section className="sprint-est" aria-labelledby="est-h">
        <h2 id="est-h">What is that workflow costing you now?</h2>
        <WorkflowEstimator />
      </section>

      <section>
        <div className="big-head"><h2>Two weeks, start to finish</h2></div>
        <ol className="days">{DAYS.map(([when, name, body]) => <li key={when}><span>{when}</span><h3>{name}</h3><p>{body}</p></li>)}</ol>
      </section>

      <section className="fit-split">
        <div>
          <h2>Good fit</h2>
          <ul><li>It happens every week and follows rules someone can explain</li><li>It lives in email, documents, spreadsheets or a CRM</li><li>One person owns it and can answer questions during the sprint</li></ul>
        </div>
        <div>
          <h2>Not a fit</h2>
          <ul><li>The rules change every time</li><li>A mistake could hurt someone or break the law, and nobody can review it</li><li>You need a whole new software platform</li></ul>
        </div>
      </section>

      <section className="same-idea">
        <Link href="/work/multi-drone-mission-planner" className="build-shot"><Image src={SHOTS["multi-drone-mission-planner"].src} alt={SHOTS["multi-drone-mission-planner"].alt} fill sizes="(max-width: 820px) 100vw, 640px" /></Link>
        <div>
          <h2>The same idea, on a drone map</h2>
          <p>My mission planner checks every route against Canadian drone rules. When a flight needs authorization, it stops, says why and shows what would clear it. The Sprint brings that pattern to your workflow: check the rules, flag the exception, leave the call to a person.</p>
          <p><Link href="/work/multi-drone-mission-planner">See the planner prototype</Link></p>
        </div>
      </section>

      <section>
        <div className="big-head"><h2>Cost, risk and what comes after</h2></div>
        <dl className="faq">{FAQ.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
        <Link href="/contact?brief=Workflow%3A%20%0AHow%20often%3A%20%0ATools%20we%20use%3A%20%0AWhat%20goes%20wrong%20today%3A%20%0A" className="action primary sprint-end">TELL ME ABOUT YOUR WORKFLOW</Link>
      </section>
    </div>
  );
}
