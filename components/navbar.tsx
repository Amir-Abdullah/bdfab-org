'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, Menu, X } from 'lucide-react';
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
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-amber-100">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">

        {/* Logo */}
        <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent">
          BDFAB
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-[#FF7A3D] ${
                pathname === link.href
                  ? 'text-[#FF7A3D] border-b-2 border-[#FF7A3D]'
                  : 'text-[#5C3B28]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Cart */}
          <Link href="/cart" className="relative p-2">
            <ShoppingCart className="w-5 h-5 text-[#8B5E3C]" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF7A3D] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Auth Buttons */}
          {user ? (
            <Link
              href={user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}
              className="hidden md:block text-sm font-medium text-[#8B5E3C] hover:text-[#FF7A3D]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden md:block text-sm font-medium text-[#8B5E3C] hover:text-[#FF7A3D]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="hidden md:block text-sm px-4 py-2 rounded-full text-white font-medium"
                style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
              >
                Register
              </Link>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-amber-100 px-4 py-4 flex flex-col gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-medium ${
                pathname === link.href ? 'text-[#FF7A3D]' : 'text-[#5C3B28]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#8B5E3C]">Login</Link>
          <Link href="/register" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-[#FF7A3D]">Register</Link>
        </div>
      )}
    </nav>
  );
}

