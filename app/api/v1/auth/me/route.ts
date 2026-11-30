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

    // Check if user exists in Database User table by ID or email
    const { data: existingUser } = await supabaseAdmin
      .from('User')
      .select('*')
      .or(`id.eq.${authUser.id},email.eq.${authUser.email}`)
      .maybeSingle();

    if (existingUser) {
      // If user ID was different (e.g. seeded UUID), update to match Supabase auth ID
      if (existingUser.id !== authUser.id) {
        await supabaseAdmin
          .from('User')
          .update({ id: authUser.id, updatedAt: new Date().toISOString() })
          .eq('email', authUser.email);
        existingUser.id = authUser.id;
      }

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
    // SECURITY: never derive privileges from user-editable metadata or the email address.
    // New accounts are always CUSTOMER; promote via the admin UI / seed script.
    const initialRole = 'CUSTOMER';

    const newUserData = {
      id: authUser.id,
      email: authUser.email || '',
      firstName,
      lastName,
      avatarUrl: meta.avatar_url || meta.picture || null,
      role: initialRole,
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
