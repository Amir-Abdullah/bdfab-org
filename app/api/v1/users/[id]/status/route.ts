import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireRole, isErrorResponse } from '@/lib/require-role';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['ADMIN', 'SUPER_ADMIN']);
  if (isErrorResponse(auth)) return auth;

  try {
    const { id } = await params;
    const body = await req.json();
    const { status } = body;

    if (!status || !['ACTIVE', 'INACTIVE', 'BANNED'].includes(status)) {
      return NextResponse.json({ success: false, error: { message: 'Invalid status specified' } }, { status: 400 });
    }

    const { data: updatedUser, error: dbError } = await supabaseAdmin
      .from('User')
      .update({ status, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ success: false, error: { message: dbError.message } }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: `User status updated to ${status}`,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message || 'Server error' } }, { status: 500 });
  }
}
