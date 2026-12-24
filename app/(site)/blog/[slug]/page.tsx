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

export default async function PostPage({ params }: Props) {
  const { slug: raw } = await params;
  const slug = decodeURIComponent(raw);
  const post = await getPublishedPost(slug);

  // Not published: a signed-in admin can still preview a draft.
  if (!post) return <DraftPreview slug={slug} />;

  const related = await getRelatedPosts(post.category, post.id);

  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <ViewCounter slug={post.slug} />
      <header className="mb-8 pb-8 border-b">
        <Link href={categoryPath(post.category)} className="text-xs uppercase tracking-widest text-gray-500">
          {post.category}
        </Link>
        <h1 className="text-4xl md:text-5xl font-extrabold mt-2 mb-4">{post.title}</h1>
        <p className="text-sm text-gray-500">{formatDate(post.published_at)}</p>
      </header>

      {post.featured_image_url && (
        <img src={post.featured_image_url} alt="" className="w-full rounded-lg mb-10" />
      )}

      <div className="prose prose-lg max-w-none post-body" dangerouslySetInnerHTML={{ __html: post.content }} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mt-12 pt-8 border-t">
        <LikeButton postId={post.id} initialLikes={post.likes} />
        <ShareButtons title={post.title} path={postPath(post.slug)} />
      </div>

      <RelatedPosts category={post.category} posts={related} />
      <div className="mt-16">
        <NewsletterSignup />
      </div>
    </article>
  );
}
