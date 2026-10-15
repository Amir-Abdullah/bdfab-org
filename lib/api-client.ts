import axios from 'axios';
import { supabase } from './supabase-client';

const getBaseURL = () => {
  if (typeof window !== 'undefined') {
    return '/api/v1';
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  return '/api/v1';
};

const apiClient = axios.create({
  baseURL: getBaseURL(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auto-attach JWT token to every request safely with debug logging
apiClient.interceptors.request.use(async (config) => {
  try {
    // Strip redundant leading /api/v1 if present in url
    if (config.url?.startsWith('/api/v1')) {
      config.url = config.url.replace(/^\/api\/v1/, '');
    }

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

    // Runtime Debugger: Log outbound API calls
    if (process.env.NODE_ENV === 'development') {
      console.log(
        `%c[API Request] %c${config.method?.toUpperCase()} %c${config.baseURL}${config.url}`,
        'color: #FFB84D; font-weight: bold;',
        'color: #00E5FF; font-weight: bold;',
        'color: #FFF;'
      );
    }
  } catch (err) {
    console.warn('Network issue checking auth session, proceeding without token:', err);
  }
  return config;
}, (error) => {
  console.error('[API Request Error]', error);
  return Promise.reject(error);
});

// Handle errors gracefully with clear debug formatting
apiClient.interceptors.response.use(
  (response) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(
        `%c[API Response] %c${response.status} %c${response.config.url}`,
        'color: #10B981; font-weight: bold;',
        'color: #00E5FF; font-weight: bold;',
        'color: #888;'
      );
    }
    return response;
  },
  async (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url;
    const message = error?.response?.data?.error?.message || error?.message || 'Unknown network error';

    console.error(
      `%c[API Error ${status || 'NET_ERR'}] %c${url || ''} - ${message}`,
      'color: #EF4444; font-weight: bold;',
      'color: #F87171;',
      error?.response?.data || error
    );

    return Promise.reject(error);
  }
);

export { apiClient };
export default apiClient;
