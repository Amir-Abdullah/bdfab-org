import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireRole, isErrorResponse } from '@/lib/require-role';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Only SUPER_ADMIN may change roles (mirrors the NestJS UsersController).
  const auth = await requireRole(req, ['SUPER_ADMIN']);
  if (isErrorResponse(auth)) return auth;

  try {
    const { id } = await params;
    const body = await req.json();
    const { role } = body;

    if (!role || !['SUPER_ADMIN', 'ADMIN', 'CUSTOMER', 'B2B_CLIENT', 'COMMUNITY_MEMBER'].includes(role)) {
      return NextResponse.json({ success: false, error: { message: 'Invalid role specified' } }, { status: 400 });
    }

    // 1. Update public User table
    const { data: updatedUser, error: dbError } = await supabaseAdmin
      .from('User')
      .update({ role, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ success: false, error: { message: dbError.message } }, { status: 500 });
    }

    // 2. Also sync to auth.users metadata if user exists in auth
    try {
      await supabaseAdmin.auth.admin.updateUserById(id, {
        user_metadata: { role },
      });
    } catch (authErr) {
      console.warn('Note: Auth metadata sync skipped for user:', id);
    }

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: `User role updated to ${role}`,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message || 'Server error' } }, { status: 500 });
  }
}
