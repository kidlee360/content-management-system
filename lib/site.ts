// One place for the publication's name and the links between pages.
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'ContentCMS';
export const SITE_TAGLINE = 'Stories, ideas and notes worth keeping';

export const postPath = (slug: string) => `/blog/${encodeURIComponent(slug)}`;
export const categoryPath = (category: string) => `/?category=${encodeURIComponent(category)}`;

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
}
