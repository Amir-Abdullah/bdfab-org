import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    success: true,
    data: { id: 'mock-item', quantity: 1 },
    message: 'Item added to cart'
  });
}
