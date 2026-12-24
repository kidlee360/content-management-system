import { NextResponse } from 'next/server';
import { getAdmin, notAdmin } from '@/lib/auth';

// Tells the browser whether the signed-in user is an admin.
export async function GET(req: Request) {
  const admin = await getAdmin(req);
  if (!admin) return notAdmin();
  return NextResponse.json({ id: admin.id, email: admin.email });
}
