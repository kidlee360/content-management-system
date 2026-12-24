import { NextResponse } from 'next/server';
import pool from '@/lib/db';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Public: unsubscribe with the private token from the email link.
export async function POST(request: Request) {
  try {
    const { token } = await request.json().catch(() => ({}));
    if (!token || !UUID.test(String(token))) {
      return NextResponse.json({ error: 'This unsubscribe link is not valid.' }, { status: 400 });
    }
    const result = await pool.query('DELETE FROM subscribers WHERE unsubscribe_token = $1', [String(token)]);
    if (!result.rowCount) {
      // Already gone, or never existed. Either way the person is not subscribed.
      return NextResponse.json({ message: 'You are not subscribed.' });
    }
    return NextResponse.json({ message: 'Unsubscribed' });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
