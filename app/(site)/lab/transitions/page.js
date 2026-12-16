import Crosshair from "@/components/Crosshair";
import Rise from "@/components/Rise";
import TransitionsLab from "@/components/TransitionsLab";

export const metadata = {
  title: "Transitions — БОГMODE",
  description: "Ten small interactions that make an interface feel built, not generated. All live.",
};

export default function TransitionsPage() {
  return (
    <section>
      <Rise mode="mount">
        <div className="sec-head">
          <span className="xh"><Crosshair size={16} /></span>
          <h1 className="page-title">Transitions</h1>
          <span className="tag">LAB / 10 LIVE</span>
        </div>
      </Rise>
      <Rise mode="mount" delay={80}>
        <p className="lede">Ten small interactions that make an interface feel built, not generated. AI tools skip them unless you ask. Each one runs live below, with mouse, touch or keyboard.</p>
      </Rise>
      <Rise mode="mount" delay={160}>
        <TransitionsLab />
      </Rise>
    </section>
  );
}
