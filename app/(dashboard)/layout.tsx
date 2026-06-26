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
      <div className="min-h-screen bg-[#FFF7F0] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#FF7A3D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#FFF7F0] text-[#5C3B28] flex flex-col md:flex-row">
      
      {/* Mobile Top Scrollable Menu */}
      <div className="block md:hidden bg-white border-b border-[#F5E6D3] sticky top-0 z-40 max-w-full overflow-x-auto whitespace-nowrap scrollbar-none px-4 py-3">
        <div className="flex space-x-2">
          {SIDEBAR_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all shrink-0 rounded-lg ${
                  isActive
                    ? 'text-white'
                    : 'text-gray-500 hover:text-[#FF7A3D] bg-orange-50/40'
                }`}
                style={isActive ? { background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' } : undefined}
              >
                <Icon className="w-4 h-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}
          <button
            onClick={() => logout().then(() => router.push('/login'))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#FF4D6D] bg-red-50 hover:bg-red-100 transition-all shrink-0 rounded-lg"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden md:flex flex-col w-[260px] bg-white border-r border-[#F5E6D3] fixed top-0 bottom-0 left-0 z-40 p-6 justify-between select-none shrink-0">
        <div className="space-y-8">
          {/* Logo / Title Brand header */}
          <div>
            <span className="font-poppins font-black text-xl tracking-tight bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent block">
              MEMBER PORTAL
            </span>
            <span className="text-3xs font-mono font-bold text-gray-400 uppercase tracking-widest mt-1 block">
              BDFAB Interactive Laboratory
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col space-y-1.5">
            {SIDEBAR_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-3 text-xs font-bold transition-all rounded-lg ${
                    isActive
                      ? 'text-white shadow-sm'
                      : 'text-gray-500 hover:text-[#FF7A3D] hover:bg-orange-50/30'
                  }`}
                  style={isActive ? { background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)', borderRadius: '8px' } : undefined}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card at Bottom */}
        <div className="pt-6 border-t border-[#FFF7F0] space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B5E3C] to-[#FF7A3D] text-white flex items-center justify-center font-bold text-sm">
              {user.firstName ? user.firstName[0].toUpperCase() : user.email[0].toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-poppins font-bold text-xs truncate">
                {user.firstName} {user.lastName}
              </h4>
              <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest bg-orange-100 text-[#FF7A3D] px-2 py-0.5 rounded mt-0.5">
                {user.role}
              </span>
            </div>
          </div>

          <button
            onClick={() => logout().then(() => router.push('/login'))}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg border border-red-100 hover:bg-red-50 text-red-500 font-bold text-3xs uppercase tracking-wider transition-all"
          >
            <span>End Session</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 md:pl-[260px] p-6 max-w-full overflow-hidden">
        <div id="dashboard-wrapper" className="max-w-6xl mx-auto py-2">
          {children}
        </div>
      </main>

    </div>
  );
}
