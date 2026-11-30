'use client';

import { useState, useEffect } from 'react';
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
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';

const SIDEBAR_LINKS = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Partner / Maker Roles', href: '/dashboard/apply', icon: Sparkles },
  { name: 'My Orders', href: '/dashboard/orders', icon: Package },
  { name: 'My Uploads & Quotes', href: '/dashboard/uploads', icon: Upload },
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem('bdfab_sidebar_collapsed');
        if (saved !== null) {
          setCollapsed(saved === 'true');
        } else if (typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024) {
          setCollapsed(true);
        }
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem('bdfab_sidebar_collapsed', String(next));
    } catch {}
  };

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
      
      {/* Mobile Top Navigation Bar */}
      <div className="md:hidden bg-[var(--bg-surface)] border-b-2 border-[var(--border-main)] flex items-center justify-between px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Link href="/" className="bg-[#FFB84D] text-[#1C1410] px-2.5 py-1 border-2 border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] font-pixel text-sm font-black">
            👾 BDFAB
          </Link>
          <span className="text-[10px] uppercase font-pixel tracking-wider bg-orange-500/20 text-[#FF7A3D] px-2 py-0.5 border border-[#FF7A3D]/40 font-bold">
            MEMBER PORTAL
          </span>
        </div>

        <button
          id="dashboard-mobile-toggle-btn"
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-md border-2 border-[var(--border-main)] bg-[var(--bg-surface-warm)] text-[var(--text-primary)] hover:text-[#FF7A3D] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Toggle Dashboard Navigation"
          aria-expanded={mobileOpen}
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Drawer Sheet with Backdrop Overlay */}
      {mobileOpen && (
        <>
          <div
            id="dashboard-mobile-backdrop"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-xs transition-opacity animate-[fadeIn_0.15s_ease-out]"
          />

          <div
            id="dashboard-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard Navigation"
            className="fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[300px] bg-[var(--bg-surface)] border-r-3 border-[var(--border-main)] shadow-2xl flex flex-col justify-between p-5 md:hidden overflow-y-auto animate-slide-in-left font-sans"
          >
            <div className="space-y-5">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-soft)]">
                <div>
                  <span className="font-pixel font-bold text-base text-[#FF7A3D] uppercase tracking-wide block">
                    MEMBER PORTAL
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono block">Personal Dashboard</span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-md hover:bg-[var(--bg-surface-warm)] text-[var(--text-muted)] hover:text-[var(--text-primary)] min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                  aria-label="Close Dashboard Navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col space-y-1.5" aria-label="Dashboard mobile links">
                {SIDEBAR_LINKS.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold rounded-md transition-all border-2 ${
                        isActive
                          ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)]'
                          : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#FFB84D]" />
                      <span>{link.name}</span>
                    </Link>
                  );
                })}

                {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                  <div className="pt-2">
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between p-2.5 bg-orange-500/10 border border-[#FF7A3D]/40 text-[#FF7A3D] font-bold text-xs uppercase tracking-wider hover:bg-[#FF7A3D] hover:text-white transition-all rounded-md"
                    >
                      <span>⚡ Admin Central</span>
                      <span className="text-[10px]">▶</span>
                    </Link>
                  </div>
                )}
              </nav>
            </div>

            {/* Bottom Section */}
            <div className="pt-4 border-t-2 border-[var(--border-soft)] space-y-3">
              <div className="flex items-center gap-3 p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded-md">
                <div className="w-8 h-8 border border-[var(--border-main)] bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-bold text-xs shrink-0 rounded-xs">
                  {user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-xs truncate text-[var(--text-primary)]">
                    {user.firstName} {user.lastName}
                  </h4>
                  <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest bg-orange-100 text-[#FF7A3D] px-1.5 py-0.5 border border-[#FF7A3D]/40 rounded-xs">
                    {user.role}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setMobileOpen(false);
                  logout().then(() => router.push('/login'));
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold text-red-500 hover:text-red-600 uppercase tracking-wider rounded-md border border-red-500/30 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer min-h-[44px]"
              >
                <span>End Session</span>
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Desktop Persistent Left Sidebar */}
      <aside className={`hidden md:flex flex-col ${collapsed ? 'w-[72px]' : 'w-[260px]'} bg-[var(--bg-surface)] border-r border-[var(--border-soft)] fixed top-0 bottom-0 left-0 z-40 p-4 justify-between select-none shrink-0 transition-all duration-200`}>
        <div className="space-y-6">
          {/* Logo / Title Brand header & Collapse Toggle */}
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
            {!collapsed ? (
              <div>
                <Link href="/" className="inline-block group mb-1">
                  <div className="bg-[#FFB84D] text-[#1C1410] px-2.5 py-0.5 border-2 border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)] font-pixel text-base font-black tracking-wider">
                    👾 BDFAB
                  </div>
                </Link>
                <span className="font-pixel font-bold text-xs tracking-wide text-[#FF7A3D] block mt-1 uppercase">
                  MEMBER PORTAL
                </span>
                <span className="text-[10px] font-mono font-bold text-[var(--text-muted)] uppercase tracking-wider block">
                  Digital Fabrication Lab
                </span>
              </div>
            ) : (
              <div className="mx-auto">
                <Link href="/" className="inline-block" title="BDFAB Member Portal">
                  <div className="w-8 h-8 bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-pixel text-sm font-black border border-[var(--border-main)]">
                    👾
                  </div>
                </Link>
              </div>
            )}
            <button
              onClick={toggleCollapse}
              className={`p-1.5 rounded-md hover:bg-[var(--bg-surface-warm)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer ${collapsed ? 'w-full mt-2 flex justify-center' : ''}`}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label="Toggle sidebar collapse"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col space-y-1">
            {SIDEBAR_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  title={collapsed ? link.name : undefined}
                  className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-md transition-all ${
                    isActive
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold border-l-4 border-amber-500 shadow-xs'
                      : 'border-l-4 border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-warm)] hover:text-[#FF7A3D]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-500' : 'text-[#FF7A3D]'}`} />
                  {!collapsed && <span>{link.name}</span>}
                </Link>
              );
            })}

            {!collapsed && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
              <div className="pt-2">
                <Link
                  href="/admin"
                  className="flex items-center justify-between p-2.5 bg-orange-500/10 border border-[#FF7A3D]/40 text-[#FF7A3D] font-bold text-xs uppercase tracking-wider hover:bg-[#FF7A3D] hover:text-white transition-all rounded-md"
                >
                  <span>⚡ Admin Central</span>
                  <span className="text-[10px]">▶</span>
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* User Card at Bottom */}
        <div className="pt-4 border-t border-[var(--border-soft)] space-y-2">
          {!collapsed ? (
            <div className="flex items-center gap-3 p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] rounded-md">
              <div className="w-8 h-8 border border-[var(--border-main)] bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-bold text-xs shrink-0 rounded-xs">
                {user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-xs truncate text-[var(--text-primary)]">
                  {user.firstName} {user.lastName}
                </h4>
                <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest bg-orange-100 text-[#FF7A3D] px-1.5 py-0.5 border border-[#FF7A3D]/40 rounded-xs">
                  {user.role}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title={`${user.firstName} (${user.role})`}>
              <div className="w-8 h-8 border border-[var(--border-main)] bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-bold text-xs rounded-xs">
                {user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase()}
              </div>
            </div>
          )}

          <button
            onClick={() => logout().then(() => router.push('/login'))}
            className={`w-full flex items-center ${collapsed ? 'justify-center p-2' : 'justify-between px-3.5 py-2'} text-xs font-bold text-red-500 hover:text-red-600 uppercase tracking-wider rounded-md border border-red-500/30 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer`}
            title="End Session"
          >
            {!collapsed && <span>End Session</span>}
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className={`flex-1 ${collapsed ? 'md:pl-[72px]' : 'md:pl-[260px]'} p-4 sm:p-6 max-w-full overflow-hidden transition-all duration-200`}>
        <div id="dashboard-wrapper" className="max-w-6xl mx-auto py-2">
          {children}
        </div>
      </main>

    </div>
  );
}
