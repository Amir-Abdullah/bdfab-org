'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, Menu, X, Cpu } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';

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
  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const user = useAuthStore((state) => state.user);

  return (
    <header className="sticky top-0 z-50 bg-[#FFF8F0] border-b-3 border-[#1C1410] shadow-[0_4px_0px_rgba(28,20,16,0.1)]">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">

        {/* Crisp Pixel Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-[#FFB84D] text-[#1C1410] px-3 py-1 border-3 border-[#1C1410] shadow-[3px_3px_0px_#1C1410] font-pixel text-lg font-black tracking-wider group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform">
            👾 BDFAB
          </div>
          <span className="hidden sm:inline-block text-xs font-bold text-[#8B5E3C] tracking-wide uppercase font-sans">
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
                className={`px-3.5 py-1.5 text-sm font-semibold transition-all duration-150 rounded-md ${
                  isActive
                    ? 'bg-[#FF7A3D] text-white border-2 border-[#1C1410] shadow-[2px_2px_0px_#1C1410]'
                    : 'text-[#1C1410] hover:bg-[#F5E6D3] hover:text-[#FF7A3D]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side Controls */}
        <div className="flex items-center gap-3">
          {/* Cart Coin Counter */}
          <Link
            href="/cart"
            className="pixel-btn-accent px-3 py-1.5 text-xs flex items-center gap-2 relative font-sans font-bold"
            id="nav-cart-btn"
          >
            <ShoppingCart className="w-4 h-4 text-[#1C1410]" />
            <span className="hidden sm:inline font-bold">Cart</span>
            <span className="bg-[#1C1410] text-[#FFB84D] text-xs font-bold px-2 py-0.5 border border-[#1C1410]">
              {itemCount}
            </span>
          </Link>

          {/* Auth Controls */}
          {user ? (
            <Link
              href={user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
              className="hidden md:flex pixel-btn px-3.5 py-1.5 text-xs items-center gap-1.5 font-sans"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <div className="hidden md:flex items-center gap-2 font-sans">
              <Link
                href={pathname && pathname !== '/' && !pathname.startsWith('/login') ? `/login?redirect=${encodeURIComponent(pathname)}` : '/login'}
                className="pixel-btn-outline px-3.5 py-1.5 text-xs"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="pixel-btn px-4 py-1.5 text-xs"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden pixel-btn-outline p-1.5"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FFF8F0] border-t-3 border-[#1C1410] px-4 py-4 flex flex-col gap-2 font-sans">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-semibold p-2.5 border-2 border-[#1C1410] ${
                pathname === link.href ? 'bg-[#FF7A3D] text-white shadow-[2px_2px_0px_#1C1410]' : 'bg-white text-[#1C1410]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {!user && (
            <div className="flex gap-2 pt-2">
              <Link
                href={pathname && pathname !== '/' && !pathname.startsWith('/login') ? `/login?redirect=${encodeURIComponent(pathname)}` : '/login'}
                onClick={() => setMobileOpen(false)}
                className="pixel-btn-outline flex-1 text-center py-2 text-xs font-bold"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="pixel-btn flex-1 text-center py-2 text-xs font-bold"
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
