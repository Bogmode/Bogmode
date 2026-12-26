"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Crosshair from "./Crosshair";
import GlitchMark from "./GlitchMark";
import { SPRINT_LIVE } from "@/lib/flags.mjs";
import SkinToggle from "./SkinToggle";

const LINKS = [["/drone-shepherd", "GAME"], ["/agents", "AGENTS"], ...(SPRINT_LIVE ? [["/sprint", "SPRINT"]] : []), ["/about", "ABOUT"], ["/contact", "CONTACT"]];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main navigation">
      <div className="nav-in">
        <Link href="/" className="mark">
          <span className="xh"><Crosshair size={15} /></span>
          <GlitchMark />
        </Link>
        <div className="nav-links">
          {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
        </div>
        <SkinToggle />
      </div>
    </nav>
  );
}
