"use client";
import Link from "next/link";
import { useState } from "react";

const KINDS = ["Inbox triage", "Quotes and orders", "Invoice checks", "CRM follow-up", "Documents into records", "Weekly reporting"];

// Plain arithmetic on the visitor's own numbers. It estimates time spent today, not time saved.
export default function WorkflowEstimator() {
  const [kind, setKind] = useState(KINDS[0]);
  const [times, setTimes] = useState(40);
  const [mins, setMins] = useState(6);
  const weekly = (times * mins) / 60;
  const yearly = Math.round(weekly * 50);
  const brief = `Workflow: ${kind}\nHow often: about ${times} times a week, ${mins} minutes each (roughly ${yearly} hours a year)\nTools we use: \nWhat goes wrong today: \n`;

  return (
    <div className="est">
      <fieldset className="est-kinds">
        <legend>Which workflow?</legend>
        {KINDS.map((k) => (
          <label key={k}><input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} /><span>{k}</span></label>
        ))}
      </fieldset>
      <div className="est-dials">
        <label><span>Times a week <b>{times}</b></span><input type="range" min="5" max="300" step="5" value={times} onChange={(e) => setTimes(+e.target.value)} /></label>
        <label><span>Minutes each time <b>{mins}</b></span><input type="range" min="1" max="60" value={mins} onChange={(e) => setMins(+e.target.value)} /></label>
      </div>
      <div className="est-out">
        <p aria-live="polite"><strong>{yearly.toLocaleString("en-CA")} hours a year</strong> on this one workflow, at 50 working weeks.</p>
        <Link className="action primary" href={`/contact?brief=${encodeURIComponent(brief)}`}>SEND ME THIS WORKFLOW</Link>
      </div>
    </div>
  );
}
