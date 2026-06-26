import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const pathname = request.nextUrl.pathname;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-url.supabase.co';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

  const isSupabaseConfigured = url && !url.includes('placeholder') && anonKey && !anonKey.includes('placeholder');

  const protectedRoutes = ['/dashboard', '/checkout', '/custom-print/upload', '/custom-print/configure', '/custom-print/quote'];
  const adminRoutes = ['/admin'];
  const authRoutes = ['/login', '/register', '/forgot-password'];

  const isProtected = protectedRoutes.some(route => pathname.startsWith(route));
  const isAdmin = adminRoutes.some(route => pathname.startsWith(route));
  const isAuthRoute = authRoutes.some(route => pathname.startsWith(route));

  // Fast path 1: Skip session checks entirely for prefetch requests on public routes.
  // This avoids running blocking middleware logic on background prefetch requests.
  const isPrefetch = request.headers.get('x-middleware-prefetch') === '1' || request.headers.get('purpose') === 'prefetch';
  const isPublicRoute = !isProtected && !isAdmin && !isAuthRoute;

  if (isPublicRoute && isPrefetch) {
    return response;
  }

  // Fast path 2: Check if the request contains any Supabase auth cookies.
  // If there are no auth cookies, the user is definitely not logged in, so session is null.
  const hasAuthCookie = request.cookies.getAll().some(cookie => cookie.name.startsWith('sb-'));

  let session = null;

  if (isSupabaseConfigured) {
    // Only call getSession if we have an auth cookie AND:
    // - The route is protected/admin/auth (where we must redirect based on auth status), OR
    // - The route is public but we want to refresh the active session (only for real/non-prefetch navigations).
    const shouldCheckSession = hasAuthCookie && (!isPublicRoute || !isPrefetch);

    if (shouldCheckSession) {
      try {
        const supabase = createServerClient(
          url,
          anonKey,
          { 
            cookies: { 
              getAll: () => request.cookies.getAll(), 
              setAll: (cookies) => cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options)) 
            } 
          }
        );
        const { data } = await supabase.auth.getSession();
        session = data?.session;
      } catch (err) {
        console.warn('Error reading session in middleware, defaulting to null:', err);
      }
    }
  }

  if ((isProtected || isAdmin) && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};

