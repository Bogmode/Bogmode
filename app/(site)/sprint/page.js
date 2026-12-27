import { pageMeta, share } from "@/lib/meta";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SPRINT_LIVE, SPRINT_PRICE as PRICE, FIRST_CLIENT } from "@/lib/flags.mjs";
import WorkflowEstimator from "@/components/WorkflowEstimator";
import Blueprint, { Note } from "@/components/Blueprint";
import Alive from "@/components/Alive";

const DESC = `One repeating workflow, automated with an AI agent and human review, in two weeks for a fixed ${PRICE}. For Canadian small and mid-size businesses.`;

export const metadata = pageMeta({ title: "Agent Setup Sprint, one workflow automated in two weeks", description: DESC, path: "/sprint", image: share("sprint", "Agent Setup Sprint. One workflow. Two weeks. One fixed price.") });


const DAYS = [
  ["Start of week 1", "Map it", "You walk me through it. I write down the steps, rules and exceptions."],
  ["Rest of week 1", "Build it", "I build the agent on your real examples and connect it to your tools."],
  ["Week 2", "Run it side by side", "It works next to your team. We fix what it gets wrong."],
  ["End of week 2", "Hand it over", "You get the running agent, a guide and a walkthrough."],
];

const BRIEF = "/contact?brief=Workflow%3A%20%0AHow%20often%3A%20%0ATools%20we%20use%3A%20%0AWhat%20goes%20wrong%20today%3A%20%0A";

const AREAS = [
  ["INBOX", ["reading the new ones", "sorting by who it's for", "drafting a reply"]],
  ["QUOTES", ["pulling the price list", "writing it up", "ready to send"]],
  ["INVOICES", ["matching it to the order", "adds up", "filed"]],
  ["CRM", ["finding the last note", "updating the record", "setting a reminder"]],
  ["DOCUMENTS", ["opening the scan", "copying out the fields", "saved"]],
  ["REPORTS", ["collecting the week", "checking the totals", "on your desk"]],
];

const FAQ = [
  ["What does it cost?", PRICE ? `${PRICE} for one workflow. The price is fixed before work starts.${FIRST_CLIENT ? ` My first client pays ${FIRST_CLIENT}, in return for a testimonial and real numbers.` : ""}` : "One fixed price for one workflow. You get the number in writing after the first call, before any work starts."],
  ["What if the agent gets something wrong?", "It will meet cases it has not seen. That is why anything outside your rules stops and waits for a person instead of going out."],
  ["Do we need to change our software?", "Usually not. I start with the inbox, spreadsheet, CRM or accounting tool you use now. If a tool cannot be connected, I tell you on the first call."],
  ["When do we talk?", "Evenings after 4:30 or weekends, Central Time. I run sprints outside my day job, so I take one at a time. Between calls you get written updates."],
  ["What happens after two weeks?", "You can run it yourself, or keep me on monthly to watch it, fix it and extend it. That part is optional."],
];

const JSON_LD = {
  "@context": "https://schema.org", "@type": "Service", name: "Agent Setup Sprint", description: DESC,
  url: "https://bogmode.ca/sprint", areaServed: { "@type": "Country", name: "Canada" }, serviceType: "Workflow automation", provider: { "@id": "https://bogmode.ca/#studio" },
};

export default function SprintPage() {
  if (!SPRINT_LIVE) notFound();
  return (
    <div className="sprint">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <header className="ops-hero">
        <div className="ops-hero-copy">
          <h1>Agent Setup Sprint</h1>
          <div>
            <p className="lede">One workflow. Two weeks. {PRICE}, fixed. The agent does the routine part and stops when it needs a person.</p>
            {FIRST_CLIENT && <p className="first-client">First client: {FIRST_CLIENT}, in return for a testimonial and real numbers.</p>}
            <div className="hero-actions"><Link href={BRIEF} className="action primary">TELL ME ABOUT YOUR WORKFLOW</Link></div>
          </div>
        </div>
        <Alive areas={AREAS} />
      </header>

      <section className="sprint-est" aria-labelledby="est-h">
        <h2 id="est-h">What does it cost you now?</h2>
        <Note className="light est-note" tilt={-3}>be honest.</Note>
        <WorkflowEstimator />
      </section>

      <section>
        <div className="big-head"><h2>Two weeks</h2><p><Note arrow="down" tilt={-2}>the real test is week two.</Note></p></div>
        <ol className="days">{DAYS.map(([when, name, body]) => <li key={when}><span>{when}</span><h3>{name}</h3><p>{body}</p></li>)}</ol>
      </section>

      <section className="fit-split bp-host">
        <Blueprint kind="gears" className="at-right" />
        <div>
          <h2>Good fit</h2>
          <ul><li>It happens every week and follows rules</li><li>It lives in email, documents, spreadsheets or a CRM</li><li>One person owns it</li></ul>
        </div>
        <div>
          <h2>Not a fit</h2>
          <ul><li>The rules change every time</li><li>A mistake could hurt someone or break the law, and nobody can review it</li><li>You need a whole new software platform</li></ul>
        </div>
      </section>

      <section>
        <div className="big-head"><h2>Questions</h2></div>
        <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        <Link href={BRIEF} className="action primary sprint-end">TELL ME ABOUT YOUR WORKFLOW</Link>
      </section>
    </div>
  );
}
