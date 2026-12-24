"use client";

import { useEffect } from "react";

/** Counts a view after the reader has stayed two seconds, once per browser session. */
export default function ViewCounter({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `viewed_${slug}`;
    if (sessionStorage.getItem(key)) return;
    const timer = setTimeout(() => {
      sessionStorage.setItem(key, "1");
      fetch("/api/posts/views", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug }),
      }).catch(() => {});
    }, 2000);
    return () => clearTimeout(timer);
  }, [slug]);
  return null;
}
