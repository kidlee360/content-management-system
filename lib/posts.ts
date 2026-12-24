import 'server-only';
import DOMPurify from 'isomorphic-dompurify';
import pool from './db';

export type PostSummary = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  featured_image_url: string | null;
  published_at: string | null;
  views: number;
  likes: number;
};

export type PostFull = PostSummary & { content: string; status: string; created_at: string; updated_at: string | null };

export function textExcerpt(html: string, length = 200) {
  const text = (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > length ? `${text.slice(0, length).replace(/\s+\S*$/, '')}…` : text;
}

export function cleanPostHtml(html: string) {
  return DOMPurify.sanitize(html || '', { ADD_ATTR: ['style', 'float', 'class'] });
}

const toIso = (d: unknown) => (d ? new Date(d as string).toISOString() : null);

function summary(row: any): PostSummary {
  return {
    id: row.id,
    title: (row.title || '').trim() || 'Untitled',
    slug: row.slug,
    category: row.category || 'General',
    excerpt: textExcerpt(row.content || ''),
    featured_image_url: row.featured_image_url || null,
    published_at: toIso(row.published_at || row.created_at),
    views: row.views || 0,
    likes: row.likes || 0,
  };
}

export async function getPublishedPosts(): Promise<PostSummary[]> {
  const result = await pool.query(
    `SELECT id, title, slug, category, content, featured_image_url, published_at, created_at, views, likes
     FROM posts WHERE status = 'published' AND slug <> ''
     ORDER BY COALESCE(published_at, created_at) DESC`
  );
  return result.rows.map(summary);
}

export async function getPublishedPost(slug: string): Promise<PostFull | null> {
  const result = await pool.query(
    `SELECT * FROM posts WHERE slug = $1 AND status = 'published' LIMIT 1`,
    [slug]
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    ...summary(row),
    content: cleanPostHtml(row.content),
    status: row.status,
    created_at: toIso(row.created_at)!,
    updated_at: toIso(row.updated_at),
  };
}

export async function getRelatedPosts(category: string, currentId: number): Promise<PostSummary[]> {
  const result = await pool.query(
    `SELECT id, title, slug, category, content, featured_image_url, published_at, created_at, views, likes
     FROM posts WHERE status = 'published' AND slug <> '' AND category = $1 AND id <> $2
     ORDER BY COALESCE(published_at, created_at) DESC LIMIT 3`,
    [category, currentId]
  );
  return result.rows.map(summary);
}
