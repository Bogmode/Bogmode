"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import styles from "./CvExplorer.module.css";

const fmt = (ym) => {
  if (!ym) return "Present";
  const [y, m] = ym.split("-");
  return `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(m) - 1]} ${y}`;
};

function order(bullets, role) {
  const list = bullets.map((b, i) => ({ ...b, i, hit: !role || (b.roles || []).includes(role) }));
  if (!role) return list;
  return [...list.filter((b) => b.hit), ...list.filter((b) => !b.hit)];
}

export default function CvExplorer({ cv, roles, proofTitles, pdf }) {
  const [role, setRole] = useState(null);

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get("role");
    if (roles.some((x) => x.id === r)) setRole(r);
  }, [roles]);

  useEffect(() => {
    const qs = role ? `?role=${role}` : "";
    window.history.replaceState(null, "", `${window.location.pathname}${qs}`);
  }, [role]);

  const focus = role ? cv.roleFocus[role] : cv.summary;
  const builds = useMemo(() => order(cv.builds, role), [cv.builds, role]);

  return (
    <div className={styles.cv}>
      <header className={styles.head}>
        <div>
          <p className={styles.kicker}>{cv.headline.toUpperCase()} · {cv.location.toUpperCase()}</p>
          <p className={styles.summary}>{focus}</p>
        </div>
        <div className={styles.actions}>
          <a className="action primary" href={pdf} download>DOWNLOAD PDF →</a>
          <a className="action secondary" href={`https://${cv.linkedin}`}>LINKEDIN →</a>
          <Link className="action secondary" href="/contact">CONTACT →</Link>
        </div>
      </header>

      <div className={styles.switcher} role="group" aria-label="Show the résumé for a role">
        <span className={styles.label}>READ IT AS</span>
        <button className={!role ? styles.on : ""} onClick={() => setRole(null)} aria-pressed={!role}>EVERYTHING</button>
        {roles.map((r) => (
          <button key={r.id} className={role === r.id ? styles.on : ""} onClick={() => setRole(r.id)} aria-pressed={role === r.id}>
            {r.label.toUpperCase()}
          </button>
        ))}
      </div>

      <p className={styles.thread}>{cv.thread}</p>

      <ol className={styles.timeline}>
        {cv.experience.map((job) => (
          <li key={job.org + job.start} className={styles.job}>
            <div className={styles.rail}>
              <span className={styles.dates}>{fmt(job.start)} – {fmt(job.end)}</span>
              <span className={styles.stage}>{job.stage}</span>
            </div>
            <div className={styles.body}>
              <h2 className={styles.title}>{job.title}</h2>
              <p className={styles.org}>{job.org} · {job.place}</p>
              {job.intro && <p className={styles.intro}>{job.intro}</p>}
              <ul className={styles.bullets}>
                {order(job.bullets, role).map((b) => (
                  <li key={b.i} className={b.hit ? styles.hit : styles.dim}>
                    <span>{b.text}</span>
                    {b.proof && proofTitles[b.proof] && (
                      <Link className={styles.proof} href={`/systems/${b.proof}`}>PROOF: {proofTitles[b.proof]} →</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>

      <section className={styles.block}>
        <h2 className={styles.blockTitle}>Builds</h2>
        <ul className={styles.builds}>
          {builds.map((b) => (
            <li key={b.name} className={b.hit ? styles.hit : styles.dim}>
              <strong>{b.name}</strong>
              <span>{b.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.grid}>
        <div>
          <h2 className={styles.blockTitle}>Stack</h2>
          {cv.skills.map((s) => (
            <p key={s.group} className={styles.skill}><b>{s.group}</b> {s.items.join(" · ")}</p>
          ))}
        </div>
        <div>
          <h2 className={styles.blockTitle}>Education</h2>
          {cv.education.map((e) => (
            <p key={e.school} className={styles.skill}><b>{e.degree}</b> {e.school}, {fmt(e.end)}<br />{e.note}</p>
          ))}
          <h2 className={styles.blockTitle}>Certifications</h2>
          {cv.certifications.map((c) => (
            <p key={c.name} className={styles.skill}>{c.name}{c.issuer ? `, ${c.issuer}` : ""} · {fmt(c.date)}</p>
          ))}
          <h2 className={styles.blockTitle}>Languages</h2>
          <p className={styles.skill}>{cv.languages.join(" · ")}</p>
        </div>
      </section>
    </div>
  );
}
