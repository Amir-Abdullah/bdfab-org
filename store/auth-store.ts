import { create } from 'zustand';
import { supabase } from '@/lib/supabase-client';
import axios from 'axios';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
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

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  sessionToken: null,
  loading: true,
  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const profile = await get().fetchAndSetProfile(session.access_token);
        set({ user: profile, sessionToken: session.access_token, loading: false });
      } else {
        set({ user: null, sessionToken: null, loading: false });
      }
    } catch (err) {
      console.error('Error initializing auth store:', err);
      set({ user: null, sessionToken: null, loading: false });
    }

    // Set up auth state change listener
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        const currentToken = get().sessionToken;
        if (session.access_token !== currentToken) {
          const profile = await get().fetchAndSetProfile(session.access_token);
          set({ user: profile, sessionToken: session.access_token, loading: false });
        }
      } else {
        set({ user: null, sessionToken: null, loading: false });
      }
    });
  },
  setSession: (sessionToken, user) => set({ sessionToken, user }),
  fetchAndSetProfile: async (token) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await axios.get(`${apiUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success) {
        return res.data.data;
      }
      return null;
    } catch (err) {
      console.error('Error fetching user profile:', err);
      return null;
    }
  },
  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null, sessionToken: null });
  },
}));
