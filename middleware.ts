import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const pathname = request.nextUrl.pathname;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-url.supabase.co';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

  const isSupabaseConfigured = url && !url.includes('placeholder') && anonKey && !anonKey.includes('placeholder');

  const protectedRoutes = ['/dashboard', '/checkout'];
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

  // Fast path 2: Check if the request contains any Supabase auth cookies or local session cookie.
  const hasSupabaseCookie = request.cookies.getAll().some(cookie => cookie.name.startsWith('sb-'));
  const bdfabSessionCookie = request.cookies.get('bdfab-session')?.value;
  const bdfabRoleCookie = request.cookies.get('bdfab-role')?.value;
  const hasAuthCookie = hasSupabaseCookie || bdfabSessionCookie === 'active';

  let session: any = null;

  if (isSupabaseConfigured && hasSupabaseCookie) {
    // Only call getSession if we have a Supabase auth cookie AND:
    // - The route is protected/admin/auth (where we must redirect based on auth status), OR
    // - The route is public but we want to refresh the active session (only for real/non-prefetch navigations).
    const shouldCheckSession = !isPublicRoute || !isPrefetch;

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
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          session = { user };
        }
      } catch (err) {
        console.warn('Error reading session in middleware, defaulting to null:', err);
      }
    }
  }

  // Fallback to active app session cookie if Supabase user check didn't produce a session
  if (!session && bdfabSessionCookie === 'active') {
    session = {
      user: {
        role: bdfabRoleCookie || 'CUSTOMER',
      },
    };
  }

  if (process.env.NODE_ENV === 'development' && (isProtected || isAdmin || isAuthRoute)) {
    console.log(`[Middleware] Path: ${pathname} | Auth: ${session ? 'Authenticated (' + (session.user?.role || 'User') + ')' : 'Guest'}`);
  }

  if (isProtected && !session) {
    console.log(`[Middleware] Redirecting unauthenticated user from ${pathname} to /login`);
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (isAdmin) {
    if (!session) {
      console.log(`[Middleware] Redirecting unauthenticated user from admin ${pathname} to /login`);
      const redirectUrl = new URL('/login', request.url);
      redirectUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(redirectUrl);
    }
    const userRole = session.user?.user_metadata?.role || session.user?.role || bdfabRoleCookie;
    if (userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
      console.log(`[Middleware] Denied non-admin user (${userRole}) access to ${pathname}, redirecting to /dashboard`);
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  if (isAuthRoute && session) {
    console.log(`[Middleware] Authenticated user on ${pathname}, redirecting to /dashboard`);
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};

