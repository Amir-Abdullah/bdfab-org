import { NextRequest, NextResponse } from 'next/server';
import { globalQuotations } from '@/lib/quotations-store';

export async function GET(req: NextRequest) {
  // Check if we need to auto-price pending quotes for realistic simulation
  globalQuotations.forEach((q) => {
    if (q.status === 'PENDING') {
      const createdTime = new Date(q.createdAt).getTime();
      const differenceSeconds = (Date.now() - createdTime) / 1000;
      // Auto-price after 20 seconds for interactive demo purposes
      if (differenceSeconds > 20) {
        q.status = 'PRICED';
        q.totalPrice = Math.round((500 + q.fileSizeMb * 12 * q.quantity) * (q.priority === 'HIGH' ? 1.3 : 1));
        q.validUntil = new Date(Date.now() + 3600000 * 24 * 7).toISOString();
      }
    }
  });

  return NextResponse.json({ success: true, data: globalQuotations });
}

export async function POST(req: NextRequest) {
  try {
    const config = await req.json();
    
    const id = `QUO-${Math.floor(Math.random() * 9000) + 1000}`;
    const newQuotation = {
      id,
      fileName: config.fileName || 'custom_mesh.stl',
      fileSizeMb: config.fileSizeMb || 5.0,
      material: config.material || 'PLA (Polylactic Acid)',
      color: config.color || 'Cosmic Black',
      resolution: config.resolution || 'Standard (0.20mm)',
      infill: config.infill || '20%',
      quantity: config.quantity || 1,
      priority: config.priority || 'MEDIUM',
      specialInstructions: config.specialInstructions || '',
      status: 'PENDING' as const,
      totalPrice: null,
      validUntil: null,
      printTrackingId: null,
      createdAt: new Date().toISOString()
    };

    globalQuotations.unshift(newQuotation);

    return NextResponse.json({ success: true, data: newQuotation });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
