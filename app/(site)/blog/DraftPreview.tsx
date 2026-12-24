"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DOMPurify from "isomorphic-dompurify";
import api from "@/lib/api";

type Draft = { id: number; title: string; content: string; category: string | null; status: string };

/** Shown when a story isn't published: admins see a preview, everyone else "not found". */
export default function DraftPreview({ slug }: { slug: string }) {
  const [state, setState] = useState<"loading" | "missing" | "ready">("loading");
  const [post, setPost] = useState<Draft | null>(null);

  useEffect(() => {
    api
      .get(`/api/posts/slug?slug=${encodeURIComponent(slug)}`)
      .then((res) => {
        setPost(res.data);
        setState("ready");
      })
      .catch(() => setState("missing"));
  }, [slug]);

  if (state === "loading") return <div className="p-20 text-center text-gray-500">Loading…</div>;
  if (state === "missing" || !post) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Story not found</h1>
        <p className="text-gray-600 mb-8">It may have been moved or unpublished.</p>
        <Link href="/" className="underline">Back to all stories</Link>
      </div>
    );
  }

  const html = DOMPurify.sanitize(post.content || "", { ADD_ATTR: ["style", "float", "class"] });
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8 p-4 rounded-lg border bg-yellow-50 text-sm flex justify-between items-center gap-4">
        <span>Preview of a draft. Readers can't see this yet.</span>
        <Link href={`/admin/posts/${post.id}`} className="underline font-medium">Edit</Link>
      </div>
      <p className="text-xs uppercase tracking-widest text-gray-500">{post.category || "General"}</p>
      <h1 className="text-4xl md:text-5xl font-extrabold mt-2 mb-8">{post.title}</h1>
      <div className="prose prose-lg max-w-none post-body" dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
