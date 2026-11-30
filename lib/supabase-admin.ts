import { createClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase client using the SERVICE ROLE key (bypasses RLS).
 * NEVER import this from a client component, and never commit the key.
 * Configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY via env vars.
 */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!serviceRoleKey && process.env.NODE_ENV !== 'test') {
  console.warn('[supabase-admin] SUPABASE_SERVICE_ROLE_KEY is not set; admin Supabase calls will fail.');
}

// A non-empty placeholder keeps `next build` working when the key is absent;
// requests made with it are rejected by Supabase at runtime.
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey || 'missing-service-role-key', {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
