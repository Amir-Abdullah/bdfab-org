'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';
import { Lock, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const resetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  confirmPassword: z.string().min(8, 'Confirm password must be at least 8 characters long'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ResetInput = z.infer<typeof resetSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetInput>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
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

  const onSubmit = async (values: ResetInput) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (error) {
        setErrorMsg(formatAuthError(error));
        setLoading(false);
        return;
      }

      if (data) {
        setIsSuccess(true);
        // Wait 3 seconds then redirect
        setTimeout(() => {
          router.push('/login?reset=success');
        }, 2500);
      }
    } catch (err: any) {
      console.error('Reset password error:', err);
      setErrorMsg(formatAuthError(err));
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="space-y-4 text-center py-6" id="reset-success-panel">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-100">
          <CheckCircle2 className="w-8 h-8 animate-bounce" />
        </div>
        <div className="space-y-1">
          <h2 className="font-poppins font-extrabold text-lg text-[#5C3B28]">Password Restructured</h2>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            Your credentials have been successfully updated. Redirecting you to login portal...
          </p>
        </div>
        <div className="pt-2">
          <Link 
            href="/login" 
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF7A3D] hover:underline"
          >
            <span>Proceed to Login</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div id="reset-password-module" className="space-y-4">
      <div className="text-center space-y-1">
        <h2 className="font-poppins font-black text-xl text-[#5C3B28]">
          Reset Password
        </h2>
        <p className="text-xs text-gray-500 font-sans">
          Provide a new secure key to protect your CAD blueprints
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-100 text-xs text-[#FF4D6D] rounded-xl font-medium">
          {typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="reset-password-form">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="password">
            New Password
          </label>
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

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="confirmPassword">
            Confirm Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
              <Lock className="w-4 h-4" />
            </span>
            <input
              {...register('confirmPassword')}
              type="password"
              id="confirmPassword"
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
              disabled={loading}
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-[11px] text-[#FF4D6D] font-semibold">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:from-[#FF7A3D] hover:to-[#8B5E3C] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
          disabled={loading}
          id="btn-submit-reset-password"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating credentials...</span>
            </>
          ) : (
            <>
              <span>Update Password</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
