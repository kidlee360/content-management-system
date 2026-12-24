"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import supabase from "@/lib/supabaseClient";

/** On public pages, a signed-in admin gets a quiet link back to the dashboard. */
export default function AdminLink() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!signedIn) return null;
  return <Link href="/admin/dashboard" className="hover:text-gray-900">Dashboard</Link>;
}
