import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireRole, isErrorResponse } from '@/lib/require-role';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['ADMIN', 'SUPER_ADMIN']);
  if (isErrorResponse(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    // Strip characters that have meaning in PostgREST `or()` filter syntax.
    const search = searchParams.get('search')?.replace(/[,()%*\\]/g, ' ').trim() || null;
    const role = searchParams.get('role');

    let query = supabaseAdmin
      .from('User')
      .select('*')
      .order('createdAt', { ascending: false });

    if (role && role !== 'ALL') {
      query = query.eq('role', role);
    }

    if (search) {
      query = query.or(`email.ilike.%${search}%,firstName.ilike.%${search}%,lastName.ilike.%${search}%`);
    }

    const { data: users, error } = await query;

    if (error) {
      return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: users || [],
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message || 'Server error' } }, { status: 500 });
  }
}
