import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getPublishedPosts } from "@/lib/posts";
import FrontPage from "./FrontPage";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  // Old edit links were "/?id=12".
  const { id } = await searchParams;
  if (id) redirect(`/admin/posts/${encodeURIComponent(id)}`);

  const posts = await getPublishedPosts();
  return (
    <Suspense>
      <FrontPage posts={posts} />
    </Suspense>
  );
}
