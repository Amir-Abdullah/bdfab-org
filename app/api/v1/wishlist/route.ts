import { NextResponse } from 'next/server';
import { mockProducts } from '@/lib/mock-data';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: mockProducts.slice(0, 3).map(p => ({ id: `wl-${p.id}`, productId: p.id, product: p })),
    message: 'Wishlist fetched'
  });
}

export async function POST() {
  return NextResponse.json({ success: true, data: { id: 'new-wl-item' }, message: 'Added to wishlist' }, { status: 201 });
}
