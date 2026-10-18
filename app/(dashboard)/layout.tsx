'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { 
  LayoutDashboard, 
  Package, 
  Upload, 
  FileText, 
  Heart, 
  MapPin, 
  User, 
  LogOut 
} from 'lucide-react';

const SIDEBAR_LINKS = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My Orders', href: '/dashboard/orders', icon: Package },
  { name: 'My Uploads', href: '/dashboard/uploads', icon: Upload },
  { name: 'My Quotes', href: '/dashboard/quotes', icon: FileText },
  { name: 'Wishlist', href: '/dashboard/wishlist', icon: Heart },
  { name: 'Addresses', href: '/dashboard/addresses', icon: MapPin },
  { name: 'Profile', href: '/dashboard/profile', icon: User },
];

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuthStore();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col md:flex-row transition-colors duration-200">
      
      {/* Mobile Top Scrollable Menu */}
      <div className="block md:hidden bg-[var(--bg-surface)] border-b-3 border-[var(--border-main)] sticky top-0 z-40 max-w-full overflow-x-auto whitespace-nowrap scrollbar-none px-4 py-3">
        <div className="flex space-x-2">
          {SIDEBAR_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold transition-all shrink-0 border-2 ${
                  isActive
                    ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)]'
                    : 'border-[var(--border-soft)] text-[var(--text-muted)] bg-[var(--bg-surface-warm)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}
          <button
            onClick={() => logout().then(() => router.push('/login'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-red-600 border-2 border-[var(--border-main)] shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden md:flex flex-col w-[260px] bg-[var(--bg-surface)] border-r-3 border-[var(--border-main)] fixed top-0 bottom-0 left-0 z-40 p-6 justify-between select-none shrink-0">
        <div className="space-y-8">
          {/* Logo / Title Brand header */}
          <div>
            <Link href="/" className="inline-block group mb-1">
              <div className="bg-[#FFB84D] text-[#1C1410] px-3 py-1 border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] font-pixel text-lg font-black tracking-wider">
                👾 BDFAB
              </div>
            </Link>
            <span className="font-pixel font-bold text-sm tracking-wide text-[#FF7A3D] block mt-2 uppercase">
              MEMBER PORTAL
            </span>
            <span className="text-[10px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-wider block">
              Digital Fabrication Lab
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col space-y-2">
            {SIDEBAR_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold transition-all border-2 ${
                    isActive
                      ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
              <div className="pt-2">
                <Link
                  href="/admin"
                  className="flex items-center justify-between p-2.5 bg-orange-500/15 border-2 border-[#FF7A3D] text-[#FF7A3D] font-bold text-xs uppercase tracking-wider hover:bg-[#FF7A3D] hover:text-white transition-all shadow-[2px_2px_0px_var(--shadow-color)]"
                >
                  <span>⚡ Admin Central</span>
                  <span className="text-[10px]">▶</span>
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* User Card at Bottom */}
        <div className="pt-6 border-t-2 border-[var(--border-soft)] space-y-4">
          <div className="flex items-center gap-3 p-2 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)]">
            <div className="w-9 h-9 border-2 border-[var(--border-main)] bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-bold text-xs shrink-0">
              {user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-xs truncate text-[var(--text-primary)]">
                {user.firstName} {user.lastName}
              </h4>
              <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest bg-orange-100 text-[#FF7A3D] px-1.5 py-0.5 border border-[#FF7A3D]/40">
                {user.role}
              </span>
            </div>
          </div>

          <button
            onClick={() => logout().then(() => router.push('/login'))}
            className="pixel-btn-outline w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold text-red-500 hover:text-red-600 uppercase tracking-wider"
          >
            <span>End Session</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 md:pl-[260px] p-4 sm:p-6 max-w-full overflow-hidden">
        <div id="dashboard-wrapper" className="max-w-6xl mx-auto py-2">
          {children}
        </div>
      </main>

    </div>
  );
}
