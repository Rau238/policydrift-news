import { NextRequest, NextResponse } from 'next/server';
import { getBackendCandidates, getPrimaryBackendUrl } from '@newsfree365/shared';

export interface JsonProxyOptions {
  cacheControl?: string;
  forwardClientHeaders?: boolean;
  fallbackBody?: Record<string, unknown>;
}

/**
 * Try each backend candidate in order until an `res.ok` response is returned,
 * returning parsed JSON or passing through the fallback body on 502.
 */
export async function proxyJsonCandidates(
  req: NextRequest,
  backendPathWithQuery: string,
  options: JsonProxyOptions = {}
) {
  const candidates = getBackendCandidates();
  const forwardHeaders: Record<string, string> = { Accept: 'application/json' };
  if (options.forwardClientHeaders) {
    forwardHeaders['x-forwarded-for'] =
      req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '';
    forwardHeaders['user-agent'] = req.headers.get('user-agent') || '';
  }

  let body: string | undefined;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = await req.text().catch(() => '');
    forwardHeaders['Content-Type'] = req.headers.get('content-type') || 'application/json';
  }

  let lastStatus = 502;
  let lastData: unknown = null;
  let lastBody: string | undefined;
  let lastErr: string | undefined;

  for (const base of candidates) {
    const url = `${base}${backendPathWithQuery}`;
    try {
      const res = await fetch(url, {
        method: req.method,
        headers: forwardHeaders,
        body,
        cache: 'no-store',
      });
      const text = await res.text();
      if (!res.ok) {
        lastStatus = res.status >= 400 && res.status < 600 ? res.status : 502;
        lastBody = text.slice(0, 200);
        try {
          lastData = JSON.parse(text);
        } catch {
          // ignore
        }
        continue;
      }
      const data = JSON.parse(text);
      return NextResponse.json(data, {
        status: res.status,
        headers: options.cacheControl ? { 'Cache-Control': options.cacheControl } : undefined,
      });
    } catch (err) {
      lastErr = err instanceof Error ? err.message : 'fetch failed';
    }
  }

  return NextResponse.json(
    lastData || {
      ...(options.fallbackBody || { error: 'Could not reach NewsFree365 API' }),
      tried: candidates,
      lastStatus,
      lastError: lastErr,
      lastUpstream: lastBody,
    },
    { status: lastStatus }
  );
}

/**
 * Proxy SSE (`text/event-stream`) or JSON GET responses from backend sports hubs.
 */
export async function proxySportsStream(backendPathWithQuery: string, errorLabel = 'Backend unavailable') {
  for (const base of getBackendCandidates()) {
    const url = `${base}${backendPathWithQuery}`;
    try {
      const res = await fetch(url, {
        cache: 'no-store',
        headers: { Accept: 'text/event-stream, application/json, */*' },
      });
      if (!res.ok) continue;

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/event-stream')) {
        const { readable, writable } = new TransformStream();
        res.body?.pipeTo(writable).catch(() => { });
        return new Response(readable, {
          status: 200,
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
          },
        });
      }

      const data = await res.json();
      return NextResponse.json(data, {
        status: res.status,
        headers: {
          'Cache-Control': res.headers.get('cache-control') || 'public, max-age=3',
        },
      });
    } catch {
      // try next candidate
    }
  }

  return NextResponse.json({ ok: false, error: errorLabel }, { status: 502 });
}

/**
 * Direct passthrough proxy (POST/PUT/DELETE/GET) preserving upstream text & headers.
 */
export async function proxyPassthrough(
  req: NextRequest,
  backendPathWithQuery: string,
  opts: { errorMessage?: string; extraHeaders?: Record<string, string>; cacheControl?: string } = {}
) {
  const url = `${getPrimaryBackendUrl()}${backendPathWithQuery}`;
  const headers: Record<string, string> = {};
  req.headers.forEach((val: string, key: string) => {
    if (!['host', 'connection', 'content-length'].includes(key.toLowerCase())) {
      headers[key] = val;
    }
  });
  if (opts.extraHeaders) {
    Object.assign(headers, opts.extraHeaders);
  }

  try {
    let body: BodyInit | undefined;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      body = await req.text();
      headers['content-type'] = headers['content-type'] || 'application/json';
    }
    const res = await fetch(url, {
      method: req.method,
      headers,
      body,
      cache: 'no-store',
    });
    const data = await res.text();
    const responseHeaders: Record<string, string> = {
      'content-type': res.headers.get('content-type') || 'application/json',
    };
    if (opts.cacheControl && res.ok) {
      responseHeaders['Cache-Control'] = opts.cacheControl;
    }
    return new NextResponse(data, { status: res.status, headers: responseHeaders });
  } catch (err) {
    console.error(`[proxyPassthrough] ${url}:`, err);
    return NextResponse.json(
      { ok: false, error: opts.errorMessage || 'Backend service unavailable' },
      { status: 502 }
    );
  }
}
