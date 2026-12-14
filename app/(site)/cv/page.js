import Crosshair from "@/components/Crosshair";
import Rise from "@/components/Rise";
import CvExplorer from "@/components/CvExplorer";
import cv from "@/content/resume.json";
import engine from "@/content/engine.json";
import { getSystems } from "@/lib/content";

export const metadata = {
  title: "CV — БОГMODE",
  description: "Bogdan Tkachuk: marketing systems and AI operations. Read the résumé as the role you're hiring for.",
  alternates: { canonical: "/cv" },
};

export default async function CvPage() {
  const systems = await getSystems();
  const proofTitles = Object.fromEntries(systems.map((s) => [s.slug, s.title]));
  const roles = engine.roles.map(({ id, label }) => ({ id, label }));
  return (
    <section>
      <Rise mode="mount">
        <div className="sec-head">
          <span className="xh"><Crosshair size={16} /></span>
          <h1 className="page-title">{cv.name}</h1>
          <span className="tag">CV</span>
        </div>
      </Rise>
      <Rise mode="mount" delay={80}>
        <CvExplorer cv={cv} roles={roles} proofTitles={proofTitles} pdf="/cv/Bogdan-Tkachuk-CV.pdf" />
      </Rise>
    </section>
  );
}
