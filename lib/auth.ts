import { createClient, type User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import pool from './db';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

/**
 * Returns the signed-in admin for this request, or null.
 * The browser sends its Supabase access token as "Authorization: Bearer ...".
 * Supabase checks the token, then we check the user is listed in admin_users.
 */
export async function getAdmin(req: Request): Promise<User | null> {
  const header = req.headers.get('authorization') || '';
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return null;

    const result = await pool.query('SELECT 1 FROM admin_users WHERE user_id = $1', [data.user.id]);
    return result.rowCount ? data.user : null;
  } catch (err) {
    console.error('Admin check failed:', err);
    return null;
  }
}

export function notAdmin() {
  return NextResponse.json({ error: 'Please sign in as an admin.' }, { status: 401 });
}
