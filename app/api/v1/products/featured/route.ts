import { NextResponse } from 'next/server';
import { mockProducts } from '@/lib/mock-data';

export async function GET() {
  const featured = mockProducts.filter(p => p.isFeatured).slice(0, 8);
  return NextResponse.json({
    success: true,
    data: featured,
    message: 'Featured products fetched'
  });
}
