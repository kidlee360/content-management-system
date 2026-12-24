"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";
import { slugify } from "@/lib/slugify";
import { postPath } from "@/lib/site";
import { uploadImagesInHtml } from "@/lib/uploadImages";
import { errorMessage } from "@/lib/errors";
import RichTextEditor from "./components/richTextEditor";
import ImageUploader from "./components/file";

const CATEGORIES = ["General", "Technology", "Business", "Marketing"];

type Fields = {
  title: string;
  slug: string;
  content: string;
  featuredImageUrl: string;
  category: string;
};
type Status = "draft" | "published";

const EMPTY: Fields = { title: "", slug: "", content: "", featuredImageUrl: "", category: "General" };

export default function PostEditor({ postId }: { postId?: string }) {
  const router = useRouter();
  const isEdit = !!postId;

  const [fields, setFields] = useState<Fields>(EMPTY);
  const [saved, setSaved] = useState<Fields>(EMPTY);
  const [status, setStatus] = useState<Status>("draft");
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const [uploadProgress, setUploadProgress] = useState<{ completed: number; total: number } | null>(null);

  const dirty = useMemo(() => JSON.stringify(fields) !== JSON.stringify(saved), [fields, saved]);

  const load = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    try {
      const { data: post } = await api.get(`/api/posts/editor?id=${encodeURIComponent(postId)}`);
      const loaded: Fields = {
        title: post.title || "",
        slug: post.slug || "",
        content: post.content || "",
        featuredImageUrl: post.featured_image_url || "",
        category: post.category || "General",
      };
      setFields(loaded);
      setSaved(loaded);
      setStatus(post.status === "published" ? "published" : "draft");
      setSlugTouched(true); // an existing post keeps its web address unless you change it
      setEditorKey((k) => k + 1);
    } catch {
      toast.error("Could not load this story.");
      router.push("/admin/dashboard");
    } finally {
      setLoading(false);
    }
  }, [postId, router]);

  useEffect(() => {
    load();
  }, [load]);

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (patch: Partial<Fields>) => setFields((f) => ({ ...f, ...patch }));

  const onTitle = (title: string) => set(slugTouched ? { title } : { title, slug: slugify(title) });

  const save = async (target: Status) => {
    if (!fields.title.trim()) {
      toast.error("Please give the story a title.");
      return;
    }
    setSaving(true);
    try {
      // Upload pasted or inserted images first. If any fail, stop, so the
      // story isn't saved with a huge embedded image or a missing one.
      let content = fields.content;
      try {
        const result = await uploadImagesInHtml(content, fields.slug, (completed, total) => setUploadProgress({ completed, total }));
        if (result.failed) {
          toast.error(`${result.failed} image(s) could not be uploaded, so nothing was saved. Please try again.`);
          return;
        }
        content = result.content;
      } catch {
        toast.error("Images could not be uploaded, so nothing was saved.");
        return;
      } finally {
        setTimeout(() => setUploadProgress(null), 600);
      }

      const payload = { ...fields, content, status: target, ...(isEdit ? { id: Number(postId) } : {}) };
      const { data } = isEdit ? await api.put("/api/posts", payload) : await api.post("/api/posts", payload);

      const next: Fields = {
        title: data.title,
        slug: data.slug,
        content: data.content || "",
        featuredImageUrl: data.featured_image_url || "",
        category: data.category || "General",
      };
      setFields(next);
      setSaved(next);
      setStatus(data.status);
      setSlugTouched(true);
      if (content !== fields.content) setEditorKey((k) => k + 1);

      const verb = target === "published" ? (status === "published" ? "Updated" : "Published") : status === "published" ? "Unpublished" : "Draft saved";
      toast.success(`${verb}.`);
      const nl = data.newsletter;
      if (nl?.skipped) toast.info(nl.skipped);
      else if (nl?.failed) toast.warning(`${nl.failed} newsletter email(s) could not be sent.`);
      else if (nl?.sent) toast.success(`Newsletter sent to ${nl.sent} subscriber(s).`);

      if (!isEdit) router.replace(`/admin/posts/${data.id}`);
    } catch (error) {
      toast.error(errorMessage(error, "Could not save the story."));
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    if (!confirm("Discard your unsaved changes?")) return;
    setFields(saved);
    setEditorKey((k) => k + 1);
  };

  if (loading) return <div className="p-24 text-center italic text-muted">Loading story…</div>;

  const pct = uploadProgress && uploadProgress.total ? Math.round((uploadProgress.completed / uploadProgress.total) * 100) : 0;
  const categories = CATEGORIES.includes(fields.category) ? CATEGORIES : [...CATEGORIES, fields.category];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <Link href="/admin/dashboard" className="text-muted hover:text-walnut">All stories</Link>
          <h1 className="headline text-walnut text-4xl flex flex-wrap items-baseline gap-x-4 gap-y-1 mt-1">
            {isEdit ? "Edit story" : "New story"}
            <span className={`font-serif text-sm font-normal px-2 py-0.5 border ${status === "published" ? "border-ok/40 text-ok" : "border-warn/40 text-warn italic"}`}>
              {status === "published" ? "Published" : "Draft"}
            </span>
            {dirty && <span className="font-serif text-sm font-normal italic text-muted">Unsaved changes</span>}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dirty && isEdit && <button onClick={discard} disabled={saving} className="btn btn-quiet border-transparent">Discard changes</button>}
          {isEdit && (
            <Link href={postPath(saved.slug)} target="_blank" className="btn btn-quiet border-transparent">
              {status === "published" ? "View" : "Preview"}
            </Link>
          )}
          {status === "published" ? (
            <>
              <button onClick={() => save("draft")} disabled={saving} className="btn btn-quiet">Unpublish</button>
              <button onClick={() => save("published")} disabled={saving || !dirty} className="btn btn-primary">
                {saving ? "Saving…" : "Update"}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => save("draft")} disabled={saving} className="btn btn-quiet">{saving ? "Saving…" : "Save draft"}</button>
              <button onClick={() => save("published")} disabled={saving} className="btn btn-primary">Publish</button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-10 gap-8">
        <section className="lg:col-span-7 bg-card p-6 sm:p-10 border border-rule">
          {uploadProgress && (
            <div className="mb-4">
              <div className="text-sm text-muted mb-1">Uploading images: {uploadProgress.completed}/{uploadProgress.total}</div>
              <div className="w-full bg-paper-deep h-1.5 overflow-hidden"><div className="bg-walnut h-1.5" style={{ width: `${pct}%` }} /></div>
            </div>
          )}
          <label htmlFor="post-title" className="sr-only">Title</label>
          <textarea
            id="post-title" rows={2} placeholder="Story title…" value={fields.title}
            onChange={(e) => onTitle(e.target.value.replace(/\n/g, " "))}
            style={{ fieldSizing: "content" } as CSSProperties}
            className="w-full headline text-walnut text-[2.6rem] bg-transparent border-none outline-none resize-none mb-4 placeholder:text-rule"
          />
          <div className="text-sm text-muted mb-8 flex items-center gap-2 border-b border-rule pb-4">
            <label htmlFor="post-slug">Web address: /blog/</label>
            <input
              id="post-slug" value={fields.slug}
              onChange={(e) => { setSlugTouched(true); set({ slug: slugify(e.target.value) }); }}
              className="bg-paper px-2 py-1 flex-1 min-w-0 outline-none focus:ring-1 focus:ring-walnut"
            />
          </div>
          {status === "published" && saved.slug && fields.slug !== saved.slug && (
            <p className="text-sm text-warn -mt-6 mb-6">Changing the web address breaks links people already have to this story.</p>
          )}
          <RichTextEditor key={editorKey} initialContent={fields.content} onContentChange={(content) => set({ content })} />
        </section>

        <aside className="lg:col-span-3 space-y-6">
          <ImageUploader value={fields.featuredImageUrl} onChange={(url) => set({ featuredImageUrl: url })} />
          <section className="bg-card p-6 border border-rule">
            <h2 className="font-display text-xl font-semibold text-walnut mb-4">Story settings</h2>
            <label htmlFor="post-category" className="block text-sm font-semibold text-walnut mb-1">Section</label>
            <select
              id="post-category" value={fields.category} onChange={(e) => set({ category: e.target.value })}
              className="field w-full"
            >
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </section>
        </aside>
      </div>
    </div>
  );
}
