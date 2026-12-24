import { NextResponse } from 'next/server';
import pool from '@/lib/db';

// Public: up to three other published posts in the same category.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const currentId = Number(searchParams.get('currentId'));
  if (!category || !currentId) {
    return NextResponse.json({ error: 'Missing category or currentId' }, { status: 400 });
  }
  try {
    const result = await pool.query(
      `SELECT id, title, slug, created_at, published_at, featured_image_url FROM posts
       WHERE category = $1 AND id <> $2 AND status = 'published'
       ORDER BY COALESCE(published_at, created_at) DESC LIMIT 3`,
      [category, currentId]
    );
    return NextResponse.json(result.rows, { status: 200 });
  } catch (error) {
    console.error('Related posts error:', error);
    return NextResponse.json({ error: 'Could not load related posts' }, { status: 500 });
  }
}
