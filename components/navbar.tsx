'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, Menu, X, Cpu, ShieldCheck, User, LogOut, ChevronDown, Package, Building2, Sparkles } from 'lucide-react';
import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import ThemeToggle from '@/components/theme-toggle';

const emptySubscribe = () => () => {};

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'Custom Print', href: '/custom-print' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const items = useCartStore((state) => state.items);
  const itemCount = mounted ? items.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const { user, logout } = useAuthStore();

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  // Close user dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[var(--bg-primary)]/90 backdrop-blur-md supports-[backdrop-filter]:bg-[var(--bg-primary)]/80 border-b-2 border-[var(--border-main)] shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 flex items-center justify-between h-16">

        {/* Brand Logo - Just bdfab */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="bg-[#FFB84D] text-[#1C1410] px-2.5 sm:px-3 py-1 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] font-pixel text-base sm:text-lg font-black tracking-wider group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform">
            👾 bdfab
          </div>
        </Link>

        {/* Desktop Links - Clean High-Readability Font */}
        <nav className="hidden md:flex items-center gap-1 font-sans">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 text-xs lg:text-sm font-semibold transition-all duration-150 rounded-md border-2 ${
                  isActive
                    ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)]'
                    : 'border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Theme Toggle (Sun/Moon) */}
          <ThemeToggle />

          {/* Cart Coin Counter */}
          <Link
            href="/cart"
            className="pixel-btn-accent px-2.5 sm:px-3 py-1.5 text-xs flex items-center gap-1.5 sm:gap-2 relative font-sans font-bold min-h-[38px] rounded-md"
            id="nav-cart-btn"
          >
            <ShoppingCart className="w-4 h-4 text-[#1C1410]" />
            <span className="hidden sm:inline font-bold">Cart</span>
            <span className="bg-[#1C1410] text-[#FFB84D] text-xs font-bold px-1.5 sm:px-2 py-0.5 border border-[#1C1410] rounded-xs">
              {itemCount}
            </span>
          </Link>

          {/* User Auth Section */}
          {user ? (
            <div className="relative hidden md:block" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="pixel-btn px-2.5 py-1.5 text-xs flex items-center gap-2 font-sans min-h-[38px] rounded-md cursor-pointer"
                id="nav-user-menu-btn"
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
              >
                <div className="w-5 h-5 bg-[#1C1410] text-[#FFB84D] border border-white flex items-center justify-center font-bold text-[10px] shrink-0 rounded-xs">
                  {user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate font-bold text-white">
                  {user.firstName || user.email.split('@')[0]}
                </span>
                {isAdmin && (
                  <span className="text-[9px] bg-[#1C1410] text-amber-300 px-1 py-0.5 border border-amber-300/40 uppercase font-mono font-bold rounded-xs">
                    {user.role === 'SUPER_ADMIN' ? 'SUPER' : 'ADMIN'}
                  </span>
                )}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* User Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] rounded-md shadow-[4px_4px_0px_var(--shadow-color)] p-2 z-50 font-sans animate-[fadeIn_0.15s_ease-out]">
                  {/* User Info Header */}
                  <div className="p-2 border-b border-[var(--border-soft)] mb-2">
                    <p className="font-bold text-xs truncate text-[var(--text-primary)]">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 bg-orange-100 dark:bg-orange-950/60 text-[#FF7A3D] border border-[#FF7A3D]/40 rounded-xs">
                      {user.role}
                    </span>
                  </div>

                  {/* Admin Direct Link */}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 p-2 rounded text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors border border-amber-500/30 mb-1"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-500" />
                      <span>⚡ Admin Portal</span>
                    </Link>
                  )}

                  {/* B2B Wholesale Portal Link */}
                  {(user.role === 'B2B_CLIENT' || isAdmin) && (
                    <Link
                      href="/b2b"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 p-2 rounded text-xs font-bold bg-orange-500/10 text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white transition-colors border border-orange-500/30 mb-1"
                    >
                      <Building2 className="w-4 h-4 text-[#FF7A3D]" />
                      <span>💼 B2B Wholesale Portal</span>
                    </Link>
                  )}

                  {/* Community Maker Hub Link */}
                  {(user.role === 'COMMUNITY_MEMBER' || isAdmin) && (
                    <Link
                      href="/community"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 p-2 rounded text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-colors border border-indigo-500/30 mb-1"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      <span>🚀 Community Maker Hub</span>
                    </Link>
                  )}

                  {/* Role Upgrade Link */}
                  {user.role === 'CUSTOMER' && (
                    <Link
                      href="/dashboard/apply"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 p-2 rounded text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 transition-colors mb-1"
                    >
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>✨ Upgrade to B2B / Maker</span>
                    </Link>
                  )}

                  {/* Customer Dashboard Link */}
                  <Link
                    href="/dashboard"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 p-2 rounded text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D] transition-colors"
                  >
                    <Cpu className="w-4 h-4 text-[#FF7A3D]" />
                    <span>Member Dashboard</span>
                  </Link>

                  <Link
                    href="/dashboard/orders"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 p-2 rounded text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D] transition-colors"
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    <span>My Orders</span>
                  </Link>

                  {/* Logout Button */}
                  <div className="pt-2 border-t border-[var(--border-soft)] mt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-between p-2 rounded text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                    >
                      <span>Sign Out</span>
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-1.5 font-sans">
              <Link
                href={pathname && pathname !== '/' && !pathname.startsWith('/login') ? `/login?redirect=${encodeURIComponent(pathname)}` : '/login'}
                className="pixel-btn-outline px-3 py-1.5 text-xs min-h-[38px] flex items-center rounded-md"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="pixel-btn px-3.5 py-1.5 text-xs min-h-[38px] flex items-center rounded-md"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            id="mobile-toggle-btn"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md border-2 border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D] focus:outline-none focus:ring-2 focus:ring-[#FF7A3D] transition-all min-h-[40px] min-w-[40px] cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Sheet Navigation with Backdrop Overlay */}
      {mobileOpen && (
        <>
          {/* Backdrop lock */}
          <div
            id="mobile-drawer-backdrop"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-xs transition-opacity animate-[fadeIn_0.15s_ease-out]"
          />

          {/* Sliding Drawer Panel */}
          <div
            id="mobile-drawer-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            className="fixed inset-y-0 right-0 z-50 w-[85vw] max-w-[340px] bg-[var(--bg-primary)] border-l-3 border-[var(--border-main)] shadow-2xl flex flex-col justify-between p-4 md:hidden overflow-y-auto animate-slide-in-right font-sans"
          >
            <div className="space-y-4">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-main)]">
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-base font-black text-[#FF7A3D]">👾 BDFAB</span>
                  <span className="pixel-badge text-[9px]">MENU</span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 border-2 border-[var(--border-main)] rounded-md hover:bg-[var(--bg-surface-warm)] text-[var(--text-primary)] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Close Navigation Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Status Bar on Mobile */}
              {user && (
                <div className="p-3 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] flex items-center justify-between rounded-md">
                  <div className="min-w-0 flex-1 mr-2">
                    <p className="font-bold text-xs truncate text-[var(--text-primary)]">
                      {user.firstName} {user.lastName}
                    </p>
                    <span className="text-[10px] font-mono text-[#FF7A3D] font-bold uppercase">{user.role}</span>
                  </div>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="pixel-btn px-2.5 py-1 text-[11px] font-bold shrink-0 min-h-[36px]"
                    >
                      Admin
                    </Link>
                  )}
                </div>
              )}

              {/* Navigation Links */}
              <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation links">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`text-sm font-semibold p-3 border-2 border-[var(--border-main)] min-h-[44px] flex items-center justify-between rounded-md transition-all ${
                      pathname === link.href
                        ? 'bg-[#FF7A3D] text-white shadow-[2px_2px_0px_var(--shadow-color)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                    }`}
                  >
                    <span>{link.label}</span>
                    <span className="text-xs opacity-60">▶</span>
                  </Link>
                ))}

                {/* Orders Link */}
                <Link
                  href="/dashboard/orders"
                  onClick={() => setMobileOpen(false)}
                  className={`text-sm font-semibold p-3 border-2 border-[var(--border-main)] min-h-[44px] flex items-center justify-between rounded-md transition-all ${
                    pathname === '/dashboard/orders'
                      ? 'bg-[#FF7A3D] text-white shadow-[2px_2px_0px_var(--shadow-color)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#FF7A3D]" />
                    <span>My Orders</span>
                  </div>
                  <span className="text-xs opacity-60">▶</span>
                </Link>

                {/* Cart Link */}
                <Link
                  href="/cart"
                  onClick={() => setMobileOpen(false)}
                  className={`text-sm font-semibold p-3 border-2 border-[var(--border-main)] min-h-[44px] flex items-center justify-between rounded-md transition-all ${
                    pathname === '/cart'
                      ? 'bg-[#FF7A3D] text-white shadow-[2px_2px_0px_var(--shadow-color)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-[#FF7A3D]" />
                    <span>Cart ({itemCount})</span>
                  </div>
                  <span className="text-xs opacity-60">▶</span>
                </Link>
              </nav>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t-2 border-[var(--border-soft)] space-y-2 mt-4">
              {user ? (
                <div className="flex flex-col gap-2">
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="pixel-btn text-center py-2.5 text-xs font-bold min-h-[44px] rounded-md"
                    >
                      ⚡ Admin Central
                    </Link>
                  )}
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="pixel-btn-outline text-center py-2.5 text-xs font-bold min-h-[44px] rounded-md"
                  >
                    Member Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="pixel-btn-outline text-center py-2 text-xs font-bold text-red-500 border-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 min-h-[44px] rounded-md cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href={pathname && pathname !== '/' && !pathname.startsWith('/login') ? `/login?redirect=${encodeURIComponent(pathname)}` : '/login'}
                    onClick={() => setMobileOpen(false)}
                    className="pixel-btn-outline flex-1 text-center py-2.5 text-xs font-bold min-h-[44px] rounded-md"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="pixel-btn flex-1 text-center py-2.5 text-xs font-bold min-h-[44px] rounded-md"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
