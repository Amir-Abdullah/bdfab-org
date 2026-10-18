import { createClient } from '@supabase/supabase-js';

if (process.env.NODE_ENV !== 'production' && typeof process !== 'undefined' && process.env) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ykzjpmkacbcqnijmjuou.supabase.co';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlrempwbWthY2JjcW5pam1qdW91Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MDcxOTU1MSwiZXhwIjoyMDk2Mjk1NTUxfQ.OiYYPCnPiEnFImdfrZs-jHcfwKPI_6NK6W-pMLeYFUU';

export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
