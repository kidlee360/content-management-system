import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// Public: add one like to a published post.
export async function POST(request: Request) {
  try {
    const { postId } = await request.json().catch(() => ({}));
    const id = Number(postId);
    if (!id) return NextResponse.json({ error: 'Missing post id' }, { status: 400 });

    const result = await pool.query(
      `UPDATE posts SET likes = COALESCE(likes, 0) + 1
       WHERE id = $1 AND status = 'published' RETURNING likes`,
      [id]
    );
    if (!result.rowCount) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    return NextResponse.json({ likes: result.rows[0].likes }, { status: 200 });
  } catch (error) {
    console.error('Like error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
