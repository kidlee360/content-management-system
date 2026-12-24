import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdmin, notAdmin } from '@/lib/auth';

// Admin: every post, drafts included, newest first.
export async function GET(req: Request) {
  if (!(await getAdmin(req))) return notAdmin();
  try {
    const result = await pool.query(
      `SELECT id, title, slug, status, views, likes, category, created_at, updated_at, published_at
       FROM posts ORDER BY created_at DESC`
    );
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Admin list error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}
