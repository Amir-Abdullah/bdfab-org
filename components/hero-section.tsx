'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Gamepad2,
  ShoppingBag,
  Zap,
  Cpu,
  Layers,
  ArrowRight,
  ShieldCheck,
  Flame,
  Activity,
  Sliders,
} from 'lucide-react';
import FadeIn from '@/components/fade-in';

// Dynamically load CoreXY Printer Canvas with SSR disabled
const CoreXYPrinterCanvas = dynamic(
  () => import('@/components/animations/corexy-printer-canvas').then((mod) => mod.CoreXYPrinterCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[420px] bg-[#140E0A] flex flex-col items-center justify-center gap-3 border-2 border-[var(--border-main)] rounded-xl">
        <div className="w-10 h-10 border-3 border-[#FF7A3D] border-t-transparent animate-spin rounded-full" />
        <span className="text-xs font-pixel uppercase text-[#FF7A3D] tracking-wider">
          Initializing CoreXY Gantry Kinematics...
        </span>
      </div>
    ),
  },
);

export interface HeroSectionProps {
  className?: string;
}

export function HeroSection({ className = '' }: HeroSectionProps) {
  return (
    <section
      className={`relative min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[var(--bg-primary)] overflow-hidden py-10 sm:py-16 border-b-4 border-[var(--border-main)] ${className}`}
      id="bdfab-hero-section"
    >
      {/* Decorative Pixel Grid Background */}
      <div className="absolute inset-0 z-0 opacity-15 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="pixel-grid-hero" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#pixel-grid-hero)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Mission & Conversion CTAs */}
          <FadeIn className="lg:col-span-6 text-center lg:text-left space-y-6 max-w-2xl mx-auto lg:mx-0">
            {/* Top Brand Pill */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-[#FFB84D] text-[#1C1410] border-2 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] text-xs font-pixel font-bold uppercase tracking-wider">
              <Zap className="w-4 h-4 text-[#FF7A3D]" />
              <span>BDFAB • DIGITAL FABRICATION PLATFORM</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-pixel font-bold text-3xl sm:text-5xl lg:text-6xl text-[var(--text-primary)] leading-[1.15] tracking-tight uppercase">
              From Idea To <br className="hidden sm:block" />
              <span className="text-[#FF7A3D] bg-[#1C1410] px-3 py-1 border-3 border-[var(--border-main)] inline-block mt-1 shadow-[4px_4px_0px_#FFB84D]">
                Physical Reality
              </span>
            </h1>

            {/* Domain Description */}
            <p className="text-sm sm:text-base lg:text-lg text-[var(--text-secondary)] font-sans leading-relaxed font-medium">
              Transform 3D models and CAD schematics into high-precision physical parts. Real-time CoreXY kinematics, dynamic automated slicing quotations, and professional token deposit manufacturing in retro precision.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start pt-2">
              <Link
                href="/custom-print"
                className="pixel-btn text-sm sm:text-base px-6 sm:px-7 py-3 sm:py-3.5 flex items-center justify-center gap-2"
                id="hero-cta-primary"
              >
                <Gamepad2 className="w-5 h-5 text-[#FFB84D]" />
                <span>Start Custom Print</span>
              </Link>
              <Link
                href="/products"
                className="pixel-btn-outline text-sm sm:text-base px-6 sm:px-7 py-3 sm:py-3.5 flex items-center justify-center gap-2"
                id="hero-cta-secondary"
              >
                <ShoppingBag className="w-5 h-5 text-[#FF7A3D]" />
                <span>Browse Products</span>
              </Link>
            </div>

            {/* Fleet Capability Badges */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t-2 border-[var(--border-main)]/30 text-left">
              <div className="p-2 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded">
                <span className="text-[10px] font-pixel uppercase text-[#FF7A3D] block font-bold">GANTRY</span>
                <span className="text-xs font-mono text-[var(--text-primary)] block font-bold">CoreXY 256³</span>
                <span className="text-[9px] text-[var(--text-muted)] font-mono">150 mm/s Feed</span>
              </div>
              <div className="p-2 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded">
                <span className="text-[10px] font-pixel uppercase text-[#00E5FF] block font-bold">RESOLUTION</span>
                <span className="text-xs font-mono text-[var(--text-primary)] block font-bold">0.05 - 0.28 mm</span>
                <span className="text-[9px] text-[var(--text-muted)] font-mono">Layer Accuracy</span>
              </div>
              <div className="p-2 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded">
                <span className="text-[10px] font-pixel uppercase text-[#2EE6A6] block font-bold">DISPATCH</span>
                <span className="text-xs font-mono text-[var(--text-primary)] block font-bold">25% Deposit</span>
                <span className="text-[9px] text-[var(--text-muted)] font-mono">Instant Slicing</span>
              </div>
            </div>
          </FadeIn>

          {/* Right Column: Interactive Three.js CoreXY 3D Printer Gantry */}
          <FadeIn delay={0.15} className="lg:col-span-6 flex flex-col justify-center">
            <div className="w-full relative">
              {/* Outer Retro Chassis Frame */}
              <div className="pixel-box-lg w-full bg-[#1C1410] p-3 sm:p-4 text-white shadow-[8px_8px_0px_var(--shadow-color)] flex flex-col">
                {/* Top Cabinet Marquee Header */}
                <div className="flex justify-between items-center bg-[#FF7A3D] text-[#1C1410] px-3 py-1.5 border-2 border-white font-pixel text-xs font-bold mb-3">
                  <div className="flex items-center gap-1.5">
                    <span>🕹️ BDFAB 3D CORE</span>
                    <span className="hidden sm:inline opacity-80">• HARDWARE ACCELERATED</span>
                  </div>
                  <span className="animate-pulse text-white flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" />
                    <span>SYSTEM ONLINE</span>
                  </span>
                </div>

                {/* Interactive 3D Three.js CoreXY Canvas */}
                <div className="w-full h-[360px] sm:h-[440px] relative rounded-lg overflow-hidden">
                  <CoreXYPrinterCanvas
                    autoPlay={true}
                    interactiveParallax={true}
                    showHUD={true}
                    className="w-full h-full border-0"
                  />
                </div>

                {/* Bottom Machine Status Ticker */}
                <div className="mt-3 bg-[#2B1E17] border-2 border-white/40 p-2 flex flex-wrap justify-between items-center text-[10px] sm:text-xs text-[#FFB84D] font-mono">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-[#00E5FF]" />
                    <span>MOTION: ACTIVE</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#2EE6A6]" />
                    <span>Z-HEIGHT: 12.8 mm</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FFB84D]" />
                    <span>AUTO BED LEVEL: PASS</span>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
export default HeroSection;
