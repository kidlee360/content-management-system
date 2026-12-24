import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// Public: count a view of a published post.
export async function POST(request: Request) {
  try {
    const { slug } = await request.json().catch(() => ({}));
    if (!slug) return NextResponse.json({ error: 'Slug required' }, { status: 400 });

    const result = await pool.query(
      `UPDATE posts SET views = COALESCE(views, 0) + 1
       WHERE slug = $1 AND status = 'published' RETURNING views`,
      [String(slug)]
    );
    return NextResponse.json({ views: result.rows[0]?.views || 0 });
  } catch (error) {
    console.error('View count error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
