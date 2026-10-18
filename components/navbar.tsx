'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, Menu, X, Cpu, ShieldCheck, User, LogOut, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import ThemeToggle from '@/components/theme-toggle';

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
  const userMenuRef = useRef<HTMLDivElement>(null);

  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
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

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-[var(--bg-primary)] border-b-3 border-[var(--border-main)] shadow-[0_4px_0px_var(--shadow-color)] transition-colors duration-200">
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
                className={`px-3 py-1.5 text-xs lg:text-sm font-semibold transition-all duration-150 border-2 ${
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
            className="pixel-btn-accent px-2.5 sm:px-3 py-1.5 text-xs flex items-center gap-1.5 sm:gap-2 relative font-sans font-bold min-h-[38px]"
            id="nav-cart-btn"
          >
            <ShoppingCart className="w-4 h-4 text-[#1C1410]" />
            <span className="hidden sm:inline font-bold">Cart</span>
            <span className="bg-[#1C1410] text-[#FFB84D] text-xs font-bold px-1.5 sm:px-2 py-0.5 border border-[#1C1410]">
              {itemCount}
            </span>
          </Link>

          {/* User Auth Section */}
          {user ? (
            <div className="relative hidden md:block" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="pixel-btn px-2.5 py-1.5 text-xs flex items-center gap-2 font-sans min-h-[38px] cursor-pointer"
                id="nav-user-menu-btn"
              >
                <div className="w-5 h-5 bg-[#1C1410] text-[#FFB84D] border border-white flex items-center justify-center font-bold text-[10px] shrink-0">
                  {user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase()}
                </div>
                <span className="max-w-[100px] truncate font-bold text-white">
                  {user.firstName || user.email.split('@')[0]}
                </span>
                {isAdmin && (
                  <span className="text-[9px] bg-[#1C1410] text-amber-300 px-1 py-0.5 border border-amber-300/40 uppercase font-mono font-bold">
                    {user.role === 'SUPER_ADMIN' ? 'SUPER' : 'ADMIN'}
                  </span>
                )}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* User Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] p-2 z-50 font-sans animate-[fadeIn_0.15s_ease-out]">
                  {/* User Info Header */}
                  <div className="p-2 border-b-2 border-[var(--border-soft)] mb-2">
                    <p className="font-bold text-xs truncate text-[var(--text-primary)]">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 bg-orange-100 dark:bg-orange-950/60 text-[#FF7A3D] border border-[#FF7A3D]/40">
                      {user.role}
                    </span>
                  </div>

                  {/* Admin Direct Link */}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 p-2 text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors border border-amber-500/30 mb-1"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-500" />
                      <span>⚡ Admin Portal</span>
                    </Link>
                  )}

                  {/* Customer Dashboard Link */}
                  <Link
                    href="/dashboard"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 p-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D] transition-colors"
                  >
                    <Cpu className="w-4 h-4 text-[#FF7A3D]" />
                    <span>Member Dashboard</span>
                  </Link>

                  <Link
                    href="/dashboard/orders"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 p-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D] transition-colors"
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    <span>My Orders</span>
                  </Link>

                  {/* Logout Button */}
                  <div className="pt-2 border-t border-[var(--border-soft)] mt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-between p-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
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
                className="pixel-btn-outline px-3 py-1.5 text-xs min-h-[38px] flex items-center"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="pixel-btn px-3.5 py-1.5 text-xs min-h-[38px] flex items-center"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden pixel-btn-outline p-2 min-h-[38px] min-w-[38px]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[var(--bg-primary)] border-t-3 border-[var(--border-main)] px-4 py-4 flex flex-col gap-2 font-sans max-h-[calc(100vh-4rem)] overflow-y-auto">
          {/* User Status Bar on Mobile */}
          {user && (
            <div className="p-3 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] flex items-center justify-between mb-1">
              <div>
                <p className="font-bold text-xs text-[var(--text-primary)]">
                  {user.firstName} {user.lastName}
                </p>
                <span className="text-[10px] font-mono text-[#FF7A3D] font-bold uppercase">{user.role}</span>
              </div>
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="pixel-btn px-2.5 py-1 text-[11px] font-bold"
                >
                  Admin Portal
                </Link>
              )}
            </div>
          )}

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-semibold p-3 border-2 border-[var(--border-main)] min-h-[44px] flex items-center justify-between ${
                pathname === link.href
                  ? 'bg-[#FF7A3D] text-white shadow-[2px_2px_0px_var(--shadow-color)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              <span>{link.label}</span>
              <span className="text-xs opacity-60">▶</span>
            </Link>
          ))}

          {user ? (
            <div className="flex flex-col gap-2 pt-2 border-t-2 border-[var(--border-soft)]">
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="pixel-btn text-center py-2.5 text-xs font-bold min-h-[44px]"
                >
                  ⚡ Admin Central
                </Link>
              )}
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="pixel-btn-outline text-center py-2.5 text-xs font-bold min-h-[44px]"
              >
                Member Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="pixel-btn-outline text-center py-2 text-xs font-bold text-red-500 border-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex gap-2 pt-2 border-t-2 border-[var(--border-soft)]">
              <Link
                href={pathname && pathname !== '/' && !pathname.startsWith('/login') ? `/login?redirect=${encodeURIComponent(pathname)}` : '/login'}
                onClick={() => setMobileOpen(false)}
                className="pixel-btn-outline flex-1 text-center py-2.5 text-xs font-bold min-h-[44px]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="pixel-btn flex-1 text-center py-2.5 text-xs font-bold min-h-[44px]"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
