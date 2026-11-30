import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

type Role = 'SUPER_ADMIN' | 'ADMIN' | 'CUSTOMER' | 'B2B_CLIENT' | 'COMMUNITY_MEMBER';

export interface AuthorizedUser {
  id: string;
  email: string;
  role: Role;
}

/**
 * Verifies the Bearer token against Supabase and checks the caller's role in the
 * `User` table (the source of truth - never trust client-supplied metadata).
 * Returns the authorized user, or a ready-to-return NextResponse (401/403).
 */
export async function requireRole(
  req: NextRequest,
  allowed: Role[] = ['ADMIN', 'SUPER_ADMIN'],
): Promise<AuthorizedUser | NextResponse> {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Missing bearer token' } },
      { status: 401 },
    );
  }

  const token = header.slice('Bearer '.length).trim();
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or expired session token' } },
      { status: 401 },
    );
  }

  const { data: profile } = await supabaseAdmin
    .from('User')
    .select('id, email, role, status')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!profile || profile.status !== 'ACTIVE' || !allowed.includes(profile.role as Role)) {
    return NextResponse.json(
      { success: false, error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
      { status: 403 },
    );
  }

  return { id: profile.id, email: profile.email, role: profile.role as Role };
}

/** Type guard: true when requireRole() returned an error response. */
export function isErrorResponse(value: AuthorizedUser | NextResponse): value is NextResponse {
  return value instanceof NextResponse;
}

