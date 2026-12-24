"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import supabase from "@/lib/supabaseClient";
import { SITE_NAME } from "@/lib/site";

export default function AdminHeader() {
  const pathname = usePathname() || "";
  const router = useRouter();

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const link = (href: string, label: string, active: boolean) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`px-3 py-2 rounded-md text-sm font-medium ${active ? "text-gray-900 underline underline-offset-4" : "text-gray-600 hover:text-gray-900"}`}
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/admin/dashboard" className="font-bold text-gray-900">
          {SITE_NAME} <span className="font-normal text-gray-500">admin</span>
        </Link>
        <nav className="flex items-center gap-1">
          {link("/admin/dashboard", "Stories", pathname.startsWith("/admin/dashboard"))}
          {link("/admin/posts/new", "New story", pathname === "/admin/posts/new")}
          {link("/", "View site", false)}
          <button onClick={signOut} className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900">Sign out</button>
        </nav>
      </div>
    </header>
  );
}
