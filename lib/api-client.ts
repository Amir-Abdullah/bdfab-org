import axios from 'axios';
import { supabase } from './supabase-client';

const getBaseURL = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/api/v1`;
  }
  return 'http://localhost:5000/api/v1';
};

const apiClient = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auto-attach JWT token to every request safely
apiClient.interceptors.request.use(async (config) => {
  try {
    let sessionToken: string | null = null;

    if (typeof window !== 'undefined') {
      const storedAuth = localStorage.getItem('bdfab-auth-storage');
      if (storedAuth) {
        try {
          const parsed = JSON.parse(storedAuth);
          sessionToken = parsed?.state?.sessionToken || null;
        } catch (e) {
          // ignore parse error
        }
      }
    }

    if (!sessionToken) {
      const { data } = await supabase.auth.getSession();
      sessionToken = data?.session?.access_token || null;
    }

    if (sessionToken) {
      config.headers.Authorization = `Bearer ${sessionToken}`;
    }
  } catch (err) {
    console.warn('Network issue checking auth session, proceeding without token:', err);
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle 401 errors globally
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        // ignore signout errors
      }
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
