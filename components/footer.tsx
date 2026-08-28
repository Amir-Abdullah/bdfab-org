'use client';

import Link from 'next/link';
import { Facebook, Instagram, Twitter, Linkedin, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#1C1410] text-gray-300 pt-12 pb-8 border-t-4 border-[#FF7A3D] font-sans relative overflow-hidden" id="bdfab-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Column 1 - Brand Marquee */}
        <div className="space-y-4">
          <Link href="/" className="inline-block group">
            <div className="bg-[#FFB84D] text-[#1C1410] px-3.5 py-1.5 border-3 border-white shadow-[3px_3px_0px_#FF7A3D] font-pixel text-xl font-black tracking-wider">
              🕹️ BDFAB
            </div>
            <div className="text-xs text-[#00E5FF] font-bold tracking-wider uppercase mt-2 font-pixel">
              Digital Fabrication Platform
            </div>
          </Link>
          <p className="text-xs text-gray-300 leading-relaxed font-sans font-medium">
            Bangladesh Fabrication (BDFAB) delivers high-precision 3D printing, custom STL quoting, prototype manufacturing, and B2B industrial engineering solutions.
          </p>
          <div className="flex space-x-3 pt-1">
            {[Facebook, Instagram, Twitter, Linkedin].map((Icon, idx) => (
              <Link
                key={idx}
                href="#"
                className="w-8 h-8 flex items-center justify-center bg-[#2B1E17] hover:bg-[#FF7A3D] text-[#FFB84D] hover:text-white border-2 border-white shadow-[2px_2px_0px_#000] transition-all"
              >
                <Icon className="w-4 h-4" />
              </Link>
            ))}
          </div>
        </div>

        {/* Column 2 - Quick Links */}
        <div className="space-y-3">
          <div className="pixel-badge pixel-badge-orange">
            NAVIGATION
          </div>
          <ul className="space-y-2 text-xs font-medium font-sans">
            {['Home', 'Products', 'Custom Print', 'Services', 'About', 'Contact'].map((item) => (
              <li key={item}>
                <Link
                  href={item === 'Home' ? '/' : `/${item.toLowerCase().replace(' ', '-')}`}
                  className="hover:text-[#FFB84D] transition-colors flex items-center gap-1.5"
                >
                  <span className="text-[#FF7A3D] text-xs">▶</span>
                  <span>{item}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3 - Service Pillars */}
        <div className="space-y-3">
          <div className="pixel-badge pixel-badge-cyan">
            SERVICES
          </div>
          <ul className="space-y-2 text-xs text-gray-300 font-medium font-sans">
            <li>
              <Link href="/products" className="hover:text-white transition-colors flex items-center gap-1.5">
                <span className="text-[#00E5FF]">📦</span> 3D E-Commerce Store
              </Link>
            </li>
            <li>
              <Link href="/custom-print" className="hover:text-white transition-colors flex items-center gap-1.5">
                <span className="text-[#00E5FF]">⚙️</span> Custom STL Instant Quoter
              </Link>
            </li>
            <li>
              <Link href="/services#prototype" className="hover:text-white transition-colors flex items-center gap-1.5">
                <span className="text-[#00E5FF]">🧪</span> Rapid Prototyping Lab
              </Link>
            </li>
            <li>
              <Link href="/services#b2b" className="hover:text-white transition-colors flex items-center gap-1.5">
                <span className="text-[#00E5FF]">🏬</span> B2B Industrial Manufacturing
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4 - Contact Terminal */}
        <div className="space-y-3">
          <div className="pixel-badge pixel-badge-mint">
            CONTACT
          </div>
          <ul className="space-y-2.5 text-xs text-gray-300 font-medium font-sans">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#FF7A3D] shrink-0 mt-0.5" />
              <span>Plot 42, Road 11, Banani, Dhaka 1213, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#FF7A3D] shrink-0" />
              <span>+880 1712-345678</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#FF7A3D] shrink-0" />
              <span>support@bdfab.com</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Arcade Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t-2 border-[#5C3B28] flex flex-col sm:flex-row justify-between items-center text-xs text-gray-400 gap-4 font-sans font-medium">
        <p className="text-center sm:text-left">
          &copy; {currentYear} Bangladesh Fabrication (BDFAB). All rights reserved.
        </p>
        <div className="flex space-x-4">
          <Link href="/terms" className="hover:text-[#FFB84D]">Terms of Service</Link>
          <Link href="/privacy" className="hover:text-[#FFB84D]">Privacy Policy</Link>
          <Link href="/refund-policy" className="hover:text-[#FFB84D]">Refund Policy</Link>
        </div>
      </div>
    </footer>
  );
}
