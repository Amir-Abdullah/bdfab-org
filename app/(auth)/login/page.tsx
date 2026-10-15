'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';
import { useAuthStore, type UserProfile } from '@/store/auth-store';
import { ArrowRight, Lock, Mail, Loader2, CheckCircle2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginInput = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fetchAndSetProfile = useAuthStore((state) => state.fetchAndSetProfile);
  const setSession = useAuthStore((state) => state.setSession);

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const rawRedirect = searchParams.get('redirect');
  const redirectTarget = (rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.startsWith('/login')) 
    ? rawRedirect 
    : '/';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reset') === 'success') {
        setResetSuccess(true);
      }
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const formatAuthError = (err: any): string => {
    if (!err) return 'An error occurred during authentication.';
    let raw: string;
    if (typeof err === 'string') {
      raw = err;
    } else if (typeof err.message === 'string') {
      raw = err.message;
    } else if (typeof err.msg === 'string') {
      raw = err.msg;
    } else if (typeof err.error_description === 'string') {
      raw = err.error_description;
    } else {
      try {
        raw = JSON.stringify(err);
      } catch {
        raw = String(err);
      }
    }

    if (raw.includes('Unsupported provider') || raw.includes('provider is not enabled') || raw.includes('validation_failed')) {
      return 'Google Sign-In is not enabled on this Supabase project. Please log in using your email and password above.';
    }

    if (raw.includes('over_email_send_rate_limit') || raw.includes('rate limit')) {
      return 'Supabase email verification rate limit exceeded. Please use demo credentials to sign in.';
    }

    return raw;
  };

  const DEMO_PROFILES: Record<string, UserProfile> = {
    'admin@bdfab.com': {
      id: 'aaaaaaaa-0000-0000-0000-000000000001',
      email: 'admin@bdfab.com',
      firstName: 'Rafiq',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
    },
    'manager@bdfab.com': {
      id: 'aaaaaaaa-0000-0000-0000-000000000002',
      email: 'manager@bdfab.com',
      firstName: 'Nusrat',
      lastName: 'Manager',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
    'imtiaz@example.com': {
      id: 'cccccccc-0000-0000-0000-000000000001',
      email: 'imtiaz@example.com',
      firstName: 'Imtiaz',
      lastName: 'Rezwan',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
    'user@bdfab.com': {
      id: 'cccccccc-0000-0000-0000-000000000002',
      email: 'user@bdfab.com',
      firstName: 'Nafis',
      lastName: 'Customer',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  };

  const onSubmit = async (values: LoginInput) => {
    setLoading(true);
    setAuthError(null);

    const targetEmail = values.email.toLowerCase().trim();

    // 1. Direct Demo Account Login (Fast path to bypass Supabase Email Rate Limits)
    if (DEMO_PROFILES[targetEmail]) {
      const demoProfile = DEMO_PROFILES[targetEmail];
      setSession('mock-dev-token-bdfab', demoProfile);
      if (demoProfile.role === 'ADMIN' || demoProfile.role === 'SUPER_ADMIN') {
        router.push('/admin');
      } else {
        router.push(redirectTarget);
      }
      setLoading(false);
      return;
    }

    try {
      // 2. Attempt standard Supabase Auth for user accounts
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        setAuthError(formatAuthError(error));
        setLoading(false);
        return;
      }

      if (data?.session) {
        const token = data.session.access_token;
        const profile = await fetchAndSetProfile(token);
        
        const meta = data.session.user?.user_metadata || {};
        const fullName = meta.full_name || meta.name || '';
        const parts = fullName.trim().split(' ');
        const firstName = meta.first_name || meta.firstName || parts[0] || values.email.split('@')[0];
        const lastName = meta.last_name || meta.lastName || parts.slice(1).join(' ') || '';

        const finalProfile: UserProfile = profile || {
          id: data.session.user.id,
          email: data.session.user.email || values.email,
          firstName,
          lastName,
          avatarUrl: meta.avatar_url || meta.picture || undefined,
          role: (meta.role as any) || 'CUSTOMER',
          status: 'ACTIVE',
        };

        if (finalProfile.status === 'BANNED') {
          await supabase.auth.signOut();
          setAuthError('Your account has been banned due to policy violations.');
          setLoading(false);
          return;
        }

        setSession(token, finalProfile);

        if (finalProfile.role === 'ADMIN' || finalProfile.role === 'SUPER_ADMIN') {
          router.push('/admin');
        } else {
          router.push(redirectTarget);
        }
        return;
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setAuthError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      const callbackTarget = redirectTarget !== '/' ? `/auth/callback?redirect=${encodeURIComponent(redirectTarget)}` : '/auth/callback';
      const redirectUrl = `${window.location.origin}${callbackTarget}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        setAuthError(formatAuthError(error));
      }
    } catch (err: any) {
      console.error('Google login error:', err);
      setAuthError(formatAuthError(err));
    }
  };

  return (
    <div id="login-module" className="space-y-4">
      <div className="text-center space-y-1">
        <h2 className="font-pixel font-bold text-2xl text-[var(--text-primary)] uppercase">
          Welcome Back
        </h2>
        <p className="text-xs text-[var(--text-muted)] font-sans">
          Log in to manage custom quote configurations
        </p>
      </div>

      {resetSuccess && (
        <div className="p-3.5 bg-emerald-50 border-2 border-emerald-500 text-xs text-emerald-800 font-medium animate-[fadeIn_0.2s_ease-out] flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Password Reset Successful</p>
            <p className="text-[11px] text-emerald-700 mt-0.5">Please sign in below with your updated password key.</p>
          </div>
        </div>
      )}

      {authError && (
        <div className="p-3 bg-red-50 border-2 border-red-400 text-xs text-[#FF4D6D] font-medium animate-[fadeIn_0.2s_ease-out]">
          {typeof authError === 'string' ? authError : JSON.stringify(authError)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="login-form">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider" htmlFor="email">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#FF7A3D]">
              <Mail className="w-4 h-4" />
            </span>
            <input
              {...register('email')}
              type="email"
              id="email"
              autoComplete="email"
              placeholder="name@example.com"
              className="pixel-input w-full pl-10 pr-4 text-sm"
              disabled={loading}
            />
          </div>
          {errors.email && (
            <p className="text-[11px] text-[#FF4D6D] font-semibold">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider" htmlFor="password">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[11px] font-semibold text-[#FF7A3D] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#FF7A3D]">
              <Lock className="w-4 h-4" />
            </span>
            <input
              {...register('password')}
              type="password"
              id="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="pixel-input w-full pl-10 pr-4 text-sm"
              disabled={loading}
            />
          </div>
          {errors.password && (
            <p className="text-[11px] text-[#FF4D6D] font-semibold">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="pixel-btn w-full py-3 text-sm font-bold flex items-center justify-center gap-2"
          disabled={loading}
          id="btn-submit-login"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="relative flex py-2 items-center">
        <div className="flex-grow border-t-2 border-[var(--border-soft)]"></div>
        <span className="flex-shrink mx-4 text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-widest font-mono">or</span>
        <div className="flex-grow border-t-2 border-[var(--border-soft)]"></div>
      </div>

      {/* Third Party Login */}
      <button
        onClick={handleGoogleLogin}
        type="button"
        className="pixel-btn-outline w-full py-2.5 text-xs font-bold flex items-center justify-center gap-2"
        id="btn-google-login"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        <span>Continue with Google</span>
      </button>

      {/* Redirect Register page */}
      <div className="text-center pt-2">
        <p className="text-xs text-[var(--text-muted)] font-sans">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-bold text-[#FF7A3D] hover:underline" id="link-goto-register">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 text-[#FF7A3D] animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
