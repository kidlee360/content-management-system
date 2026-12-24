"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import supabase from "@/lib/supabaseClient";
import { ThemeToggle } from "./ThemeToggle";

export function NavBar() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);

  const links = [
    { href: "/blogDisplay", label: "Blog" },
    ...(signedIn
      ? [
          { href: "/admin/dashboard", label: "Dashboard" },
          { href: "/admin/editor", label: "New post" },
        ]
      : []),
  ];

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/blogDisplay");
  };

  return (
    <nav className="w-full bg-white dark:bg-gray-900 border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/blogDisplay" className="text-xl font-bold text-gray-900 dark:text-white">
            ContentCMS
          </Link>

          <div className="flex items-center gap-4">
            <div className="flex space-x-2">
              {links.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      active
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {signedIn ? (
              <button onClick={signOut} className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                Sign out
              </button>
            ) : (
              <Link href="/login" className="px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-900">
                Admin sign in
              </Link>
            )}

            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  );
}
