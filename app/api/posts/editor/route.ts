import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdmin, notAdmin } from '@/lib/auth';

// Admin: one post by id, for the editor.
export async function GET(req: Request) {
  if (!(await getAdmin(req))) return notAdmin();
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  try {
    const result = await pool.query('SELECT * FROM posts WHERE id = $1 LIMIT 1', [id]);
    if (!result.rowCount) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(result.rows[0], { status: 200 });
  } catch (error) {
    console.error('Editor load error:', error);
    return NextResponse.json({ error: 'Could not load the post' }, { status: 500 });
  }
}
