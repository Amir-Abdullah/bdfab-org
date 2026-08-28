'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';
import { Loader2, MailCheck, User, UserPlus } from 'lucide-react';

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name is too short'),
  lastName: z.string().min(2, 'Last name is too short'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterInput = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const formatAuthError = (err: any): string => {
    if (!err) return 'An error occurred during registration.';
    let raw: string;
    if (typeof err === 'string') {
      raw = err;
    } else if (typeof err.message === 'string') {
      raw = err.message;
    } else if (typeof err.msg === 'string') {
      raw = err.msg;
    } else {
      try {
        raw = JSON.stringify(err);
      } catch {
        raw = String(err);
      }
    }
    return raw;
  };

  const onSubmit = async (values: RegisterInput) => {
    setLoading(true);
    setAuthError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            firstName: values.firstName,
            lastName: values.lastName,
          },
        },
      });

      if (error) {
        setAuthError(formatAuthError(error));
        setLoading(false);
        return;
      }

      if (data) {
        setSuccess(true);
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      setAuthError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-6 space-y-4 animate-[fadeIn_0.35s_ease-out]" id="registration-success-card">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#2EE6A6] flex items-center justify-center mx-auto shadow-sm">
          <MailCheck className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="font-poppins font-bold text-lg text-[#5C3B28]">
            Verify Your Email
          </h3>
          <p className="text-sm text-gray-500 font-sans leading-relaxed max-w-sm mx-auto">
            We sent a verification link helper to your email. Click on the link to activate your BDFAB account.
          </p>
        </div>
        <div className="pt-4">
          <Link
            href="/login"
            className="px-6 py-2.5 text-xs font-bold text-[#8B5E3C] bg-[#F5E6D3] rounded-full hover:bg-[#8B5E3C] hover:text-white transition-colors"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div id="register-module" className="space-y-4">
      <div className="text-center space-y-1">
        <h2 className="font-poppins font-bold text-xl text-[#5C3B28]">
          Create BDFAB Account
        </h2>
        <p className="text-xs text-gray-500 font-sans">
          Join Bangladesh&apos;s leading digital manufacturing platform
        </p>
      </div>

      {authError && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-[#FF4D6D] rounded-xl font-medium">
          {typeof authError === 'string' ? authError : JSON.stringify(authError)}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" id="register-form">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="firstName">
              First Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <User className="w-3.5 h-3.5" />
              </span>
              <input
                {...register('firstName')}
                type="text"
                id="firstName"
                placeholder="Rahim"
                className="w-full pl-8 pr-3 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
                disabled={loading}
              />
            </div>
            {errors.firstName && (
              <p className="text-[10px] text-[#FF4D6D] font-semibold">{errors.firstName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="lastName">
              Last Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <User className="w-3.5 h-3.5" />
              </span>
              <input
                {...register('lastName')}
                type="text"
                id="lastName"
                placeholder="Uddin"
                className="w-full pl-8 pr-3 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
                disabled={loading}
              />
            </div>
            {errors.lastName && (
              <p className="text-[10px] text-[#FF4D6D] font-semibold">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="email">
            Email Address
          </label>
          <input
            {...register('email')}
            type="email"
            id="email"
            placeholder="rahim@gmail.com"
            className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
            disabled={loading}
          />
          {errors.email && (
            <p className="text-[10px] text-[#FF4D6D] font-semibold">{errors.email.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="password">
              Password
            </label>
            <input
              {...register('password')}
              type="password"
              id="password"
              placeholder="••••••••"
              className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
              disabled={loading}
            />
            {errors.password && (
              <p className="text-[10px] text-[#FF4D6D] font-semibold">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#8B5E3C] uppercase tracking-wider" htmlFor="confirmPassword">
              Confirm
            </label>
            <input
              {...register('confirmPassword')}
              type="password"
              id="confirmPassword"
              placeholder="••••••••"
              className="w-full px-4 py-2 bg-[#FFF7F0] border border-[#F5E6D3] rounded-xl text-sm focus:outline-none focus:border-[#FF7A3D] text-[#1C1410] font-sans"
              disabled={loading}
            />
            {errors.confirmPassword && (
              <p className="text-[10px] text-[#FF4D6D] font-semibold">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:from-[#FF7A3D] hover:to-[#8B5E3C] text-white rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
          disabled={loading}
          id="btn-submit-register"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Registering account...</span>
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Register</span>
            </>
          )}
        </button>
      </form>

      {/* Redirect Login page */}
      <div className="text-center pt-2">
        <p className="text-xs text-gray-500 font-sans">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-[#FF7A3D] hover:underline" id="link-goto-login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
