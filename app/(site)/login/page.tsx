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
      <form onSubmit={handleLogin} className="p-8 bg-white rounded-xl shadow-lg border w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-6 text-center">Admin sign in</h1>
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">Email</label>
        <input
          id="email" type="email" required autoComplete="email" value={email}
          className="w-full p-2 mb-4 border rounded outline-none focus:ring-2 ring-blue-500"
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">Password</label>
        <input
          id="password" type="password" required autoComplete="current-password" value={password}
          className="w-full p-2 mb-6 border rounded outline-none focus:ring-2 ring-blue-500"
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        <button disabled={busy} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition disabled:opacity-50">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
