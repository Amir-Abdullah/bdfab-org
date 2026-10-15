'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '@/store/auth-store';
import { supabase } from '@/lib/supabase-client';
import apiClient from '@/lib/api-client';
import { User, KeyRound, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Profile form schemas
const profileSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  phone: z.string().min(8, 'Phone code is required'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

// Password change schema
const passwordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters long'),
  confirmPassword: z.string().min(8, 'Confirm password must be at least 8 characters long'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords must match',
  path: ['confirmPassword'],
});

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function MyProfilePage() {
  const { user, setSession, sessionToken } = useAuthStore();
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Profile forms hooks
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: errorsProfile },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    },
  });

  // Password forms hooks
  const {
    register: registerPass,
    handleSubmit: handleSubmitPass,
    reset: resetPass,
    formState: { errors: errorsPass },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const handleSaveProfile = async (values: ProfileFormValues) => {
    setSavingProfile(true);
    setProfileSuccess(null);
    setProfileError(null);
    try {
      const res = await apiClient.patch('/users/profile', values);
      
      if (res.data?.success) {
        setProfileSuccess('Profile configurations successfully committed.');
        if (user) {
          setSession(sessionToken, { ...user, ...values });
        }
      } else {
        setProfileError(res.data?.message || 'Failed to update profile.');
      }
    } catch (err: any) {
      console.warn('API update failed:', err);
      setProfileError('Failed to commit profile updates to server.');
    } finally {
      setSavingProfile(false);
      setTimeout(() => {
        setProfileSuccess(null);
        setProfileError(null);
      }, 4000);
    }
  };

  const handleUpdatePassword = async (values: PasswordFormValues) => {
    setSavingPassword(true);
    setPassSuccess(null);
    setPassError(null);
    try {
      const { error } = await supabase.auth.updateUser({ password: values.newPassword });
      if (error) {
        setPassError(error.message);
      } else {
        setPassSuccess('Secure password credentials successfully changed.');
        resetPass();
      }
    } catch (err: any) {
      setPassError(err.message || 'Error updating client credentials.');
    } finally {
      setSavingPassword(false);
      setTimeout(() => {
        setPassSuccess(null);
        setPassError(null);
      }, 4000);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper Headers */}
      <div className="pixel-box p-6 bg-[var(--bg-surface)]">
        <span className="pixel-badge pixel-badge-orange mb-2 inline-block">SECURITY VAULT</span>
        <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-[var(--text-primary)] uppercase tracking-wide">
          Account Profile
        </h1>
        <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
          Customize your personal coordinates, billing contacts, and passwords.
        </p>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-start">
        
        {/* Left column - Profile Information */}
        <div className="pixel-box p-6 bg-[var(--bg-surface)] space-y-6">
          <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] pb-3 border-b border-[var(--border-soft)] flex items-center gap-2 uppercase">
            <User className="w-5 h-5 text-[var(--border-main)]" /> Profile Information
          </h3>

          {/* Toast and Alert state banners */}
          <AnimatePresence>
            {profileSuccess && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-pixel uppercase flex items-center gap-2"
              >
                <Check className="w-4.5 h-4.5 shrink-0" />
                <span>{profileSuccess}</span>
              </motion.div>
            )}
            {profileError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3.5 bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-pixel uppercase flex items-center gap-2"
              >
                <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                <span>{profileError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form fields */}
          <form onSubmit={handleSubmitProfile(handleSaveProfile)} className="space-y-4">
            
            {/* Avatar upload circle view */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#FF7A3D] text-white border-2 border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] flex items-center justify-center font-pixel font-bold text-xl shrink-0">
                {user?.firstName ? user.firstName[0].toUpperCase() : user?.email ? user.email[0].toUpperCase() : 'U'}
              </div>
              <div>
                <span className="block text-xs font-pixel uppercase text-[var(--text-primary)]">Digital Avatar</span>
                <span className="block text-[10px] text-[var(--text-muted)] font-sans mt-0.5">8-bit badge generated from your initials.</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">First Name *</label>
                <input
                  {...registerProfile('firstName')}
                  className="pixel-input text-xs"
                />
                {errorsProfile.firstName && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsProfile.firstName.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Last Name *</label>
                <input
                  {...registerProfile('lastName')}
                  className="pixel-input text-xs"
                />
                {errorsProfile.lastName && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsProfile.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Primary Email (Locked)</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="pixel-input text-xs opacity-60 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Contact Phone *</label>
              <input
                {...registerProfile('phone')}
                className="pixel-input text-xs"
              />
              {errorsProfile.phone && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsProfile.phone.message}</p>}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="pixel-btn text-xs min-h-[44px] cursor-pointer disabled:opacity-50"
              >
                {savingProfile ? 'Updating Profile...' : 'Save Profile Details'}
              </button>
            </div>

          </form>
        </div>

        {/* Right column - Change Password */}
        <div className="pixel-box p-6 bg-[var(--bg-surface)] space-y-6">
          <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] pb-3 border-b border-[var(--border-soft)] flex items-center gap-2 uppercase">
            <KeyRound className="w-5 h-5 text-[var(--border-main)]" /> Credentials & Access
          </h3>

          {/* Toast and Alert state banners */}
          <AnimatePresence>
            {passSuccess && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0 }}
                className="p-3.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-pixel uppercase flex items-center gap-2"
              >
                <Check className="w-4.5 h-4.5 shrink-0" />
                <span>{passSuccess}</span>
              </motion.div>
            )}

            {passError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0 }}
                className="p-3.5 bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-pixel uppercase flex items-center gap-2"
              >
                <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                <span>{passError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmitPass(handleUpdatePassword)} className="space-y-4">
            
            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">New Account Password *</label>
              <input
                type="password"
                {...registerPass('newPassword')}
                className="pixel-input text-xs"
                placeholder="Minimum 8 characters"
              />
              {errorsPass.newPassword && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsPass.newPassword.message}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Re-type New Password *</label>
              <input
                type="password"
                {...registerPass('confirmPassword')}
                className="pixel-input text-xs"
                placeholder="Confirm password"
              />
              {errorsPass.confirmPassword && <p className="text-[10px] text-red-500 mt-1 font-bold">{errorsPass.confirmPassword.message}</p>}
            </div>

            <div className="bg-[var(--bg-primary)] border border-[var(--border-soft)] p-3.5 text-[10px] text-[var(--text-muted)] leading-relaxed font-sans">
              Changing your credentials forces encryption key validation. Your security is paramount - never reuse passwords from other portals.
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="pixel-btn text-xs min-h-[44px] cursor-pointer disabled:opacity-50"
              >
                {savingPassword ? 'Changing credentials...' : 'Commit Password Revision'}
              </button>
            </div>

          </form>
        </div>

      </div>

    </div>
  );
}
