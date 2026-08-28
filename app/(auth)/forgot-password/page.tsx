'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';
import { ArrowLeft, Loader2, Mail, Send } from 'lucide-react';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const formatAuthError = (err: any): string => {
    if (!err) return 'An error occurred.';
    let raw: string;
    if (typeof err === 'string') raw = err;
    else if (typeof err.message === 'string') raw = err.message;
    else if (typeof err.msg === 'string') raw = err.msg;
    else {
      try { raw = JSON.stringify(err); } catch { raw = String(err); }
    }
    return raw;
  };

  const onSubmit = async (values: ForgotPasswordInput) => {
    setLoading(true);
    setAuthError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined,
      });

      if (error) {
        setAuthError(formatAuthError(error));
        setLoading(false);
        return;
      }

      setSuccess(true);
    } catch (err: any) {
      console.error('Password recovery error:', err);
      setAuthError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-6 space-y-4 animate-[fadeIn_0.3s_ease-out]" id="forgot-success-card">
        <div className="w-16 h-16 rounded-full bg-orange-50 text-[#FF7A3D] flex items-center justify-center mx-auto shadow-sm">
          <Send className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h3 className="font-poppins font-bold text-lg text-[#5C3B28]">
            Email Recovery Sent!
          </h3>
          <p className="text-sm text-gray-500 font-sans leading-relaxed max-w-sm mx-auto">
            We sent instructions to recover your password to your inbox. Please check your junk folder if you don&apos;t see it shortly.
          </p>
        </div>
        <div className="pt-4">
          <Link
            href="/login"
            className="px-6 py-2.5 text-xs font-bold text-[#8B5E3C] bg-[#F5E6D3] rounded-full hover:bg-[#8B5E3C] hover:text-white transition-all duration-200"
          >
            Refit to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div id="forgot-password-module" className="space-y-4">
      <div className="text-center space-y-1">
        <h2 className="font-poppins font-bold text-xl text-[#5C3B28]">
          Recover Password
        </h2>
        <p className="text-xs text-gray-500 font-sans">
          Provide your email to receive recovery parameters
        </p>
      </div>

      {authError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-[#FF4D6D] rounded-xl font-medium">
          {typeof authError === 'string' ? authError : JSON.stringify(authError)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="forgot-password-form">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="recover-email">
            Recovery Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
              <Mail className="w-4 h-4" />
            </span>
            <input
              {...register('email')}
              type="email"
              id="recover-email"
              placeholder="rahim@gmail.com"
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
              disabled={loading}
            />
          </div>
          {errors.email && (
            <p className="text-[11px] text-[#FF4D6D] font-semibold">{errors.email.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:from-[#FF7A3D] hover:to-[#8B5E3C] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
          disabled={loading}
          id="btn-forgot-submit"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending directions...</span>
            </>
          ) : (
            <>
              <span>Send Instructions</span>
              <Send className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Redirect Login page */}
      <div className="text-center pt-2">
        <Link
          href="/login"
          className="inline-flex items-center text-xs font-bold text-[#5C3B28] hover:text-[#FF7A3D] transition-colors gap-1.5"
          id="link-recovery-backto-login"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Login</span>
        </Link>
      </div>
    </div>
  );
}
