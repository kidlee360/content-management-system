import { redirect } from "next/navigation";
import { getCategories, getPublishedPosts } from "@/lib/posts";
import { categoryPath } from "@/lib/site";
import FrontPage from "./FrontPage";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ id?: string; category?: string }> }) {
  const { id, category } = await searchParams;
  // Older links: "/?id=12" opened the editor, "/?category=Tech" filtered the list.
  if (id) redirect(`/admin/posts/${encodeURIComponent(id)}`);
  if (category) redirect(categoryPath(category));

  const [posts, categories] = await Promise.all([getPublishedPosts(), getCategories()]);
  return <FrontPage posts={posts} categories={categories} />;
}
