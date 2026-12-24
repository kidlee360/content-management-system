"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/lib/api";

type Draft = { id: number; title: string; content: string; category: string | null; status: string };

/** Shown when a story isn't published: admins see a preview, everyone else "not found". */
export default function DraftPreview({ slug }: { slug: string }) {
  const [state, setState] = useState<"loading" | "missing" | "ready">("loading");
  const [post, setPost] = useState<Draft | null>(null);
  const [html, setHtml] = useState("");

  useEffect(() => {
    api
      .get(`/api/posts/slug?slug=${encodeURIComponent(slug)}`)
      .then(async (res) => {
        // Browser-only sanitizer, loaded here so the server never needs it.
        const { default: DOMPurify } = await import("dompurify");
        setHtml(DOMPurify.sanitize(res.data.content || "", { ADD_ATTR: ["style", "float", "class"] }));
        setPost(res.data);
        setState("ready");
      })
      .catch(() => setState("missing"));
  }, [slug]);

  if (state === "loading") return <div className="p-24 text-center italic text-muted">Loading…</div>;
  if (state === "missing" || !post) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="headline text-walnut text-5xl mb-5">Story not found</h1>
        <p className="italic text-muted text-lg mb-8">It may have been moved or unpublished.</p>
        <Link href="/" className="btn btn-quiet">Back to all stories</Link>
      </div>
    );
  }

  return (
    <article className="px-5 sm:px-8 pt-12">
      <div className="max-w-[42rem] mx-auto mb-10 p-4 border border-warn/40 bg-card text-warn flex justify-between items-center gap-4">
        <span>Preview of a draft. Readers can&apos;t see this yet.</span>
        <Link href={`/admin/posts/${post.id}`} className="underline font-semibold">Edit this draft</Link>
      </div>
      <header className="max-w-3xl mx-auto text-center mb-12">
        <p className="kicker text-lg">{post.category || "General"}</p>
        <h1 className="headline text-walnut text-[clamp(2.4rem,6vw,4.25rem)] mt-3">{post.title}</h1>
      </header>
      <div className="post-body has-dropcap" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
