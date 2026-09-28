import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 1. Fetch quotation and upload information
    const { data: quotation, error: qErr } = await supabaseAdmin
      .from('Quotation')
      .select('*, upload:Upload(*)')
      .eq('id', id)
      .single();

    if (qErr || !quotation) {
      return NextResponse.json(
        { success: false, error: { message: qErr?.message || 'Quotation not found' } },
        { status: 404 }
      );
    }

    // Mark as SLICING_QUEUED first
    await supabaseAdmin
      .from('Quotation')
      .update({
        status: 'SLICING_QUEUED',
        updatedAt: new Date().toISOString(),
      })
      .eq('id', id);

    const slicerUrl = process.env.SLICER_SERVICE_URL;
    const slicerSecret = process.env.SLICER_SECRET || 'bdfab-slicer-secret-key-2026';
    const stlUrl = quotation.upload?.storagePath;

    if (slicerUrl && stlUrl) {
      const cleanUrl = slicerUrl.replace(/\/+$/, '');
      try {
        // Direct on-demand slicing request with 45s timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);

        const sliceRes = await fetch(`${cleanUrl}/slice-direct`, {
          method: 'POST',
          headers: {
            'x-slicer-secret': slicerSecret,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            quotationId: quotation.id,
            stlUrl: stlUrl,
            material: quotation.material || 'PLA',
            infillPercentage: quotation.infillPercentage ?? 20,
            resolution: quotation.resolution || 'STANDARD',
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (sliceRes.ok) {
          // Fetch the refreshed quotation record updated by the slicer
          const { data: updatedRecord } = await supabaseAdmin
            .from('Quotation')
            .select('*, upload:Upload(*)')
            .eq('id', id)
            .single();

          if (updatedRecord && updatedRecord.status === 'EXACT_PRICED') {
            return NextResponse.json({
              success: true,
              data: updatedRecord,
              message: 'Exact price calculated and verified via PrusaSlicer machine metrics',
            });
          }
        }
      } catch (sliceErr: any) {
        console.warn('⚠️ Direct slice call in-flight or timed out (falling back to background worker):', sliceErr.message);
        // Also trigger /wake just in case
        fetch(`${cleanUrl}/trigger`, {
          method: 'POST',
          headers: { 'x-slicer-secret': slicerSecret },
        }).catch(() => {});
      }
    }

    // Fallback: return current state while background worker processes
    const { data: currentQuote } = await supabaseAdmin
      .from('Quotation')
      .select('*, upload:Upload(*)')
      .eq('id', id)
      .single();

    return NextResponse.json({
      success: true,
      data: currentQuote,
      message: 'Quotation submitted to slicer engine',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}
