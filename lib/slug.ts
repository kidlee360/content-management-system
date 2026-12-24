import pool from './db';

export function slugify(text: string) {
  return (text || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** A slug no other post uses. Pass the post's own id when editing. */
export async function uniqueSlug(wanted: string, title: string, ownId?: number | string) {
  const base = slugify(wanted) || slugify(title) || 'post';
  let candidate = base;
  for (let n = 2; n < 100; n++) {
    const clash = await pool.query(
      'SELECT 1 FROM posts WHERE slug = $1 AND ($2::int IS NULL OR id <> $2::int)',
      [candidate, ownId ?? null]
    );
    if (!clash.rowCount) return candidate;
    candidate = `${base}-${n}`;
  }
  return `${base}-${Date.now()}`;
}
