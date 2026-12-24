"use client";

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import supabase from '@/lib/supabaseClient';
import api from '@/lib/api';

/** Shows its children only to a signed-in admin; everyone else goes to /login. */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<'checking' | 'ok'>('checking');

  useEffect(() => {
    let cancelled = false;
    const toLogin = () => router.replace(`/login?next=${encodeURIComponent(pathname || '/admin/dashboard')}`);

    const check = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return toLogin();
      try {
        await api.get('/api/admin/me');
        if (!cancelled) setState('ok');
      } catch {
        toLogin();
      }
    };
    check();

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') toLogin();
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [router, pathname]);

  if (state === 'checking') return <div className="p-24 text-center italic text-muted">Checking your sign-in…</div>;
  return <>{children}</>;
}
