"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Crosshair from "./Crosshair";
import GlitchMark from "./GlitchMark";
import { SPRINT_LIVE } from "@/lib/flags.mjs";
import SkinToggle from "./SkinToggle";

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
          <Link href="/systems" aria-current={pathname === "/systems" || pathname.startsWith("/systems/") ? "page" : undefined}>WORK</Link>
          {SPRINT_LIVE && <Link href="/sprint" aria-current={pathname === "/sprint" ? "page" : undefined}>SPRINT</Link>}
          <Link href="/news" aria-current={pathname === "/news" || pathname.startsWith("/news/") ? "page" : undefined}>NEWS</Link>
          <Link href="/about" aria-current={pathname === "/about" || pathname.startsWith("/about/") ? "page" : undefined}>ABOUT</Link>
          <Link href="/contact" aria-current={pathname === "/contact" || pathname.startsWith("/contact/") ? "page" : undefined}>CONTACT</Link>
        </div>
        <SkinToggle />
      </div>
    </nav>
  );
}
