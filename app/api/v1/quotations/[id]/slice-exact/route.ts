import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { data: updated, error } = await supabaseAdmin
      .from('Quotation')
      .update({
        status: 'SLICING_QUEUED',
        updatedAt: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*, upload:Upload(*)')
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { success: false, error: { message: error?.message || 'Quotation not found' } },
        { status: 404 }
      );
    }

    // On-demand wake trigger for Render Docker Slicer
    const slicerUrl = process.env.SLICER_SERVICE_URL;
    const slicerSecret = process.env.SLICER_SECRET || 'bdfab-slicer-secret-key-2026';
    if (slicerUrl) {
      fetch(`${slicerUrl.replace(/\/+$/, '')}/trigger`, {
        method: 'POST',
        headers: {
          'x-slicer-secret': slicerSecret,
          'Content-Type': 'application/json',
        },
      }).catch((err) => {
        console.warn('⚠️ Slicer wake-up trigger non-fatal notice:', err.message);
      });
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Quotation successfully queued and slicer triggered',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}
