import Image from "next/image";
import Link from "next/link";
import { STATUS_LABEL } from "./ProjectCard";

// Real screenshots of builds a visitor can open right now. Keep in step with public/shots.
export const SHOTS = {
  relics: { src: "/shots/relics.webp", alt: "A grinning gold sun against storm clouds" },
  "scales-of-existence": { src: "/shots/scales.webp", alt: "A gut ecosystem in 3D, with bacteria and other microbes drifting inside" },
  "multi-drone-mission-planner": { src: "/shots/planner.webp", alt: "A drone route crossing controlled airspace with a pre-flight check panel" },
  "the-way-things-work": { src: "/shots/plates.webp", alt: "A 3D cutaway of a machine with labelled parts" },
};

export default function BuildWall({ projects }) {
  const shown = Object.keys(SHOTS).map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
  return (
    <div className="build-wall">
      {shown.map((p, i) => (
        <Link key={p.slug} href={`/work/${p.slug}`} className="build">
          <span className="build-shot">
            <Image src={SHOTS[p.slug].src} alt={SHOTS[p.slug].alt} fill sizes={i % 3 === 0 ? "(max-width: 820px) 100vw, 760px" : "(max-width: 820px) 100vw, 500px"} />
          </span>
          <span className="build-line">
            <strong>{p.title}</strong>
            <em>{STATUS_LABEL[p.status] || p.status}</em>
          </span>
          <span className="build-sum">{p.summary}</span>
        </Link>
      ))}
    </div>
  );
}
