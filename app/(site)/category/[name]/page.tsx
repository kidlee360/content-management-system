import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getPublishedPosts } from "@/lib/posts";
import { categoryPath } from "@/lib/site";
import SectionNav from "../../../components/SectionNav";
import { StoryGrid } from "../../../components/StoryCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  const category = decodeURIComponent(name);
  return { title: category, alternates: { canonical: categoryPath(category) } };
}

export default async function CategoryPage({ params }: Props) {
  const { name } = await params;
  const category = decodeURIComponent(name);
  const [all, categories] = await Promise.all([getPublishedPosts(), getCategories()]);
  const posts = all.filter((p) => p.category === category);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8">
      <header className="pt-12 sm:pt-16 pb-8 text-center border-b-[3px] border-double border-walnut">
        <p className="italic text-muted text-lg">The section</p>
        <h1 className="headline text-walnut text-[clamp(2.8rem,8vw,6rem)] mt-1">{category}</h1>
        <p className="text-sm text-muted mt-4">{posts.length} {posts.length === 1 ? "story" : "stories"}</p>
      </header>
      <SectionNav categories={categories} current={category} />
      {posts.length === 0 ? (
        <div className="text-center py-24">
          <p className="italic text-muted text-xl mb-8">Nothing has been published in this section yet.</p>
          <Link href="/" className="btn btn-quiet">See all stories</Link>
        </div>
      ) : (
        <section className="py-12">
          <StoryGrid posts={posts} showCategory={false} />
        </section>
      )}
    </div>
  );
}
