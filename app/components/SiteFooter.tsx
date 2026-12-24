import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="border-t mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row gap-4 justify-between text-sm text-gray-500">
        <p>© {new Date().getFullYear()} {SITE_NAME}</p>
        <nav className="flex gap-4">
          <Link href="/">Stories</Link>
          <Link href="/#newsletter">Newsletter</Link>
          <Link href="/login">Admin</Link>
        </nav>
      </div>
    </footer>
  );
}
