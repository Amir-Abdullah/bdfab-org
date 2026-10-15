import Link from 'next/link';
import {
  ShoppingBag,
  Printer,
  Lightbulb,
  Factory,
  ArrowRight,
  Upload,
  FileText,
  Package,
  Cpu,
  Layers,
  Gamepad2,
  Trophy,
  Zap,
} from 'lucide-react';
import FadeIn from '@/components/fade-in';
import FeaturedProducts from '@/components/featured-products';
import StatsBar from '@/components/stats-bar';

export default function HomePage() {
  return (
    <div className="relative overflow-hidden font-sans bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200" id="bdfab-home-page">
      
      {/* ════════════════════════════════════════════════════════════
          SECTION 1 — 8-BIT RETRO ARCADE HERO
          ════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[var(--bg-primary)] overflow-hidden py-10 sm:py-16 border-b-4 border-[var(--border-main)]">
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 z-0 opacity-15 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="pixel-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="2" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#pixel-grid)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            
            {/* Left Content Column */}
            <FadeIn className="text-center lg:text-left space-y-6 max-w-2xl mx-auto lg:mx-0">
              
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-[#FFB84D] text-[#1C1410] border-2 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] text-xs font-pixel font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4 text-[#FF7A3D]" />
                <span>BANGLADESH DIGITAL FABRICATION PLATFORM</span>
              </div>
              
              <h1 className="font-pixel font-bold text-3xl sm:text-5xl lg:text-6xl text-[var(--text-primary)] leading-[1.15] tracking-tight uppercase">
                From Idea To <br className="hidden sm:block" />
                <span className="text-[#FF7A3D] bg-[#1C1410] px-3 py-1 border-3 border-[var(--border-main)] inline-block mt-1 shadow-[4px_4px_0px_#FFB84D]">
                  Physical Reality
                </span>
              </h1>
              
              <p className="text-sm sm:text-lg text-[var(--text-secondary)] font-sans leading-relaxed font-medium">
                Transform 3D models and CAD schematics into high-precision physical parts. From low-cost rapid prototyping to heavy industrial production, BDFAB delivers physical realities in retro precision.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start pt-2">
                <Link
                  href="/custom-print/upload"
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
            </FadeIn>

            {/* Right Visual 8-Bit Cabinet Column */}
            <FadeIn delay={0.15} className="flex justify-center relative">
              <div className="pixel-box-lg w-full max-w-[340px] sm:max-w-[420px] aspect-square bg-[#1C1410] p-4 sm:p-6 flex flex-col justify-between relative overflow-hidden text-white shadow-[6px_6px_0px_var(--shadow-color)]">
                
                {/* Top Arcade Status Marquee */}
                <div className="flex justify-between items-center bg-[#FF7A3D] text-[#1C1410] px-3 py-1.5 border-2 border-white font-pixel text-xs font-bold">
                  <span>🕹️ BDFAB 3D CORE</span>
                  <span className="animate-pulse text-white">SYSTEM READY</span>
                </div>

                {/* Center 8-Bit Printer Display */}
                <div className="flex-grow flex flex-col items-center justify-center relative p-4 sm:p-6 text-center space-y-4">
                  <div className="w-24 sm:w-28 h-24 sm:h-28 bg-[#2B1E17] border-4 border-[#FFB84D] shadow-[4px_4px_0px_#00E5FF] flex flex-col items-center justify-center p-3 relative group">
                    <Printer className="w-10 sm:w-12 h-10 sm:h-12 text-[#00E5FF] animate-bounce" />
                    <span className="font-pixel text-[11px] sm:text-xs text-[#FFB84D] mt-1 font-bold">3D PRINT</span>
                  </div>
                  <div className="bg-[#2B1E17] border-2 border-white px-3 py-1 text-xs font-semibold text-[#00FF66]">
                    HOTEND: 215°C [STABLE]
                  </div>
                </div>

                {/* Bottom Machine Meter */}
                <div className="bg-[#2B1E17] border-2 border-white p-2.5 sm:p-3 flex justify-between items-center text-[11px] sm:text-xs text-[#FFB84D] font-medium font-sans">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-[#00E5FF]" />
                    <span>STATUS: ONLINE</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#00FF66]" />
                    <span>LAYER: 0.16mm</span>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 2 — 4 SERVICE PILLARS
          ════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-20 bg-[var(--bg-surface)] border-b-4 border-[var(--border-main)]" id="service-pillars-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <FadeIn className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-2">
            <div className="pixel-badge pixel-badge-orange inline-block mb-1">
              SERVICES & SOLUTIONS
            </div>
            <h2 className="font-pixel font-bold text-2xl sm:text-4xl text-[var(--text-primary)] uppercase">
              Our Manufacturing Pillars
            </h2>
            <p className="text-xs sm:text-base text-[var(--text-muted)] font-sans font-medium">
              Select the manufacturing solution tailored to your project scale.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            {/* Pillar 1 - Product Commerce */}
            <FadeIn delay={0.05} className="flex">
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[var(--bg-surface-warm)]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-gold">COMMERCE</span>
                    <ShoppingBag className="w-5 h-5 text-[#FF7A3D]" />
                  </div>
                  <h3 className="font-pixel font-bold text-lg sm:text-xl text-[var(--text-primary)]">
                    Product Commerce
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans font-medium leading-relaxed">
                    Browse our ready-to-order catalog of 3D printed mechanical gadgets, desk organizers, and artisan parts.
                  </p>
                </div>
                <div className="pt-5">
                  <Link href="/products" className="pixel-btn-accent text-xs w-full py-2.5 flex items-center justify-center gap-1 font-bold">
                    <span>EXPLORE STORE</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </FadeIn>

            {/* Pillar 2 - Custom 3D Printing */}
            <FadeIn delay={0.1} className="flex">
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[var(--bg-surface-warm)]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-cyan">CUSTOM STL</span>
                    <Printer className="w-5 h-5 text-[#00E5FF]" />
                  </div>
                  <h3 className="font-pixel font-bold text-lg sm:text-xl text-[var(--text-primary)]">
                    Custom 3D Printing
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans font-medium leading-relaxed">
                    Upload STL/OBJ files, configure density and layer resolution, and receive instant automated quotation estimates.
                  </p>
                </div>
                <div className="pt-5">
                  <Link href="/custom-print" className="pixel-btn text-xs w-full py-2.5 flex items-center justify-center gap-1 font-bold">
                    <span>UPLOAD STL FILE</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </FadeIn>

            {/* Pillar 3 - Idea to Prototype */}
            <FadeIn delay={0.15} className="flex">
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[var(--bg-surface-warm)]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-mint">PROTOTYPE</span>
                    <Lightbulb className="w-5 h-5 text-[#2EE6A6]" />
                  </div>
                  <h3 className="font-pixel font-bold text-lg sm:text-xl text-[var(--text-primary)]">
                    Idea to Prototype
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans font-medium leading-relaxed">
                    Work directly with our CAD engineers to turn sketches into production-ready physical components.
                  </p>
                </div>
                <div className="pt-5">
                  <Link href="/services#prototype" className="pixel-btn-secondary text-xs w-full py-2.5 flex items-center justify-center gap-1 font-bold">
                    <span>CAD LAB</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </FadeIn>

            {/* Pillar 4 - B2B Industrial */}
            <FadeIn delay={0.2} className="flex">
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[var(--bg-surface-warm)]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-orange">INDUSTRIAL</span>
                    <Factory className="w-5 h-5 text-[#FF7A3D]" />
                  </div>
                  <h3 className="font-pixel font-bold text-lg sm:text-xl text-[var(--text-primary)]">
                    B2B Industrial
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans font-medium leading-relaxed">
                    Continuous batch 3D production lines, factory jigs, machine parts, and enterprise SLAs.
                  </p>
                </div>
                <div className="pt-5">
                  <Link href="/services#b2b" className="pixel-btn-outline text-xs w-full py-2.5 flex items-center justify-center gap-1 font-bold">
                    <span>B2B PORTAL</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 3 — FEATURED PRODUCTS CATALOG
          ════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-20 bg-[var(--bg-primary)] border-b-4 border-[var(--border-main)]" id="featured-products-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <FadeIn className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-2">
            <span className="pixel-badge pixel-badge-gold">FEATURED INVENTORY</span>
            <h2 className="font-pixel font-bold text-2xl sm:text-4xl text-[var(--text-primary)] uppercase">
              Featured 3D Items
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans font-medium">
              Hand-fabricated 3D models and filament materials ready for immediate dispatch.
            </p>
          </FadeIn>

          <FeaturedProducts />
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 4 — HOW CUSTOM PRINTING WORKS
          ════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-20 bg-[var(--bg-surface)] border-b-4 border-[var(--border-main)]" id="how-it-works-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <FadeIn className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-2">
            <span className="pixel-badge pixel-badge-cyan">SIMPLE STEPS</span>
            <h2 className="font-pixel font-bold text-2xl sm:text-4xl text-[var(--text-primary)] uppercase">
              How Custom Printing Works
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans font-medium">
              From raw 3D file submission to doorstep delivery in 3 simple stages.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            
            {/* Step 1 */}
            <FadeIn delay={0.05} className="pixel-box p-6 bg-[var(--bg-surface-warm)] text-center space-y-4">
              <div className="w-14 h-14 bg-[#FFB84D] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] mx-auto flex items-center justify-center">
                <Upload className="w-7 h-7 text-[#1C1410]" />
              </div>
              <div className="font-pixel text-xs text-[#FF7A3D] font-bold">STEP 01</div>
              <h3 className="font-pixel font-bold text-xl text-[var(--text-primary)]">Upload Your File</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans font-medium leading-relaxed">
                Drag and drop your STL, OBJ, or STEP models. Our automated analyzer checks mesh integrity and bounding dimensions.
              </p>
            </FadeIn>

            {/* Step 2 */}
            <FadeIn delay={0.1} className="pixel-box p-6 bg-[var(--bg-surface-warm)] text-center space-y-4">
              <div className="w-14 h-14 bg-[#00E5FF] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] mx-auto flex items-center justify-center">
                <FileText className="w-7 h-7 text-[#1C1410]" />
              </div>
              <div className="font-pixel text-xs text-[#00E5FF] font-bold">STEP 02</div>
              <h3 className="font-pixel font-bold text-xl text-[var(--text-primary)]">Get Instant Quote</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans font-medium leading-relaxed">
                Select plastic density and layer heights. Receive explicit cost breakdowns and print duration estimates.
              </p>
            </FadeIn>

            {/* Step 3 */}
            <FadeIn delay={0.15} className="pixel-box p-6 bg-[var(--bg-surface-warm)] text-center space-y-4">
              <div className="w-14 h-14 bg-[#2EE6A6] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] mx-auto flex items-center justify-center">
                <Package className="w-7 h-7 text-[#1C1410]" />
              </div>
              <div className="font-pixel text-xs text-[#2EE6A6] font-bold">STEP 03</div>
              <h3 className="font-pixel font-bold text-xl text-[var(--text-primary)]">Print & Deliver</h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans font-medium leading-relaxed">
                Confirm your order, track live print progress status in your dashboard, and receive secure delivery.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 5 — STATS BOARD
          ════════════════════════════════════════════════════════════ */}
      <StatsBar />

      {/* ════════════════════════════════════════════════════════════
          SECTION 6 — CTA BANNER
          ════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-20 bg-[var(--bg-primary)]" id="bdfab-cta-banner">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="pixel-box-dark p-6 sm:p-10 text-center space-y-5 bg-[#1C1410]">
            <span className="pixel-badge pixel-badge-gold font-pixel text-xs font-bold">
              START FABRICATION
            </span>
            <h2 className="font-pixel font-bold text-xl sm:text-3xl text-white uppercase tracking-wider">
              Ready To Bring Your Ideas To Reality?
            </h2>
            <p className="text-gray-300 text-xs sm:text-base max-w-xl mx-auto font-sans font-medium leading-relaxed">
              Upload your 3D CAD schematic or consult our fabrication team today. Experience rapid turnarounds with exact physical precision.
            </p>
            <div className="pt-2">
              <Link
                href="/custom-print/upload"
                className="pixel-btn text-sm sm:text-base px-6 sm:px-8 py-3 sm:py-3.5 inline-flex items-center gap-2"
                id="cta-bottom-action"
              >
                <Trophy className="w-5 h-5 text-[#FFB84D]" />
                <span>Start Custom Print Quest</span>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
