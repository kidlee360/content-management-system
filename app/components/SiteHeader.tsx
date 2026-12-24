import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import AdminLink from "./AdminLink";

export default function SiteHeader() {
  return (
    <header className="border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-gray-900">{SITE_NAME}</Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-gray-700">
          <Link href="/" className="hover:text-gray-900">Stories</Link>
          <Link href="/#newsletter" className="hover:text-gray-900">Newsletter</Link>
          <AdminLink />
        </nav>
      </div>
    </header>
  );
}
