import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json({
    success: true,
    data: {
      id,
      orderNumber: `BDFAB-${Date.now()}`,
      status: 'PENDING',
      totalAmount: 960.00,
      paymentMethod: 'COD',
      paymentStatus: 'UNPAID',
      createdAt: new Date().toISOString()
    },
    message: 'Order fetched successfully'
  });
}
