import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { notifyNewSubscriber } from '@/lib/newsletter';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public: join the newsletter.
export async function POST(request: Request) {
  try {
    const { email } = await request.json().catch(() => ({}));
    const clean = String(email || '').trim().toLowerCase();
    if (!EMAIL.test(clean) || clean.length > 254) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const result = await pool.query(
      'INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING RETURNING id',
      [clean]
    );
    if (!result.rowCount) {
      return NextResponse.json({ message: 'You are already subscribed.' }, { status: 200 });
    }

    await notifyNewSubscriber(clean);
    return NextResponse.json({ message: 'Subscribed' }, { status: 201 });
  } catch (error) {
    console.error('Newsletter signup error:', error);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
