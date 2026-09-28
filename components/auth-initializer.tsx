'use client';

import { useEffect } from 'react';
import { useAuthStore, type UserProfile } from '@/store/auth-store';
import { supabase } from '@/lib/supabase-client';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthInitializer() {
  const initialize = useAuthStore((state) => state.initialize);
  const setSession = useAuthStore((state) => state.setSession);
  const fetchAndSetProfile = useAuthStore((state) => state.fetchAndSetProfile);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const hash = window.location.hash;
    if (hash && hash.includes('access_token')) {
      const hashParams = new URLSearchParams(hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');

      if (accessToken && refreshToken) {
        supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        }).then(async ({ data, error }) => {
          if (!error && data?.session) {
            const profile = await fetchAndSetProfile(data.session.access_token);
            const meta = data.session.user?.user_metadata || {};
            const fullName = meta.full_name || meta.name || '';
            const parts = fullName.trim().split(' ');
            const firstName = meta.first_name || meta.firstName || parts[0] || 'User';
            const lastName = meta.last_name || meta.lastName || parts.slice(1).join(' ') || '';

            const finalProfile: UserProfile = profile || {
              id: data.session.user.id,
              email: data.session.user.email || '',
              firstName,
              lastName,
              avatarUrl: meta.avatar_url || meta.picture || undefined,
              role: (meta.role as any) || 'CUSTOMER',
              status: 'ACTIVE',
            };

            setSession(data.session.access_token, finalProfile);

            // Clean up hash from browser address bar
            const cleanUrl = window.location.pathname + window.location.search;
            window.history.replaceState(null, '', cleanUrl);

            // Navigate to dashboard
            if (pathname === '/login' || pathname === '/register' || pathname === '/') {
              router.replace('/dashboard');
            }
          }
        }).catch((err) => {
          console.error('Error establishing session from hash:', err);
        });
      }
    }
  }, [fetchAndSetProfile, pathname, router, setSession]);

  return null;
}
