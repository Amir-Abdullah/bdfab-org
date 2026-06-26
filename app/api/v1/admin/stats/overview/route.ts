import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      totalRevenue: 145200,
      ordersToday: 12,
      newCustomersThisMonth: 87,
      pendingOrders: 5,
      pendingQuotations: 8,
      activePrintJobs: 14,
      totalProducts: 96,
      totalUsers: 342
    },
    message: 'Stats fetched'
  });
}
