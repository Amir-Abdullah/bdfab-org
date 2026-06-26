'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { ChevronRight, Home } from 'lucide-react';

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Parse path segments for breadcrumbs
  const pathSegments = pathname.split('/').filter((seg) => seg !== '');

  const breadcrumbs = pathSegments.map((segment, index) => {
    // Reconstruct the full path
    const href = '/' + pathSegments.slice(0, index + 1).join('/');
    
    // Convert segment slug/text to human readable format
    let name = decodeURIComponent(segment);
    name = name
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    return {
      name,
      href,
      isLast: index === pathSegments.length - 1,
    };
  });

  return (
    <div id="shop-root-container" className="flex flex-col min-h-screen bg-[#FCF8F5]">
      {/* Universal Corporate Navbar */}
      <Navbar />

      {/* Breadcrumbs Bar below Navbar */}
      {pathname !== '/' && (
        <div id="shop-breadcrumbs-bar" className="w-full bg-[#FFFDFB] border-b border-[#F2E5D5] py-3 px-4 sm:px-6 md:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 text-xs text-gray-400 font-sans">
            <Link 
              href="/" 
              className="flex items-center gap-1 hover:text-[#FF7A3D] text-[#8B5E3C] transition-colors font-medium"
              id="breadcrumb-home-link"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="sr-only">Home</span>
            </Link>
            
            {breadcrumbs.length > 0 && <ChevronRight className="w-3 h-3 text-gray-300" />}

            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.href}>
                {crumb.isLast ? (
                  <span className="text-gray-500 font-semibold truncate max-w-[200px] md:max-w-xs" id={`breadcrumb-active-${idx}`}>
                    {crumb.name}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="hover:text-[#FF7A3D] transition-colors"
                    id={`breadcrumb-link-${idx}`}
                  >
                    {crumb.name}
                  </Link>
                )}
                
                {idx < breadcrumbs.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-gray-300" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-grow">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
