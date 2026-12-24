import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="mt-24 bg-walnut text-paper">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 grid gap-8 sm:grid-cols-2 items-end">
        <div>
          <p className="font-display text-3xl font-semibold">{SITE_NAME}</p>
          <p className="italic text-paper-deep mt-1">{SITE_TAGLINE}</p>
        </div>
        <nav className="flex gap-6 sm:justify-end text-paper-deep">
          <Link href="/" className="hover:text-card">Stories</Link>
          <Link href="/#newsletter" className="hover:text-card">Newsletter</Link>
          <Link href="/login" className="hover:text-card">Admin</Link>
        </nav>
        <p className="text-sm text-paper-deep/80 sm:col-span-2 border-t border-paper-deep/20 pt-6">© {new Date().getFullYear()} {SITE_NAME}</p>
      </div>
    </footer>
  );
}
