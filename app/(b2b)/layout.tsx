'use client';

import { useState } from 'react';
import Link from 'next/navigation';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { 
  Building2, 
  LayoutDashboard, 
  Package, 
  FileText, 
  Settings, 
  ShoppingBag, 
  ArrowLeft,
  LogOut,
  Sparkles,
  Truck
} from 'lucide-react';

const B2B_NAV_ITEMS = [
  { name: 'Shop Overview', href: '/b2b', icon: LayoutDashboard },
  { name: 'Wholesale Catalog', href: '/products?category=wholesale', icon: ShoppingBag },
  { name: 'Bulk RFQs & Quotes', href: '/b2b/rfq', icon: FileText },
  { name: 'Orders & Tracking', href: '/b2b/orders', icon: Package },
];

export default function B2bLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] font-sans flex flex-col">
      {/* Top B2B Specialized Navigation Bar */}
      <header className="bg-[var(--bg-surface)] border-b-2 border-[var(--border-main)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <NextLink href="/" className="text-xs text-[var(--text-muted)] hover:text-[#FF7A3D] flex items-center gap-1 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </NextLink>

            <div className="h-4 w-px bg-[var(--border-soft)]" />

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-950/60 border border-orange-300 dark:border-orange-800 flex items-center justify-center text-[#FF7A3D]">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm tracking-tight text-[var(--text-primary)]">BDFAB B2B</span>
                  <span className="text-[9px] bg-[#FF7A3D] text-white px-1.5 py-0.2 rounded font-mono font-bold uppercase">
                    Wholesale
                  </span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">Commercial Fabrication Portal</p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {B2B_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <NextLink
                  key={item.name}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    isActive
                      ? 'bg-[#FF7A3D] text-white shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.name}</span>
                </NextLink>
              );
            })}
          </nav>

          {/* User Profile Info */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold leading-tight text-[var(--text-primary)]">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[10px] text-[#FF7A3D] font-mono font-bold">Wholesale Tier 1 (15% OFF)</p>
            </div>

            <button
              onClick={() => logout().then(() => router.push('/login'))}
              title="Sign Out"
              className="p-2 text-[var(--text-muted)] hover:text-rose-500 rounded-md border border-[var(--border-soft)] hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
