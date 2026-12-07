'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

function sanitizeMessage(msg?: string): string {
  if (!msg) return 'An unexpected error occurred.';
  return msg.replace(/https?:\/\/\S+/g, '[url]').slice(0, 240);
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string; requestId?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[Admin ErrorBoundary]', error);
    } else {
      fetch('/api/log/client-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: error?.message || 'Unknown client error',
          stack: error?.stack,
          url: typeof window !== 'undefined' ? window.location.href : undefined,
          requestId: error?.requestId || error?.digest,
        }),
      }).catch(() => {});
    }
  }, [error]);

  const requestId = error?.requestId || error?.digest;

  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-950/80 p-6 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-100">Something went wrong</h2>
        <p className="mt-2 text-sm text-slate-400">{sanitizeMessage(error?.message)}</p>
        {requestId && (
          <p className="mt-2 font-mono text-xs text-slate-500">Request ID: {requestId}</p>
        )}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-500"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
