import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedPost, getRelatedPosts } from "@/lib/posts";
import { categoryPath, postPath, siteUrl } from "@/lib/site";
import LikeButton from "../LikeButton";
import ShareButtons from "../ShareButtons";
import RelatedPosts from "../RelatedPosts";
import NewsletterSignup from "../NewsLetter";
import ViewCounter from "../ViewCounter";
import DraftPreview from "../DraftPreview";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(decodeURIComponent(slug));
  if (!post) return { title: "Story not found" };
  const image = post.featured_image_url || post.content.match(/<img[^>]+src="([^"]+)"/)?.[1];
  return {
    title: post.title,
    description: post.excerpt.slice(0, 160),
    alternates: { canonical: postPath(post.slug) },
    openGraph: {
      title: post.title,
      description: post.excerpt.slice(0, 160),
      type: "article",
      url: `${siteUrl()}${postPath(post.slug)}`,
      images: image ? [{ url: image }] : undefined,
      publishedTime: post.published_at || undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary", images: image ? [image] : undefined },
  };
}

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "";

const readingTime = (html: string) => Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 230));

export default async function PostPage({ params }: Props) {
  const { slug: raw } = await params;
  const slug = decodeURIComponent(raw);
  const post = await getPublishedPost(slug);

  // Not published: a signed-in admin can still preview a draft.
  if (!post) return <DraftPreview slug={slug} />;

  const related = await getRelatedPosts(post.category, post.id);

  return (
    <article className="px-5 sm:px-8 pt-12 sm:pt-16">
      <ViewCounter slug={post.slug} />
      <header className="max-w-3xl mx-auto text-center">
        <Link href={categoryPath(post.category)} className="kicker text-lg hover:text-walnut">{post.category}</Link>
        <h1 className="headline text-walnut text-[clamp(2.4rem,6vw,4.25rem)] mt-3">{post.title}</h1>
        <p className="text-sm text-muted mt-6">
          <time dateTime={post.published_at || undefined}>{formatDate(post.published_at)}</time>
          <span className="mx-3 text-rule" aria-hidden>/</span>
          {readingTime(post.content)} min read
        </p>
      </header>

      {post.featured_image_url ? (
        <figure className="max-w-5xl mx-auto mt-12">
          <img src={post.featured_image_url} alt="" className="w-full max-h-[70vh] object-cover" />
        </figure>
      ) : (
        <div className="max-w-xs mx-auto mt-12 border-t-[3px] border-double border-walnut" aria-hidden />
      )}

      <div className="post-body has-dropcap mt-12" dangerouslySetInnerHTML={{ __html: post.content }} />

      <div className="max-w-[42rem] mx-auto mt-14 pt-8 border-t border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <LikeButton postId={post.id} initialLikes={post.likes} />
        <ShareButtons title={post.title} path={postPath(post.slug)} />
      </div>

      <div className="max-w-6xl mx-auto">
        <RelatedPosts category={post.category} posts={related} />
        <div className="mt-16">
          <NewsletterSignup />
        </div>
      </div>
    </article>
  );
}
