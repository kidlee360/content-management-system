"use client";

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import supabase from '@/lib/supabaseClient';
import api from '@/lib/api';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Only follow a "next" that stays inside this site.
  const nextParam = searchParams.get('next') || '';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/admin/dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError(signInError.message);
      setBusy(false);
      return;
    }
    try {
      await api.get('/api/admin/me');
      router.replace(next);
    } catch {
      await supabase.auth.signOut();
      setError('This account is not an admin of this site.');
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <form onSubmit={handleLogin} className="p-8 sm:p-10 bg-card border border-rule w-full max-w-sm">
        <h1 className="headline text-walnut text-4xl mb-2 text-center">Sign in</h1>
        <p className="italic text-muted text-center mb-8">For the people who write here.</p>
        <label className="block text-sm font-semibold text-walnut mb-1" htmlFor="email">Email</label>
        <input
          id="email" type="email" required autoComplete="email" value={email}
          className="field w-full mb-5"
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="block text-sm font-semibold text-walnut mb-1" htmlFor="password">Password</label>
        <input
          id="password" type="password" required autoComplete="current-password" value={password}
          className="field w-full mb-6"
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p role="alert" className="text-sm text-danger mb-4">{error}</p>}
        <button disabled={busy} className="btn btn-primary w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-24 text-center italic text-muted">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
