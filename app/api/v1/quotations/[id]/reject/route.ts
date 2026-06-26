import { NextRequest, NextResponse } from 'next/server';
import { globalQuotations } from '@/lib/quotations-store';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const quoteIdx = globalQuotations.findIndex((q) => q.id === id);

  if (quoteIdx > -1) {
    globalQuotations[quoteIdx].status = 'REJECTED';
    return NextResponse.json({ success: true, data: globalQuotations[quoteIdx] });
  }

  return NextResponse.json({ success: false, message: 'Quotation not found' }, { status: 404 });
}
