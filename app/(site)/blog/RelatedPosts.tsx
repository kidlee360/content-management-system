import Link from "next/link";
import type { PostSummary } from "@/lib/posts";
import { postPath } from "@/lib/site";

export default function RelatedPosts({ category, posts }: { category: string; posts: PostSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="mt-20 pt-10 border-t-[3px] border-double border-walnut">
      <h2 className="font-display italic text-3xl text-walnut mb-8">More in {category}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {posts.map((p) => (
          <Link key={p.id} href={postPath(p.slug)} className="group block">
            {p.featured_image_url && (
              <div className="aspect-[3/2] overflow-hidden bg-paper-deep mb-4">
                <img src={p.featured_image_url} alt="" className="w-full h-full object-cover" />
              </div>
            )}
            <h3 className="headline text-walnut text-xl group-hover:text-ink">{p.title}</h3>
            <p className="text-sm text-muted mt-2 line-clamp-2">{p.excerpt}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
