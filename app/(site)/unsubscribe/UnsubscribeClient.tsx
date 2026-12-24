"use client";

import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function UnsubscribeClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    axios
      .post('/api/unsubscribe', { token })
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="max-w-md mx-auto mt-20 p-8 text-center bg-white rounded-xl shadow-sm border">
      {status === 'loading' && <p>Processing your request...</p>}

      {status === 'success' && (
        <>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">You&apos;re unsubscribed</h1>
          <p className="text-gray-600">You won&apos;t get the newsletter any more. Sorry to see you go!</p>
        </>
      )}

      {status === 'error' && (
        <>
          <h1 className="text-2xl font-bold text-red-600 mb-4">That link didn&apos;t work</h1>
          <p className="text-gray-600">Please use the unsubscribe link from the newest email you received.</p>
        </>
      )}
    </div>
  );
}
