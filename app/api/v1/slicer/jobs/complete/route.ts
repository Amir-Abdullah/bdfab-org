import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

// No default: if SLICER_SECRET is unset every request is rejected.
const VALID_SECRET = process.env.SLICER_SECRET;

const materialRates: Record<string, number> = {
  PLA: 4.0,
  PETG: 8.0,
  ABS: 6.0,
  TPU: 10.0,
  NYLON: 15.0,
  RESIN: 12.0,
};

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-slicer-secret');
  if (!secret || secret !== VALID_SECRET) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or missing x-slicer-secret header' } },
      { status: 401 }
    );
  }

  try {
    const dto = await req.json();
    const { data: q, error: fetchErr } = await supabaseAdmin
      .from('Quotation')
      .select('*')
      .eq('id', dto.quotationId)
      .single();

    if (fetchErr || !q) {
      return NextResponse.json(
        { success: false, error: { message: `Quotation ${dto.quotationId} not found` } },
        { status: 404 }
      );
    }

    if (!dto.success) {
      const { data: updated } = await supabaseAdmin
        .from('Quotation')
        .update({
          status: 'AUTO_PRICED',
          adminNotes: q.adminNotes
            ? `${q.adminNotes}\n[Slicer Error]: ${dto.error || 'Failed to slice geometry'}`
            : `[Slicer Error]: ${dto.error || 'Failed to slice geometry'}`,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', dto.quotationId)
        .select()
        .single();

      return NextResponse.json({
        success: true,
        data: updated,
        message: 'Slicing reported failure; quotation reverted to algorithmic estimate',
      });
    }

    // 1. Calculate Exact Material Cost
    const rate = materialRates[q.material.toUpperCase()] || 4.0;
    const exactWeightG = Number(dto.filamentWeightG || q.estimatedWeightG || 10);
    const materialCost = Number((exactWeightG * rate).toFixed(2));

    // 2. Calculate Exact Machine Print Time Cost (150 BDT base setup + 25 BDT/hour of active print time)
    const printHours = (dto.printTimeSeconds || 3600) / 3600;
    const timeCost = Number((150 + printHours * 25).toFixed(2));

    // 3. Compute Total Unit & Multi-quantity Price
    const quantity = Math.max(1, q.quantity || 1);
    const unitPrice = Math.round(materialCost + timeCost);
    const totalPrice = Math.max(150, unitPrice * quantity);

    // 4. Calculate estimated delivery days
    const estimatedDays = printHours > 12 ? 3 : 2;

    const slicerMetrics = {
      filamentWeightG: exactWeightG,
      filamentLengthMm: dto.filamentLengthMm || null,
      filamentVolumeCm3: dto.filamentVolumeCm3 || null,
      printTimeSeconds: dto.printTimeSeconds || null,
      estimatedPrintTimeFormatted: dto.estimatedPrintTimeFormatted || null,
      layerCount: dto.layerCount || null,
      slicedAt: new Date().toISOString(),
    };

    const { data: updated, error: updateErr } = await supabaseAdmin
      .from('Quotation')
      .update({
        status: 'EXACT_PRICED',
        materialCost,
        printTimeCost: timeCost,
        totalPrice,
        estimatedWeightG: exactWeightG,
        estimatedDays,
        slicerMetrics,
        updatedAt: new Date().toISOString(),
      })
      .eq('id', dto.quotationId)
      .select('*, upload:Upload(*)')
      .single();

    if (updateErr) {
      return NextResponse.json({ success: false, error: { message: updateErr.message } }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Slicing completed and quotation updated to EXACT_PRICED',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}
