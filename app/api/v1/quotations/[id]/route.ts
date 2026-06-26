import { NextRequest, NextResponse } from 'next/server';
import { globalQuotations } from '@/lib/quotations-store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // Auto-price pending quotes when viewing them for dynamic behavior
  globalQuotations.forEach((q) => {
    if (q.status === 'PENDING') {
      const createdTime = new Date(q.createdAt).getTime();
      const differenceSeconds = (Date.now() - createdTime) / 1000;
      if (differenceSeconds > 15) {
        q.status = 'PRICED';
        q.totalPrice = Math.round((450 + q.fileSizeMb * 15 * q.quantity) * (q.priority === 'HIGH' ? 1.25 : 1));
        q.validUntil = new Date(Date.now() + 3600000 * 24 * 5).toISOString();
      }
    }
  });

  const quote = globalQuotations.find((q) => q.id === id);

  if (!quote) {
    // Return a default mock so UI always receives something
    const fallbackQuote = {
      id,
      fileName: 'assembly_gearbox.stl',
      fileSizeMb: 8.5,
      material: 'PLA (Polylactic Acid)',
      color: 'Cosmic Black',
      resolution: 'Standard (0.20mm)',
      infill: '20% Density',
      quantity: 1,
      priority: 'MEDIUM',
      status: 'PRICED',
      totalPrice: 480,
      validUntil: new Date(Date.now() + 3600000 * 24 * 5).toISOString(),
      printTrackingId: `PRT-${Math.floor(Math.random() * 900) + 100}`,
      createdAt: new Date().toISOString()
    };
    return NextResponse.json({ success: true, data: fallbackQuote });
  }

  return NextResponse.json({ success: true, data: quote });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const quoteIdx = globalQuotations.findIndex((q) => q.id === id);

    if (quoteIdx > -1) {
      globalQuotations[quoteIdx] = {
        ...globalQuotations[quoteIdx],
        ...body,
      };
      return NextResponse.json({ success: true, data: globalQuotations[quoteIdx] });
    }

    return NextResponse.json({ success: false, message: 'Quotation not found' }, { status: 404 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
