import { pageMeta } from "@/lib/meta";
import Blueprint from "@/components/Blueprint";
import Deck from "@/components/deck/Deck";

const DESC = "Twenty cards are hidden around bogmode.ca. Find them, keep them, share them.";
export const metadata = pageMeta({ title: "The deck", description: DESC, path: "/deck" });

export default function DeckPage() {
  return (
    <section className="deck-page bp-host">
      <Blueprint kind="wolf" className="at-right" />
      <h1>The deck</h1>
      <p className="lede">Twenty cards are hidden around this site. You find them by touching things.</p>
      <Deck />
    </section>
  );
}
