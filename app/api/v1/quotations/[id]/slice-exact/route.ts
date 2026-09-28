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

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Quotation successfully queued for exact slicer verification',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}
