import GlitchMark from "./GlitchMark";
import Link from "next/link";
import { SPRINT_LIVE } from "@/lib/flags.mjs";

export default function Footer({ site }) {
  const { links = {}, contact = {} } = site || {};
  return (
    <footer id="contact">
      <div className="foot-in">
        <div className="links">
          {links.linkedin && <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          {site?.instagramUrl && <a href={site.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>}
          {links.youtube && <a href={links.youtube} target="_blank" rel="noreferrer">YouTube</a>}
          {links.github && <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>}
          {contact.email && <a href={`mailto:${contact.email}`}>Email</a>}
          {SPRINT_LIVE && <Link href="/sprint">Agent Setup Sprint</Link>}
          <Link href="/news">News</Link>
          <Link href="/systems">Past work</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/playground">Playground</Link>
          <Link href="/feeds">Feeds</Link>
          <Link href="/privacy">Privacy & cookies</Link>
          <Link href="/terms">Site terms</Link>
        </div>
        <div className="signoff"><GlitchMark /> · built by hand</div>
      </div>
    </footer>
  );
}
