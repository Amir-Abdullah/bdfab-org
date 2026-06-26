import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: { id: 'mock-cart', items: [], subtotal: 0, itemCount: 0 },
    message: 'Cart fetched'
  });
}

export async function POST() {
  return NextResponse.json({ success: true, data: {}, message: 'Item added' });
}

export async function DELETE() {
  return NextResponse.json({ success: true, data: null, message: 'Cart cleared' });
}
