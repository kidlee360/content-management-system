"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { LuPlus, LuPencil, LuTrash2, LuEye, LuHeart, LuExternalLink } from "react-icons/lu";
import api from "@/lib/api";
import { postPath } from "@/lib/site";

type Row = {
  id: number;
  title: string;
  slug: string;
  status: "draft" | "published";
  views: number | null;
  likes: number | null;
  category: string | null;
  created_at: string;
  updated_at: string | null;
  published_at: string | null;
};

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

export default function AdminDashboard() {
  const [posts, setPosts] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");

  useEffect(() => {
    api
      .get("/api/posts/admin-list")
      .then((res) => setPosts(res.data))
      .catch(() => toast.error("Could not load your stories."))
      .finally(() => setLoading(false));
  }, []);

  const deletePost = async (post: Row) => {
    if (!confirm(`Delete "${post.title}"? This can't be undone.`)) return;
    try {
      await api.delete(`/api/posts?id=${post.id}`);
      setPosts((list) => list.filter((p) => p.id !== post.id));
      toast.success("Story deleted.");
    } catch {
      toast.error("Delete failed.");
    }
  };

  const shown = useMemo(() => (filter === "all" ? posts : posts.filter((p) => p.status === filter)), [posts, filter]);
  const published = posts.filter((p) => p.status === "published").length;
  const totalViews = posts.reduce((n, p) => n + (p.views || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Stories</h1>
          <p className="text-gray-500">Write, edit and publish.</p>
        </div>
        <Link href="/admin/posts/new" className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg">
          <LuPlus size={18} /> New story
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          ["Published", published],
          ["Drafts", posts.length - published],
          ["Total views", totalViews],
        ].map(([label, value]) => (
          <div key={label} className="bg-white p-5 rounded-xl border">
            <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">{label}</p>
            <p className="text-2xl font-bold mt-1">{loading ? "…" : value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4 text-sm">
        {(["all", "published", "draft"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
            className={`px-3 py-1 rounded-full border ${filter === f ? "bg-gray-900 text-white" : "bg-white"}`}>
            {f === "all" ? "All" : f === "published" ? "Published" : "Drafts"}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b text-sm text-gray-600">
            <tr>
              <th className="p-4 font-semibold">Title</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Readers</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((post) => (
              <tr key={post.id} className="border-b last:border-0">
                <td className="p-4">
                  <Link href={`/admin/posts/${post.id}`} className="font-medium hover:underline">{post.title}</Link>
                  <div className="text-xs text-gray-500">
                    {post.category || "General"} · {post.status === "published" ? `Published ${fmt(post.published_at)}` : `Edited ${fmt(post.updated_at || post.created_at)}`}
                  </div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${post.status === "published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {post.status === "published" ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="p-4 text-sm text-gray-500 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 mr-3"><LuEye size={14} /> {post.views || 0}</span>
                  <span className="inline-flex items-center gap-1"><LuHeart size={14} /> {post.likes || 0}</span>
                </td>
                <td className="p-4 text-right whitespace-nowrap">
                  <Link href={postPath(post.slug)} target="_blank" title={post.status === "published" ? "View" : "Preview"} className="inline-flex p-2 rounded-lg hover:bg-gray-100">
                    <LuExternalLink size={18} /><span className="sr-only">View</span>
                  </Link>
                  <Link href={`/admin/posts/${post.id}`} title="Edit" className="inline-flex p-2 rounded-lg hover:bg-gray-100">
                    <LuPencil size={18} /><span className="sr-only">Edit</span>
                  </Link>
                  <button onClick={() => deletePost(post)} title="Delete" className="p-2 text-red-600 rounded-lg hover:bg-red-50">
                    <LuTrash2 size={18} /><span className="sr-only">Delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && shown.length === 0 && (
          <div className="p-16 text-center text-gray-500">
            {posts.length === 0 ? "No stories yet. Start with New story." : "Nothing here."}
          </div>
        )}
      </div>
    </div>
  );
}
