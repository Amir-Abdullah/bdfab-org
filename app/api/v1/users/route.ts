import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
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
