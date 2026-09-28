import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { data: quote, error } = await supabaseAdmin
      .from('Quotation')
      .select('*, upload:Upload(*)')
      .eq('id', id)
      .single();

    if (error || !quote) {
      return NextResponse.json(
        { success: false, error: { message: `Quotation ${id} not found` } },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: quote });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const { data: updated, error } = await supabaseAdmin
      .from('Quotation')
      .update({
        ...body,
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

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}
