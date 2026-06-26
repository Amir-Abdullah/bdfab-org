import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    success: true,
    data: {
      id: crypto.randomUUID(),
      orderNumber: `BDFAB-${Date.now()}`,
      status: 'PENDING',
      totalAmount: 960.00,
      paymentMethod: 'COD',
      paymentStatus: 'UNPAID'
    },
    message: 'Order placed successfully'
  }, { status: 201 });
}
