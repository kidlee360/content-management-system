"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { PostSummary } from "@/lib/posts";
import { postPath, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import NewsletterSignup from "./blog/NewsLetter";

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "";

function Picture({ src, className = "" }: { src: string | null; className?: string }) {
  return (
    <div className={`overflow-hidden bg-paper-deep ${className}`}>
      {src ? (
        <img src={src} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-display text-5xl text-rule select-none" aria-hidden>¶</div>
      )}
    </div>
  );
}

export default function FrontPage({ posts }: { posts: PostSummary[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || "All";
  const [query, setQuery] = useState("");
  // The reader's own date, set after load so server and browser agree on the first render.
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }));
  }, []);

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
  const grid = browsing ? filtered : rest;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8">
      {/* Masthead */}
      <section className="pt-10 sm:pt-14 text-center">
        <h1 className="font-display font-semibold text-walnut leading-[0.9] tracking-[-0.02em] text-[clamp(3.2rem,11vw,8.5rem)]">
          {SITE_NAME}
        </h1>
        <p className="italic text-muted text-lg sm:text-xl mt-3">{SITE_TAGLINE}</p>
        <div className="mt-8 border-y-[3px] border-double border-walnut py-2 flex justify-between text-sm text-walnut">
          <span>{today || "\u00a0"}</span>
          <span>{posts.length} {posts.length === 1 ? "story" : "stories"}</span>
        </div>
      </section>

      {/* Sections and search */}
      <nav className="flex flex-col md:flex-row gap-4 md:items-center justify-between py-5 border-b border-rule" aria-label="Sections">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {categories.map((c) => (
            <li key={c}>
              <button
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`kicker text-base pb-0.5 border-b-2 ${category === c ? "border-tobacco text-walnut" : "border-transparent hover:text-walnut"}`}
              >
                {c === "All" ? "All stories" : c}
              </button>
            </li>
          ))}
        </ul>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search stories"
          aria-label="Search stories"
          className="w-full md:w-64 bg-transparent border-0 border-b border-walnut/60 focus:border-walnut outline-none py-1 italic placeholder:text-muted"
        />
      </nav>

      {posts.length === 0 ? (
        <p className="text-center italic text-muted py-24 text-xl">The first story is still being written.</p>
      ) : filtered.length === 0 ? (
        <p className="text-center italic text-muted py-24 text-xl">No stories match that. Try another word or section.</p>
      ) : (
        <>
          {lead && !browsing && (
            <Link href={postPath(lead.slug)} className="group grid md:grid-cols-12 gap-8 md:gap-10 py-12 border-b border-rule items-center">
              <Picture src={lead.featured_image_url} className="md:col-span-7 aspect-[4/3]" />
              <div className="md:col-span-5">
                <p className="kicker text-lg">{lead.category}</p>
                <h2 className="headline text-walnut text-4xl lg:text-[3.4rem] mt-2 group-hover:text-ink">{lead.title}</h2>
                <p className="italic text-lg text-muted mt-5 leading-relaxed">{lead.excerpt}</p>
                <p className="text-sm text-muted mt-6">{formatDate(lead.published_at)}</p>
              </div>
            </Link>
          )}

          {grid.length > 0 && (
            <section className="py-12">
              {!browsing && <h2 className="font-display italic text-3xl text-walnut mb-8">More stories</h2>}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14">
                {grid.map((p) => (
                  <Link key={p.id} href={postPath(p.slug)} className="group flex flex-col">
                    <Picture src={p.featured_image_url} className="aspect-[3/2] mb-5" />
                    <p className="kicker">{p.category}</p>
                    <h3 className="headline text-walnut text-2xl mt-1 group-hover:text-ink">{p.title}</h3>
                    <p className="text-muted mt-3 line-clamp-3">{p.excerpt}</p>
                    <p className="text-sm text-muted mt-4">{formatDate(p.published_at)}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <div id="newsletter" className="scroll-mt-8">
        <NewsletterSignup />
      </div>
    </div>
  );
}
