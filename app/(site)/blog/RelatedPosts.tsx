import Link from "next/link";
import type { PostSummary } from "@/lib/posts";
import { postPath } from "@/lib/site";

export default function RelatedPosts({ category, posts }: { category: string; posts: PostSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="mt-16 pt-8 border-t">
      <h2 className="text-2xl font-bold mb-6">More in {category}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.map((p) => (
          <Link key={p.id} href={postPath(p.slug)} className="group block">
            <h3 className="font-bold group-hover:underline line-clamp-2">{p.title}</h3>
            <p className="text-sm text-gray-500 mt-2">
              {p.published_at ? new Date(p.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
