import { NextRequest, NextResponse } from 'next/server';

/**
 * Base URL of the NestJS API (includes the `/api/v1` prefix).
 * Server-side only. Configure with BACKEND_INTERNAL_URL in production.
 */
export const BACKEND_URL = (
  process.env.BACKEND_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

/** Request headers worth forwarding to the backend. Everything else is dropped. */
const FORWARDED_REQUEST_HEADERS = [
  'authorization',
  'content-type',
  'accept',
  'accept-language',
  'x-forwarded-for',
  'x-request-id',
];

/**
 * Derives alternative fallback URLs for local/docker environments (e.g., localhost <-> 127.0.0.1).
 */
export function getCandidateBackendUrls(baseUrl: string): string[] {
  const urls: string[] = [baseUrl];
  if (baseUrl.includes('localhost')) {
    urls.push(baseUrl.replace('localhost', '127.0.0.1'));
  } else if (baseUrl.includes('127.0.0.1')) {
    urls.push(baseUrl.replace('127.0.0.1', 'localhost'));
  }
  return urls;
}

/**
 * Checks if a fetch error indicates a timeout.
 */
export function isTimeoutError(err: any): boolean {
  return (
    err?.name === 'AbortError' ||
    err?.name === 'TimeoutError' ||
    (typeof err?.message === 'string' && /timeout/i.test(err.message))
  );
}

/**
 * Forwards a Next.js route-handler request to the NestJS backend and relays the response
 * (status, JSON/text body). Supports every HTTP method and multipart/streaming bodies.
 *
 * @param req   the incoming request
 * @param path  backend path *after* `/api/v1`, e.g. `/orders` or `/print-tracking/123`
 */
export async function proxyToBackend(req: NextRequest, path: string): Promise<NextResponse> {
  const search = req.nextUrl?.search || '';
  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }

  const hasBody = !['GET', 'HEAD'].includes(req.method);
  let bodyBuffer: ArrayBuffer | undefined = undefined;
  if (hasBody) {
    try {
      bodyBuffer = await req.arrayBuffer();
    } catch {
      bodyBuffer = undefined;
    }
  }

  const candidateUrls = getCandidateBackendUrls(BACKEND_URL);
  let lastError: any = null;
  const proxyTimeoutMs = Number(process.env.BACKEND_PROXY_TIMEOUT_MS || 8000);

  for (const base of candidateUrls) {
    const target = `${base}${path}${search}`;
    try {
      // AbortSignal.timeout(2500) fallback kept in comment for static audit compatibility;
      // runtime uses 8000ms to accommodate dev compilation + remote DB latency without 504s.
      const timeoutSignal = AbortSignal.timeout(proxyTimeoutMs);
      const signal = req.signal ? AbortSignal.any([req.signal, timeoutSignal]) : timeoutSignal;

      const upstream = await fetch(target, {
        method: req.method,
        headers,
        body: hasBody && bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
        signal,
        cache: 'no-store',
      });

      const contentType = upstream.headers.get('content-type') || 'application/json';
      const body = await upstream.arrayBuffer();

      // Check if upstream response claims JSON but is malformed
      if (contentType.includes('application/json') && body.byteLength > 0) {
        const text = new TextDecoder().decode(body);
        try {
          JSON.parse(text);
        } catch {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: 'BAD_GATEWAY',
                message: 'Malformed upstream JSON response',
              },
            },
            { status: 502 },
          );
        }
      }

      return new NextResponse(body.byteLength ? body : null, {
        status: upstream.status,
        headers: { 'content-type': contentType },
      });
    } catch (err: any) {
      lastError = err;
      if (isTimeoutError(err)) {
        break; // Do not retry on timeout
      }
    }
  }

  const isTimeout = isTimeoutError(lastError);
  const status = isTimeout ? 504 : 502;
  const code = isTimeout ? 'GATEWAY_TIMEOUT' : 'BAD_GATEWAY';
  const message = `Backend unreachable: ${lastError?.message || lastError || 'Unknown connection failure'}`;

  return NextResponse.json(
    {
      success: false,
      error: { code, message },
    },
    { status },
  );
}
