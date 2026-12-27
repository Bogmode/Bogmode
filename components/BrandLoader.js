import { GlitchMarkAuto } from "./GlitchMark";

// On-brand loading screen: framed wordmark melting БОГMODE ⇄ GODMODE, scan line, ticking readout. CSS only.
export default function BrandLoader({ label = "LOADING" }) {
  return (
    <div className="brand-loader" role="status" aria-live="polite">
      <div className="brand-loader-frame" aria-hidden="true">
        <span className="bl-corner tl" /><span className="bl-corner tr" /><span className="bl-corner bl" /><span className="bl-corner br" />
        <span className="bl-scan" />
        <svg className="bl-tri" viewBox="-190 -190 380 380"><path d="M0 -164L142 82H-142Z" /></svg>
        <span className="bl-word"><GlitchMarkAuto /></span>
      </div>
      <span className="bl-label">{label}<span className="bl-dots" aria-hidden="true" /></span>
    </div>
  );
}
