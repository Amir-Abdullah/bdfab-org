'use client';

import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { 
  Sparkles, 
  Layers, 
  Radio, 
  ShoppingBag, 
  ArrowLeft,
  LogOut,
  Cpu
} from 'lucide-react';

const COMMUNITY_NAV_ITEMS = [
  { name: 'Community Hub', href: '/community', icon: Sparkles },
  { name: 'Full Maker Catalog', href: '/products', icon: ShoppingBag },
  { name: 'Slicer & Sourcing', href: '/custom-print', icon: Layers },
];

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] font-sans flex flex-col">
      {/* Top Community Header */}
      <header className="bg-[var(--bg-surface)] border-b-2 border-[var(--border-main)] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <NextLink href="/" className="text-xs text-[var(--text-muted)] hover:text-indigo-600 flex items-center gap-1 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </NextLink>

            <div className="h-4 w-px bg-[var(--border-soft)]" />

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 border border-indigo-300 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-sm tracking-tight text-[var(--text-primary)]">BDFAB Community</span>
                  <span className="text-[9px] bg-indigo-600 text-white px-1.5 py-0.2 rounded font-mono font-bold uppercase">
                    PRO MAKER
                  </span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">Model Pipeline & Maker Updates Hub</p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {COMMUNITY_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <NextLink
                  key={item.name}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.name}</span>
                </NextLink>
              );
            })}
          </nav>

          {/* User Profile */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold leading-tight text-[var(--text-primary)]">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono font-bold">Pro Maker Member</p>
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

      {/* Main Community Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
