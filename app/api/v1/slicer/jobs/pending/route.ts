import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

// No default: if SLICER_SECRET is unset every request is rejected.
const VALID_SECRET = process.env.SLICER_SECRET;

export async function GET(req: NextRequest) {
  const secret = req.headers.get('x-slicer-secret');
  if (!secret || secret !== VALID_SECRET) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or missing x-slicer-secret header' } },
      { status: 401 }
    );
  }

  try {
    const { data: quotation, error } = await supabaseAdmin
      .from('Quotation')
      .select('*, upload:Upload(*)')
      .eq('status', 'SLICING_QUEUED')
      .order('updatedAt', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
    }

    if (!quotation || !quotation.upload) {
      return NextResponse.json({
        success: true,
        data: null,
        message: 'No pending slicing jobs in queue',
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: quotation.id,
        stlUrl: quotation.upload.storagePath,
        fileName: quotation.upload.fileName,
        material: quotation.material,
        infillPercentage: quotation.infillPercentage,
        resolution: quotation.resolution,
        quantity: quotation.quantity,
      },
      message: 'Pending slicing job claimed',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}
