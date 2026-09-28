'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthInitializer() {
  const initialize = useAuthStore((state) => state.initialize);
  const user = useAuthStore((state) => state.user);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash.includes('access_token')) {
      // Clean up the hash fragment from the address bar
      const cleanUrl = window.location.pathname + window.location.search;
      window.history.replaceState(null, '', cleanUrl);

      // Redirect user away from auth/home pages to dashboard after OAuth sign-in
      if (pathname === '/login' || pathname === '/register' || pathname === '/') {
        router.push('/dashboard');
      }
    }
  }, [pathname, router, user]);

  return null;
}
