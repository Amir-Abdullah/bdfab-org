'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/auth-store';
import {
  LayoutDashboard,
  Package,
  Layers,
  FileCheck2,
  DollarSign,
  Tag,
  FolderTree,
  Mail,
  Users,
  Compass,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';

const ADMIN_LINKS = [
  { name: 'Dashboard Overview', href: '/admin', icon: LayoutDashboard },
  { name: 'Role Applications', href: '/admin/role-applications', icon: ShieldCheck },
  { name: 'Custom Quotations', href: '/admin/quotations', icon: FileCheck2 },
  { name: 'Orders Management', href: '/admin/orders', icon: Package },
  { name: 'Live Print Tracking', href: '/admin/print-tracking', icon: Compass },
  { name: 'Model Sourcing Pipeline', href: '/admin/pipeline', icon: Compass },
  { name: 'Product Inventory', href: '/admin/products', icon: Layers },
  { name: 'Categories Manager', href: '/admin/categories', icon: FolderTree },
  { name: 'Brands / Producers', href: '/admin/brands', icon: Tag },
  { name: 'Ledger & Payments', href: '/admin/transactions', icon: DollarSign },
  { name: 'Contact Inquiries', href: '/admin/contact', icon: Mail },
  { name: 'Users & Roles', href: '/admin/users', icon: Users },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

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
    if (!loading && (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN'))) {
      router.push('/login?redirect=/admin');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1C1410] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#140E0A] text-[#FFF7F0] flex flex-col md:flex-row font-sans">
      
      {/* Mobile AppBar / Top Header */}
      <div className="md:hidden bg-[#1C1410] border-b-3 border-[#FF7A3D] flex justify-between items-center px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Link href="/" className="bg-[#FFB84D] text-[#1C1410] px-2.5 py-1 border-2 border-white shadow-[2px_2px_0px_#000] font-pixel text-sm font-black">
            👾 BDFAB
          </Link>
          <span className="text-[10px] uppercase font-pixel tracking-wider bg-orange-500/20 text-[#FF7A3D] px-2 py-0.5 border border-[#FF7A3D]/40 font-bold">
            ADMIN ROOT
          </span>
        </div>

        <button
          onClick={() => setMobileOpen(true)}
          className="pixel-btn-outline p-2 min-h-[40px] min-w-[40px]"
          aria-label="Toggle Admin Navigation"
        >
          <Menu className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Mobile Drawer Slide-over Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop lock */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Sidebar content */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 w-[85vw] max-w-[280px] bg-[#1C1410] border-r-3 border-[#FF7A3D] z-50 p-4 sm:p-6 flex flex-col justify-between md:hidden"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-3 border-b-2 border-white/20">
                  <div>
                    <span className="font-pixel font-bold text-lg text-[#FF7A3D] uppercase tracking-wide block">
                      ADMIN PORTAL
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono block"> Dhaka HQ Network </span>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex flex-col space-y-1.5 overflow-y-auto max-h-[60vh]">
                  {ADMIN_LINKS.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-2 text-xs font-bold transition-all border-2 ${
                          isActive
                            ? 'bg-[#FF7A3D] text-white border-white shadow-[2px_2px_0px_#000]'
                            : 'border-transparent text-gray-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 text-[#FFB84D]" />
                        <span>{link.name}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom section */}
              <div className="pt-6 border-t-2 border-white/20 space-y-4">
                <div className="flex items-center gap-3 p-2 bg-[#2B1E17] border-2 border-white/30">
                  <div className="w-8 h-8 border-2 border-white bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-bold text-xs shrink-0">
                    {user.firstName ? user.firstName[0].toUpperCase() : 'A'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs truncate text-white">
                      {user.firstName} {user.lastName}
                    </h4>
                    <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
                      {user.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => logout().then(() => router.push('/login'))}
                  className="w-full flex items-center justify-between px-3.5 py-2 border-2 border-red-500 bg-red-950/40 text-red-400 hover:text-red-300 font-bold text-xs uppercase tracking-wider"
                >
                  <span>Log Out Root</span>
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Left Sidebar */}
      <aside className={`hidden md:flex flex-col ${collapsed ? 'w-[72px]' : 'w-[260px]'} bg-[#16100C] border-r border-amber-500/30 fixed top-0 bottom-0 left-0 z-40 p-4 justify-between select-none shrink-0 overflow-y-auto transition-all duration-200`}>
        <div className="space-y-4">
          
          {/* Logo Brand Header & Collapse Toggle */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            {!collapsed ? (
              <div>
                <Link href="/" className="inline-block group mb-1">
                  <div className="bg-[#FFB84D] text-[#1C1410] px-2.5 py-0.5 border-2 border-white shadow-[2px_2px_0px_#FF7A3D] font-pixel text-base font-black tracking-wider">
                    👾 BDFAB
                  </div>
                </Link>
                <span className="font-pixel font-bold text-xs tracking-wide text-[#FF7A3D] block mt-1 uppercase">
                  ADMIN CENTRAL
                </span>
                <span className="text-[9px] font-mono font-bold text-orange-400/80 uppercase tracking-widest block">
                  Operations & Logistics
                </span>
              </div>
            ) : (
              <div className="mx-auto">
                <Link href="/" className="inline-block" title="BDFAB Storefront">
                  <div className="w-8 h-8 bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-pixel text-sm font-black border border-white">
                    👾
                  </div>
                </Link>
              </div>
            )}
            <button
              onClick={toggleCollapse}
              className={`p-1.5 rounded-md hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer ${collapsed ? 'w-full mt-2 flex justify-center' : ''}`}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label="Toggle sidebar collapse"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Sidebar Menu Navs */}
          <nav className="flex flex-col space-y-1">
            {ADMIN_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  title={collapsed ? link.name : undefined}
                  className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-md transition-all ${
                    isActive
                      ? 'bg-amber-500/10 text-amber-500 font-bold border-l-4 border-amber-500 shadow-xs'
                      : 'border-l-4 border-transparent text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-500' : 'text-[#FFB84D]'}`} />
                  {!collapsed && <span className="truncate">{link.name}</span>}
                </Link>
              );
            })}

            {!collapsed && (
              <div className="pt-2">
                <Link
                  href="/"
                  className="flex items-center justify-between p-2.5 bg-white/5 border border-white/20 text-gray-300 font-bold text-xs uppercase tracking-wider hover:bg-white/10 hover:text-white transition-all rounded-md"
                >
                  <span>🛒 View Storefront</span>
                  <span className="text-[10px]">↗</span>
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* User Badge At Bottom */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          {!collapsed ? (
            <div className="flex items-center gap-3 p-2 bg-[#2B1E17] border border-white/20 rounded-md">
              <div className="w-8 h-8 border border-white bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-bold text-xs shrink-0 rounded-xs">
                {user.firstName ? user.firstName[0].toUpperCase() : 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-xs truncate text-white">
                  {user.firstName} {user.lastName}
                </h4>
                <span className="inline-block text-[9px] font-mono font-bold uppercase tracking-wider text-[#00E5FF]">
                  {user.role}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title={`${user.firstName} (${user.role})`}>
              <div className="w-8 h-8 border border-white bg-[#FFB84D] text-[#1C1410] flex items-center justify-center font-bold text-xs rounded-xs">
                {user.firstName ? user.firstName[0].toUpperCase() : 'A'}
              </div>
            </div>
          )}

          <button
            onClick={() => logout().then(() => router.push('/login'))}
            className={`w-full flex items-center ${collapsed ? 'justify-center p-2' : 'justify-between px-3 py-2'} border border-red-500/40 bg-red-950/40 text-red-400 hover:text-red-300 font-bold text-xs uppercase tracking-wider transition-colors rounded-md cursor-pointer`}
            title="Log Out Root"
          >
            {!collapsed && <span>Log Out</span>}
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Administrative Control Pane */}
      <main className={`flex-1 ${collapsed ? 'md:pl-[72px]' : 'md:pl-[260px]'} p-4 sm:p-6 max-w-full overflow-hidden transition-all duration-200`}>
        <div id="admin-workspace-wrapper" className="max-w-7xl mx-auto py-2">
          {children}
        </div>
      </main>

    </div>
  );
}
