'use client';

import Link from 'next/link';
import { Facebook, Instagram, Twitter, Linkedin, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#1C1410] text-gray-300 pt-16 pb-8 border-t border-[#5C3B28]/20" id="bdfab-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Column 1 - About */}
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <span className="font-poppins font-extrabold text-3xl tracking-wider text-white">
              BDFAB
            </span>
            <div className="text-[10px] text-[#FF7A3D] font-bold tracking-widest uppercase">
              From Idea to Reality
            </div>
          </Link>
          <p className="text-sm font-sans text-gray-400 leading-relaxed">
            Bangladesh Fabrication (BDFAB) is the leading digital manufacturing workspace, delivering rapid prototyping, custom 3D printing services, and industrial-grade B2B solutions across Bangladesh.
          </p>
          <div className="flex space-x-4 pt-2">
            <Link href="#" className="p-2 rounded-full bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white transition-all duration-200">
              <Facebook className="w-5 h-5" />
            </Link>
            <Link href="#" className="p-2 rounded-full bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white transition-all duration-200">
              <Instagram className="w-5 h-5" />
            </Link>
            <Link href="#" className="p-2 rounded-full bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white transition-all duration-200">
              <Twitter className="w-5 h-5" />
            </Link>
            <Link href="#" className="p-2 rounded-full bg-[#1C1410] hover:bg-[#FF7A3D] text-gray-400 hover:text-white transition-all duration-200">
              <Linkedin className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* Column 2 - Quick Links */}
        <div className="space-y-4">
          <h3 className="text-white font-poppins font-semibold text-lg tracking-wide border-l-4 border-[#FF7A3D] pl-3">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-[#FF7A3D] transition-colors leading-relaxed">Home</Link>
            </li>
            <li>
              <Link href="/products" className="hover:text-[#FF7A3D] transition-colors leading-relaxed">Products</Link>
            </li>
            <li>
              <Link href="/custom-print" className="hover:text-[#FF7A3D] transition-colors leading-relaxed">Custom Print</Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-[#FF7A3D] transition-colors leading-relaxed">Services</Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#FF7A3D] transition-colors leading-relaxed">About Us</Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#FF7A3D] transition-colors leading-relaxed">Contact</Link>
            </li>
          </ul>
        </div>

        {/* Column 3 - Services */}
        <div className="space-y-4">
          <h3 className="text-white font-poppins font-semibold text-lg tracking-wide border-l-4 border-[#FF7A3D] pl-3">
            Our Services
          </h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>
              <Link href="/products" className="hover:text-white transition-colors leading-relaxed">3D Printed Products Store</Link>
            </li>
            <li>
              <Link href="/custom-print" className="hover:text-white transition-colors leading-relaxed">Custom 3D Printing Service</Link>
            </li>
            <li>
              <Link href="/services#prototype" className="hover:text-white transition-colors leading-relaxed">Idea-to-Prototype Studio</Link>
            </li>
            <li>
              <Link href="/services#b2b" className="hover:text-white transition-colors leading-relaxed">B2B Industrial Solutions</Link>
            </li>
          </ul>
        </div>

        {/* Column 4 - Contact Info */}
        <div className="space-y-4">
          <h3 className="text-white font-poppins font-semibold text-lg tracking-wide border-l-4 border-[#FF7A3D] pl-3">
            Contact BDFAB
          </h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-[#FF7A3D] shrink-0 mt-0.5" />
              <span>Plot 42, Road 11, Banani, Dhaka 1213, Bangladesh</span>
            </li>
            <li className="flex items-center space-x-3">
              <Phone className="w-5 h-5 text-[#FF7A3D] shrink-0" />
              <span>+880 1712-345678</span>
            </li>
            <li className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-[#FF7A3D] shrink-0" />
              <span>support@bdfab.com</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-[#5C3B28]/20 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500 gap-4">
        <p className="text-center sm:text-left">
          &copy; {currentYear} Bangladesh Fabrication (BDFAB). All rights reserved.
        </p>
        <div className="flex space-x-6">
          <Link href="/terms" className="hover:text-gray-300 transition-colors">Terms of Service</Link>
          <Link href="/privacy" className="hover:text-gray-300 transition-colors">Privacy Policy</Link>
          <Link href="/refund-policy" className="hover:text-gray-300 transition-colors">Refund Policy</Link>
        </div>
      </div>
    </footer>
  );
}
