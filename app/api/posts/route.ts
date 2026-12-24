import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdmin, notAdmin } from '@/lib/auth';
import { uniqueSlug } from '@/lib/slug';
import { sendNewPostEmails, type NewsletterResult } from '@/lib/newsletter';

type Status = 'draft' | 'published';
const asStatus = (s: unknown): Status => (s === 'published' ? 'published' : 'draft');

// Public: published posts only.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const reportName = searchParams.get('reportName');
  if (reportName !== 'publishedPosts') {
    return NextResponse.json({ error: 'Invalid reportName parameter' }, { status: 400 });
  }
  try {
    const result = await pool.query(
      `SELECT * FROM posts WHERE status = 'published'
       ORDER BY COALESCE(published_at, created_at) DESC`
    );
    return NextResponse.json(result.rows, { status: 200 });
  } catch (error) {
    console.error('List posts error:', error);
    return NextResponse.json({ error: 'Could not load posts' }, { status: 500 });
  }
}

// Admin: create a post.
export async function POST(req: NextRequest) {
  if (!(await getAdmin(req))) return notAdmin();

  const body = await req.json().catch(() => ({}));
  const title = String(body.title || '').trim();
  if (!title) return NextResponse.json({ error: 'A title is needed.' }, { status: 400 });

  const status = asStatus(body.status);
  const category = String(body.category || '').trim() || 'General';

  try {
    const slug = await uniqueSlug(body.slug, title);
    const inserted = await pool.query(
      `INSERT INTO posts (title, content, slug, status, featured_image_url, category, created_at, updated_at, published_at)
       VALUES ($1, $2, $3, $4::text, $5, $6, now(), now(), CASE WHEN $4::text = 'published' THEN now() END)
       RETURNING *`,
      [title, body.content || '', slug, status, body.featuredImageUrl || null, category]
    );
    const post = inserted.rows[0];

    let newsletter: NewsletterResult | null = null;
    if (status === 'published') newsletter = await sendNewPostEmails(post);

    return NextResponse.json({ ...post, newsletter }, { status: 201 });
  } catch (error) {
    console.error('Create post error:', error);
    return NextResponse.json({ error: 'Could not save the post' }, { status: 500 });
  }
}

// Admin: update a post. The newsletter goes out the first time a post is published.
export async function PUT(req: NextRequest) {
  if (!(await getAdmin(req))) return notAdmin();

  const body = await req.json().catch(() => ({}));
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: 'Missing post id' }, { status: 400 });

  const title = String(body.title || '').trim();
  if (!title) return NextResponse.json({ error: 'A title is needed.' }, { status: 400 });

  const status = asStatus(body.status);
  const category = String(body.category || '').trim() || 'General';

  try {
    const existing = await pool.query('SELECT id, published_at FROM posts WHERE id = $1', [id]);
    if (!existing.rowCount) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    const firstPublish = status === 'published' && !existing.rows[0].published_at;

    const slug = await uniqueSlug(body.slug, title, id);
    const updated = await pool.query(
      `UPDATE posts
         SET title = $1, content = $2, slug = $3, status = $4::text, featured_image_url = $5, category = $6,
             updated_at = now(),
             published_at = CASE WHEN $4::text = 'published' THEN COALESCE(published_at, now()) ELSE published_at END
       WHERE id = $7
       RETURNING *`,
      [title, body.content || '', slug, status, body.featuredImageUrl || null, category, id]
    );
    const post = updated.rows[0];

    let newsletter: NewsletterResult | null = null;
    if (firstPublish) newsletter = await sendNewPostEmails(post);

    return NextResponse.json({ ...post, newsletter }, { status: 200 });
  } catch (error) {
    console.error('Update post error:', error);
    return NextResponse.json({ error: 'Could not save the post' }, { status: 500 });
  }
}

// Admin: delete a post.
export async function DELETE(req: NextRequest) {
  if (!(await getAdmin(req))) return notAdmin();

  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'Missing post id' }, { status: 400 });

  try {
    const result = await pool.query('DELETE FROM posts WHERE id = $1', [id]);
    if (!result.rowCount) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    return NextResponse.json({ message: 'Post deleted' });
  } catch (error) {
    console.error('Delete post error:', error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
