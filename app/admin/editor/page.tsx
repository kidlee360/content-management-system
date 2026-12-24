import { redirect } from "next/navigation";

// Old editor links: /admin/editor and /admin/editor?id=12.
export default async function OldEditorLink({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  redirect(id ? `/admin/posts/${encodeURIComponent(id)}` : "/admin/posts/new");
}
