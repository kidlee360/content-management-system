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
      className={`px-3 py-2 text-[0.95rem] ${active ? "text-walnut font-semibold underline decoration-tobacco decoration-2 underline-offset-[6px]" : "text-muted hover:text-walnut"}`}
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b-[3px] border-double border-walnut bg-paper">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/admin/dashboard" className="font-display text-xl font-semibold text-walnut">
          {SITE_NAME} <span className="font-serif italic font-normal text-muted text-base">editor&apos;s desk</span>
        </Link>
        <nav className="flex items-center gap-1">
          {link("/admin/dashboard", "Stories", pathname.startsWith("/admin/dashboard"))}
          {link("/admin/posts/new", "New story", pathname === "/admin/posts/new")}
          {link("/", "View site", false)}
          <button onClick={signOut} className="px-3 py-2 text-[0.95rem] text-muted hover:text-walnut">Sign out</button>
        </nav>
      </div>
    </header>
  );
}
