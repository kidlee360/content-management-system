"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { PostSummary } from "@/lib/posts";
import { postPath, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import NewsletterSignup from "./blog/NewsLetter";
import SectionNav from "../components/SectionNav";
import { Picture, StoryGrid, formatDate } from "../components/StoryCard";

export default function FrontPage({ posts, categories }: { posts: PostSummary[]; categories: string[] }) {
  const [query, setQuery] = useState("");
  // The reader's own date; the server's may differ by time zone, which React is told to accept.
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () => (q ? posts.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)) : posts),
    [posts, q]
  );
  const [lead, ...rest] = posts;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8">
      {/* Masthead */}
      <section className="pt-10 sm:pt-14 text-center">
        <h1 className="font-display font-semibold text-walnut leading-[0.9] tracking-[-0.02em] text-[clamp(3.2rem,11vw,8.5rem)]">
          {SITE_NAME}
        </h1>
        <p className="italic text-muted text-lg sm:text-xl mt-3">{SITE_TAGLINE}</p>
        <div className="mt-8 border-y-[3px] border-double border-walnut py-2 flex justify-between text-sm text-walnut">
          <span suppressHydrationWarning>{today}</span>
          <span>{posts.length} {posts.length === 1 ? "story" : "stories"}</span>
        </div>
      </section>

      <SectionNav categories={categories}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search stories"
          aria-label="Search stories"
          className="w-full md:w-64 bg-transparent border-0 border-b border-walnut/60 focus:border-walnut outline-none py-1 italic placeholder:text-muted"
        />
      </SectionNav>

      {posts.length === 0 ? (
        <p className="text-center italic text-muted py-24 text-xl">The first story is still being written.</p>
      ) : q ? (
        <section className="py-12" aria-live="polite">
          <h2 className="font-display italic text-3xl text-walnut mb-8">
            {matches.length === 0 ? "No stories match that. Try another word." : `${matches.length} ${matches.length === 1 ? "story matches" : "stories match"}`}
          </h2>
          <StoryGrid posts={matches} />
        </section>
      ) : (
        <>
          <Link href={postPath(lead.slug)} className="group grid md:grid-cols-12 gap-8 md:gap-10 py-12 border-b border-rule items-center">
            <Picture src={lead.featured_image_url} className="md:col-span-7 aspect-[4/3]" />
            <div className="md:col-span-5">
              <p className="kicker text-lg">{lead.category}</p>
              <h2 className="headline text-walnut text-4xl lg:text-[3.4rem] mt-2 group-hover:text-ink">{lead.title}</h2>
              <p className="italic text-lg text-muted mt-5 leading-relaxed">{lead.excerpt}</p>
              <p className="text-sm text-muted mt-6">{formatDate(lead.published_at)}</p>
            </div>
          </Link>
          {rest.length > 0 && (
            <section className="py-12">
              <h2 className="font-display italic text-3xl text-walnut mb-8">More stories</h2>
              <StoryGrid posts={rest} />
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
