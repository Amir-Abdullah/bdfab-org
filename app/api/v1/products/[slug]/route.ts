import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/lib/mock-data';
import { proxyToBackend } from '@/lib/backend-proxy';

/**
 * GET /api/v1/products/:slug
 * Served from the backend database. The bundled demo catalogue is used ONLY when the
 * backend is unreachable (502) so local UI development works without the API running.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const upstream = await proxyToBackend(req, `/products/${encodeURIComponent(decodedSlug)}`);
  if (upstream.status !== 502) return upstream;

  const product = PRODUCTS.find((p) => p.slug === decodedSlug || p.id === decodedSlug);
  if (!product) {
    return NextResponse.json({ success: false, error: { message: 'Product not found' } }, { status: 404 });
  }
  return NextResponse.json({ success: true, product, data: product, message: 'Product fetched (demo data)' });
}

export const dynamic = 'force-dynamic';
