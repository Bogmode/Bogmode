import Link from "next/link";
import SiteLayout from "./(site)/layout";
import Give from "@/components/deck/Give";
import Blueprint, { Note } from "@/components/Blueprint";

export const metadata = { title: "Page not found · БОГMODE", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteLayout>
      <section className="lost bp-host">
        <Blueprint kind="drone" className="at-hero" />
        <Give id="lost" />
        <h1>Signal lost.</h1>
        <p className="lede">There is no page at this address.</p>
        <Link href="/" className="action primary">BACK TO THE FLEET</Link>
        <Note>it wandered off.</Note>
      </section>
    </SiteLayout>
  );
}
