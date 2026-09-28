'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';
import { useAuthStore, type UserProfile } from '@/store/auth-store';
import { Loader2 } from 'lucide-react';

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fetchAndSetProfile = useAuthStore((state) => state.fetchAndSetProfile);
  const setSession = useAuthStore((state) => state.setSession);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const processAuth = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (session && mounted) {
          const profile = await fetchAndSetProfile(session.access_token);
          const meta = session.user?.user_metadata || {};
          const fullName = meta.full_name || meta.name || '';
          const parts = fullName.trim().split(' ');
          const firstName = meta.first_name || meta.firstName || parts[0] || 'User';
          const lastName = meta.last_name || meta.lastName || parts.slice(1).join(' ') || '';

          const finalProfile: UserProfile = profile || {
            id: session.user.id,
            email: session.user.email || '',
            firstName,
            lastName,
            avatarUrl: meta.avatar_url || meta.picture || undefined,
            role: (meta.role as any) || 'CUSTOMER',
            status: 'ACTIVE',
          };

          setSession(session.access_token, finalProfile);

          // Clean up hash fragment from address bar
          if (typeof window !== 'undefined' && window.location.hash) {
            window.history.replaceState(null, '', window.location.pathname);
          }

          const rawNext = searchParams.get('next') || searchParams.get('redirect');
          const target = (rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//'))
            ? rawNext
            : (finalProfile.role === 'ADMIN' || finalProfile.role === 'SUPER_ADMIN') ? '/admin' : '/dashboard';

          router.replace(target);
        }
      } catch (err: any) {
        console.error('Callback error:', err);
        if (mounted) {
          setError(err?.message || 'Authentication callback failed');
          setTimeout(() => router.replace('/login'), 3000);
        }
      }
    };

    processAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session && mounted) {
        const profile = await fetchAndSetProfile(session.access_token);
        const meta = session.user?.user_metadata || {};
        const fullName = meta.full_name || meta.name || '';
        const parts = fullName.trim().split(' ');
        const firstName = meta.first_name || meta.firstName || parts[0] || 'User';
        const lastName = meta.last_name || meta.lastName || parts.slice(1).join(' ') || '';

        const finalProfile: UserProfile = profile || {
          id: session.user.id,
          email: session.user.email || '',
          firstName,
          lastName,
          avatarUrl: meta.avatar_url || meta.picture || undefined,
          role: (meta.role as any) || 'CUSTOMER',
          status: 'ACTIVE',
        };

        setSession(session.access_token, finalProfile);

        const rawNext = searchParams.get('next') || searchParams.get('redirect');
        const target = (rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//'))
          ? rawNext
          : (finalProfile.role === 'ADMIN' || finalProfile.role === 'SUPER_ADMIN') ? '/admin' : '/dashboard';

        router.replace(target);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchAndSetProfile, router, searchParams, setSession]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#FFF8F0] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-6 rounded-2xl border border-[#F5E6D3] shadow-md max-w-sm w-full text-center space-y-3">
          <p className="text-sm font-bold text-[#FF4D6D]">{error}</p>
          <p className="text-xs text-gray-500">Redirecting to login page...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8F0] flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl border border-[#F5E6D3] shadow-md max-w-sm w-full text-center space-y-4">
        <Loader2 className="w-8 h-8 text-[#FF7A3D] animate-spin mx-auto" />
        <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Authenticating...</h3>
        <p className="text-xs text-gray-500">Establishing secure session, please wait.</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FFF8F0] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF7A3D] animate-spin" />
      </div>
    }>
      <CallbackContent />
    </Suspense>
  );
}
