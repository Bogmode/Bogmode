import Blueprint from "@/components/Blueprint";
import Deck from "@/components/deck/Deck";

const DESC = "Twenty cards are hidden around bogmode.ca. Find them, keep them, share them.";
export const metadata = {
  title: "The deck · БОГMODE",
  description: DESC,
  alternates: { canonical: "/deck" },
  openGraph: { title: "The deck", description: DESC, url: "/deck", images: ["/opengraph-image.png"] },
};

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
