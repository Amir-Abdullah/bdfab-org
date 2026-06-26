'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { 
  LayoutDashboard, 
  Box, 
  FolderTree, 
  Tag, 
  Package, 
  FileText, 
  Printer, 
  Users, 
  CreditCard,
  LogOut,
  Menu,
  X,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ADMIN_LINKS = [
  { name: 'Overview', href: '/admin', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Box },
  { name: 'Categories', href: '/admin/categories', icon: FolderTree },
  { name: 'Brands', href: '/admin/brands', icon: Tag },
  { name: 'Orders', href: '/admin/orders', icon: Package },
  { name: 'Quotations', href: '/admin/quotations', icon: FileText },
  { name: 'Print Tracking', href: '/admin/print-tracking', icon: Printer },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Contact Inquiries', href: '/admin/contact', icon: Mail },
  { name: 'Transactions', href: '/admin/transactions', icon: CreditCard },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        router.push('/login');
      }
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

  const activeGradStyle = {
    background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)',
    color: '#FFF7F0'
  };

  return (
    <div className="min-h-screen bg-[#1C1410] text-[#FFF7F0] flex flex-col md:flex-row font-sans">
      
      {/* Mobile AppBar / Top Header */}
      <div className="md:hidden bg-[#2A1F1A] border-b border-[rgba(255,122,61,0.15)] flex justify-between items-center px-4 py-3.5 sticky top-0 z-45">
        <div className="flex items-center gap-2">
          <span className="font-poppins font-black text-sm tracking-widest text-[#FF7A3D]">
            BDFAB LABS
          </span>
          <span className="text-[8px] uppercase tracking-wider font-mono bg-orange-500/10 text-[#FF7A3D] px-2 py-0.5 rounded border border-[#FF7A3D]/25 font-bold">
            Root
          </span>
        </div>

        <button
          onClick={() => setMobileOpen(true)}
          className="p-1.5 hover:bg-orange-500/10 text-[#FFF7F0] rounded-lg transition-all"
        >
          <Menu className="w-5.5 h-5.5 text-[#FF7A3D]" />
        </button>
      </div>

      {/* Mobile Drawer Slide-over Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop lock */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-45 md:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Sidebar content */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 w-[270px] bg-[#2A1F1A] border-r border-[rgba(255,122,61,0.15)] z-50 p-6 flex flex-col justify-between md:hidden"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-3 border-b border-[rgba(255,122,61,0.1)]">
                  <div>
                    <span className="font-poppins font-black text-base text-[#FF7A3D] tracking-wide block">
                      ADMIN PORTAL
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono block"> Dhaka HQ Network </span>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1 hover:bg-orange-500/10 text-gray-400 hover:text-white rounded-lg transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex flex-col space-y-1">
                  {ADMIN_LINKS.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 text-xs font-bold transition-all rounded-lg ${
                          isActive ? 'text-white' : 'text-gray-300 hover:text-[#FF7A3D] hover:bg-white/5'
                        }`}
                        style={isActive ? activeGradStyle : undefined}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{link.name}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom section */}
              <div className="pt-6 border-t border-[rgba(255,122,61,0.1)] space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#8B5E3C] to-[#FF7A3D] flex items-center justify-center font-bold text-xs text-white">
                    {user.firstName ? user.firstName[0].toUpperCase() : 'A'}
                  </div>
                  <div>
                    <h4 className="font-poppins font-bold text-xs truncate max-w-[140px]">
                      {user.firstName} {user.lastName}
                    </h4>
                    <span className="inline-block text-[8px] font-black tracking-widest text-[#FF7A3D] uppercase bg-orange-500/20 border border-[#FF7A3D]/40 px-1.5 py-0.5 rounded mt-0.5">
                      {user.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout().then(() => router.push('/login'));
                  }}
                  className="w-full flex items-center justify-between px-4 py-2 bg-red-950/20 hover:bg-red-950/50 text-red-400 text-3xs font-extrabold uppercase tracking-widest rounded-lg border border-red-900/30 transition-all"
                >
                  <span>Logout Space</span>
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden md:flex flex-col w-[260px] bg-[#2A1F1A] border-r border-[rgba(255,122,61,0.15)] fixed top-0 bottom-0 left-0 z-40 p-6 justify-between select-none shrink-0">
        <div className="space-y-8">
          
          {/* Logo Brand Header */}
          <div>
            <span className="font-poppins font-black text-lg tracking-wider bg-gradient-to-r from-[#FFF7F0] via-[#FF7A3D] to-[#8B5E3C] bg-clip-text text-transparent block">
              BDFAB CENTRAL
            </span>
            <span className="text-[9px] font-mono font-bold text-orange-500/65 uppercase tracking-widest mt-1 block">
              Administrative Router CLI
            </span>
          </div>

          {/* Sidebar Menu Navs */}
          <nav className="flex flex-col space-y-1.5">
            {ADMIN_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-3 text-xs font-bold transition-all rounded-lg ${
                    isActive ? 'text-white' : 'text-[#FFF7F0]/70 hover:text-white hover:bg-white/5'
                  }`}
                  style={isActive ? activeGradStyle : undefined}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0 text-[#FF7A3D]" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

        </div>

        {/* User Badge At Bottom */}
        <div className="pt-6 border-t border-[rgba(255,122,61,0.1)] space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B5E3C] to-[#FF7A3D] text-white flex items-center justify-center font-bold text-sm shrink-0">
              {user.firstName ? user.firstName[0].toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-poppins font-bold text-xs truncate">
                {user.firstName} {user.lastName}
              </h4>
              <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest bg-orange-500/20 text-[#FF7A3D] px-2 py-0.5 rounded mt-0.5 border border-[#FF7A3D]/40">
                {user.role}
              </span>
            </div>
          </div>

          <button
            onClick={() => logout().then(() => router.push('/login'))}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg border border-red-950/40 hover:bg-red-950/20 text-red-400 font-extrabold text-3xs uppercase tracking-wider transition-all"
          >
            <span>Terminate Shell</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 md:pl-[260px] p-6 max-w-full overflow-hidden">
        <div id="admin-view-wrapper" className="max-w-6xl mx-auto py-2">
          {children}
        </div>
      </main>

    </div>
  );
}
