import GlitchMark from "@/components/GlitchMark";
import Link from "next/link";
import RelicsFrame from "./RelicsFrame";
import styles from "./relics.module.css";

export const metadata = {
  title: "RELICS — play | БОГMODE",
  description: "Four relics you can poke. A gold sun by day, three skulls by night. Tap a side to turn it. Five quick taps set it off.",
  alternates: { canonical: "/projects/relics" },
};

export default function RelicsPlay() {
  return (
    <main className={styles.play}>
      <header className={styles.bar}>
        <Link href="/work/relics" className={styles.back}>← <GlitchMark /></Link>
        <p>RELICS · TAP A SIDE · FIVE QUICK TAPS · KEYS 1–4</p>
      </header>
      <RelicsFrame className={styles.frame} />
    </main>
  );
}
