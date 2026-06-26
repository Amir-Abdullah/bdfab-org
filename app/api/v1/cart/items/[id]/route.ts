import { NextResponse } from 'next/server';

export async function PATCH() {
  return NextResponse.json({ success: true, message: 'Item quantity updated' });
}

export async function DELETE() {
  return NextResponse.json({ success: true, message: 'Item removed from cart' });
}
