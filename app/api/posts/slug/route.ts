import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdmin } from '@/lib/auth';

// Public: a published post by slug. A signed-in admin can also preview drafts.
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('slug');
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 });
  try {
    const result = await pool.query('SELECT * FROM posts WHERE slug = $1 LIMIT 1', [slug]);
    const post = result.rows[0];
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (post.status !== 'published' && !(await getAdmin(req))) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(post, { status: 200 });
  } catch (error) {
    console.error('Post by slug error:', error);
    return NextResponse.json({ error: 'Could not load the post' }, { status: 500 });
  }
}
