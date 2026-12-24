import { redirect } from "next/navigation";
import { postPath } from "@/lib/site";

// Old links looked like /blog?slug=my-post. Send them to /blog/my-post.
export default async function OldBlogLink({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  const { slug } = await searchParams;
  redirect(slug ? postPath(slug) : "/");
}
