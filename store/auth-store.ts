import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { supabase } from '@/lib/supabase-client';
import axios from 'axios';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN' | 'B2B_CLIENT' | 'COMMUNITY_MEMBER';
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED';
}

interface AuthState {
  user: UserProfile | null;
  sessionToken: string | null;
  loading: boolean;
  initialize: () => Promise<void>;
  setSession: (sessionToken: string | null, user: UserProfile | null) => void;
  fetchAndSetProfile: (token: string) => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

const buildFallbackProfile = (sessionUser: any): UserProfile => {
  const meta = sessionUser?.user_metadata || {};
  const fullName = meta.full_name || meta.name || '';
  const parts = fullName.trim().split(' ');
  const firstName = meta.first_name || meta.firstName || parts[0] || 'User';
  const lastName = meta.last_name || meta.lastName || parts.slice(1).join(' ') || '';

  return {
    id: sessionUser?.id || 'oauth-user',
    email: sessionUser?.email || '',
    firstName,
    lastName,
    avatarUrl: meta.avatar_url || meta.picture || undefined,
    // Never trust user-editable metadata or the email for privileges; the server profile is authoritative.
    role: 'CUSTOMER',
    status: 'ACTIVE',
  };
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      sessionToken: null,
      loading: true,
      initialize: async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            const profile = await get().fetchAndSetProfile(session.access_token);
            const finalProfile = profile || buildFallbackProfile(session.user);
            get().setSession(session.access_token, finalProfile);
          } else {
            // Check if existing Zustand localStorage session is present
            const currentUser = get().user;
            const currentToken = get().sessionToken;
            if (currentUser && currentToken && typeof document !== 'undefined') {
              document.cookie = 'bdfab-session=active; path=/; max-age=604800; SameSite=Lax';
              document.cookie = `bdfab-role=${currentUser.role || 'CUSTOMER'}; path=/; max-age=604800; SameSite=Lax`;
            }
          }
        } catch (err) {
          console.error('Error initializing auth store:', err);
        } finally {
          set({ loading: false });
        }

        // Set up auth state change listener
        supabase.auth.onAuthStateChange(async (event, session) => {
          if (session) {
            const currentToken = get().sessionToken;
            if (session.access_token !== currentToken || !get().user) {
              const profile = await get().fetchAndSetProfile(session.access_token);
              const finalProfile = profile || buildFallbackProfile(session.user);
              get().setSession(session.access_token, finalProfile);
            }
          } else if (event === 'SIGNED_OUT') {
            get().setSession(null, null);
          }
        });
      },
      setSession: (sessionToken, user) => {
        if (typeof document !== 'undefined') {
          if (sessionToken && user) {
            document.cookie = 'bdfab-session=active; path=/; max-age=604800; SameSite=Lax';
            document.cookie = `bdfab-role=${user.role || 'CUSTOMER'}; path=/; max-age=604800; SameSite=Lax`;
          } else {
            document.cookie = 'bdfab-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
            document.cookie = 'bdfab-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
          }
        }
        set({ sessionToken, user, loading: false });
      },
      fetchAndSetProfile: async (token) => {
        try {
          const apiUrl = typeof window !== 'undefined' ? '/api/v1' : (process.env.NEXT_PUBLIC_API_URL || '/api/v1');
          const res = await axios.get(`${apiUrl.replace(/\/+$/, '')}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data?.success) {
            const pData = res.data.data?.data || res.data.data;
            if (pData && pData.id && pData.email) {
              return pData;
            }
          }
          return null;
        } catch (err: any) {
          if (err?.response?.status === 401) {
            console.warn('Profile authentication check returned 401. Returning null fallback.');
          } else {
            console.error('Error fetching user profile:', err?.message || err);
          }
          return null;
        }
      },
      logout: async () => {
        if (typeof document !== 'undefined') {
          document.cookie = 'bdfab-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
          document.cookie = 'bdfab-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        }
        try {
          await supabase.auth.signOut();
        } catch (e) {
          // ignore signout errors
        }
        set({ user: null, sessionToken: null, loading: false });
      },
    }),
    {
      name: 'bdfab-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, sessionToken: state.sessionToken }),
    }
  )
);
