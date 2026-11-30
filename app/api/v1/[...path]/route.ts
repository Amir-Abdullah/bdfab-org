import { NextRequest } from 'next/server';
import { proxyToBackend } from '@/lib/backend-proxy';

/**
 * Catch-all proxy: any `/api/v1/*` request that has no dedicated route handler is forwarded
 * to the NestJS backend. Dedicated handlers (e.g. `users/[id]/role`, `uploads/presigned`,
 * `slicer/jobs/*`) take precedence over this file in the Next.js App Router.
 */
async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  return proxyToBackend(req, '/' + path.map(encodeURIComponent).join('/'));
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;

