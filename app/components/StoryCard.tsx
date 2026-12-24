import Link from "next/link";
import type { PostSummary } from "@/lib/posts";
import { postPath } from "@/lib/site";

export const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) : "";

export function Picture({ src, className = "" }: { src: string | null; className?: string }) {
  return (
    <div className={`overflow-hidden bg-paper-deep ${className}`}>
      {src ? (
        <img src={src} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-display text-5xl text-rule select-none" aria-hidden>¶</div>
      )}
    </div>
  );
}

/** One story in a grid: picture, section, headline, opening lines, date. */
export default function StoryCard({ post, showCategory = true }: { post: PostSummary; showCategory?: boolean }) {
  return (
    <Link href={postPath(post.slug)} className="group flex flex-col">
      <Picture src={post.featured_image_url} className="aspect-[3/2] mb-5" />
      {showCategory && <p className="kicker">{post.category}</p>}
      <h3 className="headline text-walnut text-2xl mt-1 group-hover:text-ink">{post.title}</h3>
      <p className="text-muted mt-3 line-clamp-3">{post.excerpt}</p>
      <p className="text-sm text-muted mt-4">{formatDate(post.published_at)}</p>
    </Link>
  );
}

export function StoryGrid({ posts, showCategory = true }: { posts: PostSummary[]; showCategory?: boolean }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14">
      {posts.map((p) => (
        <StoryCard key={p.id} post={p} showCategory={showCategory} />
      ))}
    </div>
  );
}
