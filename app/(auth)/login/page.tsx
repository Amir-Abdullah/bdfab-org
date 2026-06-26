'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';
import { useAuthStore, type UserProfile } from '@/store/auth-store';
import { ArrowRight, Lock, Mail, Loader2, CheckCircle2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginInput = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const fetchAndSetProfile = useAuthStore((state) => state.fetchAndSetProfile);
  const setSession = useAuthStore((state) => state.setSession);

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reset') === 'success') {
        // eslint-disable-next-line react-hooks/set-state-in-effect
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

  const onSubmit = async (values: LoginInput) => {
    setLoading(true);
    setAuthError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        setAuthError(error.message);
        setLoading(false);
        return;
      }

      if (data?.session) {
        const token = data.session.access_token;
        // Fetch BDFAB database profile to verify identity and check roles
        const profile = await fetchAndSetProfile(token);
        
        if (profile) {
          if (profile.status === 'BANNED') {
            await supabase.auth.signOut();
            setAuthError('Your account has been banned due to policy violations.');
            setLoading(false);
            return;
          }

          setSession(token, profile);

          if (profile.role === 'ADMIN' || profile.role === 'SUPER_ADMIN') {
            router.push('/admin');
          } else {
            router.push('/dashboard');
          }
        } else {
          // If public sync fails (e.g., backend offline in dev environments), fallback gracefully
          // to default CUSTOMER role so user isn't stuck
          const fallbackProfile: UserProfile = {
            id: data.user.id,
            email: data.user.email || values.email,
            firstName: data.user.user_metadata?.firstName || 'User',
            lastName: data.user.user_metadata?.lastName || '',
            role: 'CUSTOMER',
            status: 'ACTIVE',
          };
          setSession(token, fallbackProfile);
          router.push('/dashboard');
        }
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setAuthError('An unexpected error occurred during login. Please try again.');
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined,
        },
      });
    } catch (err) {
      console.error('Google login error:', err);
    }
  };

  return (
    <div id="login-module" className="space-y-4">
      <div className="text-center space-y-1">
        <h2 className="font-poppins font-bold text-xl text-[#5C3B28]">
          Welcome Back
        </h2>
        <p className="text-xs text-gray-500 font-sans">
          Log in to manage custom quote configurations
        </p>
      </div>

      {resetSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-xs text-emerald-600 rounded-xl font-medium animate-[fadeIn_0.2s_ease-out] flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Password Reset Successful</p>
            <p className="text-[11px] text-emerald-500/90 mt-0.5">Please sign in below with your updated password key.</p>
          </div>
        </div>
      )}

      {authError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-[#FF4D6D] rounded-xl font-medium animate-[fadeIn_0.2s_ease-out]">
          {authError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="login-form">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="email">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
              <Mail className="w-4 h-4" />
            </span>
            <input
              {...register('email')}
              type="email"
              id="email"
              placeholder="name@example.com"
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
              disabled={loading}
            />
          </div>
          {errors.email && (
            <p className="text-[11px] text-[#FF4D6D] font-semibold">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="password">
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
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
              <Lock className="w-4 h-4" />
            </span>
            <input
              {...register('password')}
              type="password"
              id="password"
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
              disabled={loading}
            />
          </div>
          {errors.password && (
            <p className="text-[11px] text-[#FF4D6D] font-semibold">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:from-[#FF7A3D] hover:to-[#8B5E3C] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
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
        <div className="flex-grow border-t border-[#F5E6D3]"></div>
        <span className="flex-shrink mx-4 text-[10px] text-gray-400 font-bold uppercase tracking-widest">or</span>
        <div className="flex-grow border-t border-[#F5E6D3]"></div>
      </div>

      {/* Third Party Login */}
      <button
        onClick={handleGoogleLogin}
        type="button"
        className="w-full py-2.5 bg-white hover:bg-gray-50 text-gray-700 border border-[#F5E6D3] rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-xs"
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
        <p className="text-xs text-gray-500 font-sans">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-bold text-[#FF7A3D] hover:underline" id="link-goto-register">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
