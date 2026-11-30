import { NextRequest, NextResponse } from 'next/server';
import { mockProducts } from '@/lib/mock-data';
import { proxyToBackend } from '@/lib/backend-proxy';

/**
 * GET /api/v1/products/featured
 * Served from the backend database; demo data only when the backend is unreachable (502).
 */
export async function GET(req: NextRequest) {
  const upstream = await proxyToBackend(req, '/products/featured');
  if (upstream.status !== 502) return upstream;

  const featured = mockProducts.filter((p) => p.isFeatured).slice(0, 8);
  return NextResponse.json({ success: true, data: featured, message: 'Featured products fetched (demo data)' });
}

export const dynamic = 'force-dynamic';
