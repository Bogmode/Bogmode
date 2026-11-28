import GlitchMark from "@/components/GlitchMark";
import Link from "next/link";
import styles from "./preview.module.css";

export const metadata = {
  title: "Ammonite — Specimen 001 | БОГMODE",
  description: "A log-spiral ammonite grown rib by rib in points. Tune the shell, the arms and the look, then record the frame.",
  robots: { index: false, follow: false },
};

export default function AmmonitePreview() {
  return (
    <main className={styles.preview}>
      <header className={styles.bar}>
        <Link href="/" className={styles.back}>← <GlitchMark /></Link>
        <div><h1>Ammonite <span>Specimen 001</span></h1><p>Interactive rig. r ∝ e^(bθ), one rib at a time. Press H for a clean 9:16 frame.</p></div>
      </header>
      <iframe className={styles.frame} src="/project-previews/ammonite.html" title="Ammonite specimen rig" sandbox="allow-scripts" />
    </main>
  );
}
