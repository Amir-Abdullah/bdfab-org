import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: { message: 'Unauthorized - missing bearer token' } },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const { data: { user: authUser }, error: authErr } = await supabaseAdmin.auth.getUser(token);

    if (authErr || !authUser) {
      return NextResponse.json(
        { success: false, error: { message: 'Invalid or expired session token' } },
        { status: 401 }
      );
    }

    // Check if user exists in Database User table
    const { data: existingUser, error: fetchErr } = await supabaseAdmin
      .from('User')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json({
        success: true,
        data: existingUser,
      });
    }

    // Sync / Upsert new OAuth or Supabase user into database
    const meta = authUser.user_metadata || {};
    const fullName = meta.full_name || meta.name || '';
    const parts = fullName.trim().split(' ');
    const firstName = meta.first_name || meta.firstName || parts[0] || 'User';
    const lastName = meta.last_name || meta.lastName || parts.slice(1).join(' ') || '';

    const newUserData = {
      id: authUser.id,
      email: authUser.email || '',
      firstName,
      lastName,
      avatarUrl: meta.avatar_url || meta.picture || null,
      role: 'CUSTOMER',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const { data: insertedUser, error: insertErr } = await supabaseAdmin
      .from('User')
      .upsert(newUserData, { onConflict: 'id' })
      .select()
      .single();

    if (insertErr) {
      console.warn('⚠️ User sync warning:', insertErr.message);
      return NextResponse.json({
        success: true,
        data: newUserData,
      });
    }

    return NextResponse.json({
      success: true,
      data: insertedUser,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: { message: err.message } }, { status: 500 });
  }
}
