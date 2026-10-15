'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, Menu, X, Cpu } from 'lucide-react';
import { useState } from 'react';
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
  { label: 'FAQ', href: '/faq' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const user = useAuthStore((state) => state.user);

  return (
    <header className="sticky top-0 z-50 bg-[var(--bg-primary)] border-b-3 border-[var(--border-main)] shadow-[0_4px_0px_var(--shadow-color)] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">

        {/* Crisp Pixel Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-[#FFB84D] text-[#1C1410] px-2.5 sm:px-3 py-1 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] font-pixel text-base sm:text-lg font-black tracking-wider group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform shrink-0">
            👾 BDFAB
          </div>
          <span className="hidden lg:inline-block text-xs font-bold text-[var(--text-muted)] tracking-wide uppercase font-sans">
            Digital Fabrication Platform
          </span>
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
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Theme Toggle (Sun/Moon) */}
          <ThemeToggle />

          {/* Cart Coin Counter */}
          <Link
            href="/cart"
            className="pixel-btn-accent px-2.5 sm:px-3 py-1.5 text-xs flex items-center gap-1.5 sm:gap-2 relative font-sans font-bold min-h-[40px]"
            id="nav-cart-btn"
          >
            <ShoppingCart className="w-4 h-4 text-[#1C1410]" />
            <span className="hidden sm:inline font-bold">Cart</span>
            <span className="bg-[#1C1410] text-[#FFB84D] text-xs font-bold px-1.5 sm:px-2 py-0.5 border border-[#1C1410]">
              {itemCount}
            </span>
          </Link>

          {/* Auth Controls */}
          {user ? (
            <Link
              href={user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
              className="hidden md:flex pixel-btn px-3 py-1.5 text-xs items-center gap-1.5 font-sans min-h-[40px]"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <div className="hidden md:flex items-center gap-1.5 font-sans">
              <Link
                href={pathname && pathname !== '/' && !pathname.startsWith('/login') ? `/login?redirect=${encodeURIComponent(pathname)}` : '/login'}
                className="pixel-btn-outline px-3 py-1.5 text-xs min-h-[40px]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="pixel-btn px-3.5 py-1.5 text-xs min-h-[40px]"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden pixel-btn-outline p-2 min-h-[40px] min-w-[40px]"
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
            <Link
              href={user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
              onClick={() => setMobileOpen(false)}
              className="pixel-btn text-center py-2.5 text-xs font-bold mt-2 min-h-[44px]"
            >
              Go to Dashboard
            </Link>
          ) : (
            <div className="flex gap-2 pt-2">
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
