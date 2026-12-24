import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import AdminLink from "./AdminLink";

export default function SiteHeader() {
  return (
    <header className="border-b border-rule">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
        <Link href="/" className="font-display text-2xl font-semibold text-walnut tracking-tight">{SITE_NAME}</Link>
        <nav className="flex items-center gap-5 text-[0.95rem] text-walnut">
          <Link href="/" className="hover:text-ink">Stories</Link>
          <Link href="/#newsletter" className="hover:text-ink">Newsletter</Link>
          <AdminLink />
        </nav>
      </div>
    </header>
  );
}
