"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { PostSummary } from "@/lib/posts";
import { postPath, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import NewsletterSignup from "./blog/NewsLetter";

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";

export default function FrontPage({ posts }: { posts: PostSummary[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || "All";
  const [query, setQuery] = useState("");

  const categories = useMemo(() => ["All", ...Array.from(new Set(posts.map((p) => p.category))).sort()], [posts]);

  const setCategory = (c: string) => {
    router.replace(c === "All" ? "/" : `/?category=${encodeURIComponent(c)}`, { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q))
    );
  }, [posts, category, query]);

  const browsing = category !== "All" || query.trim() !== "";
  const [lead, ...rest] = filtered;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-5xl font-black tracking-tight mb-3">{SITE_NAME}</h1>
        <p className="text-lg text-gray-500">{SITE_TAGLINE}</p>
      </header>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-10">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`px-3 py-1 rounded-full text-sm border ${category === c ? "bg-gray-900 text-white" : "bg-white text-gray-700"}`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search stories…"
          aria-label="Search stories"
          className="w-full md:w-72 px-4 py-2 border rounded-lg outline-none"
        />
      </div>

      {posts.length === 0 ? (
        <p className="text-center text-gray-500 py-20">No stories yet.</p>
      ) : filtered.length === 0 ? (
        <p className="text-center text-gray-500 py-20">No stories match. Try another word or category.</p>
      ) : (
        <>
          {lead && !browsing && (
            <Link href={postPath(lead.slug)} className="group grid md:grid-cols-2 gap-8 mb-14 items-center">
              <div className="aspect-[16/10] overflow-hidden bg-gray-100 rounded-lg">
                {lead.featured_image_url && (
                  <img src={lead.featured_image_url} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">{lead.category}</p>
                <h2 className="text-4xl font-bold mb-4 group-hover:underline">{lead.title}</h2>
                <p className="text-gray-600 mb-4">{lead.excerpt}</p>
                <p className="text-sm text-gray-500">{formatDate(lead.published_at)}</p>
              </div>
            </Link>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(browsing ? filtered : rest).map((p) => (
              <Link key={p.id} href={postPath(p.slug)} className="group">
                <article className="h-full flex flex-col">
                  <div className="aspect-[16/10] overflow-hidden bg-gray-100 rounded-lg mb-4">
                    {p.featured_image_url && <img src={p.featured_image_url} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">{p.category}</p>
                  <h3 className="text-xl font-bold mb-2 group-hover:underline">{p.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-3 mb-3">{p.excerpt}</p>
                  <p className="mt-auto text-xs text-gray-500">{formatDate(p.published_at)}</p>
                </article>
              </Link>
            ))}
          </div>
        </>
      )}

      <div id="newsletter" className="mt-20">
        <NewsletterSignup />
      </div>
    </div>
  );
}
