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

export default function HomePage() {
  return (
    <div className="relative overflow-hidden font-sans bg-[#FFF8F0]" id="bdfab-home-page">
      
      {/* ════════════════════════════════════════════════════════════
          SECTION 1 — 8-BIT RETRO ARCADE HERO
          ════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#FFF8F0] overflow-hidden py-12 border-b-4 border-[#1C1410]">
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 z-0 opacity-15 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="pixel-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1C1410" strokeWidth="2" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#pixel-grid)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Content Column */}
            <FadeIn className="text-center lg:text-left space-y-6 max-w-2xl mx-auto lg:mx-0">
              
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-[#FFB84D] text-[#1C1410] border-2 border-[#1C1410] shadow-[3px_3px_0px_#1C1410] text-xs font-pixel font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4 text-[#FF7A3D]" />
                <span>BANGLADESH DIGITAL FABRICATION PLATFORM</span>
              </div>
              
              <h1 className="font-pixel font-bold text-4xl sm:text-5xl lg:text-6xl text-[#1C1410] leading-[1.15] tracking-tight uppercase">
                From Idea To <br className="hidden sm:block" />
                <span className="text-[#FF7A3D] bg-[#1C1410] px-3 py-1 border-3 border-[#1C1410] inline-block mt-1 shadow-[4px_4px_0px_#FFB84D]">
                  Physical Reality
                </span>
              </h1>
              
              <p className="text-base sm:text-lg text-[#2B1E17] font-sans leading-relaxed font-medium">
                Transform 3D models and CAD schematics into high-precision physical parts. From low-cost rapid prototyping to heavy industrial production, BDFAB delivers physical realities in retro precision.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
                <Link
                  href="/custom-print/upload"
                  className="pixel-btn text-base px-7 py-3.5 flex items-center justify-center gap-2"
                  id="hero-cta-primary"
                >
                  <Gamepad2 className="w-5 h-5 text-[#FFB84D]" />
                  <span>Start Custom Print</span>
                </Link>
                <Link
                  href="/products"
                  className="pixel-btn-outline text-base px-7 py-3.5 flex items-center justify-center gap-2"
                  id="hero-cta-secondary"
                >
                  <ShoppingBag className="w-5 h-5 text-[#8B5E3C]" />
                  <span>Browse Products</span>
                </Link>
              </div>
            </FadeIn>

            {/* Right Visual 8-Bit Cabinet Column */}
            <FadeIn delay={0.15} className="flex justify-center relative">
              <div className="pixel-box-lg w-full max-w-[420px] aspect-square bg-[#1C1410] p-6 flex flex-col justify-between relative overflow-hidden text-white">
                
                {/* Top Arcade Status Marquee */}
                <div className="flex justify-between items-center bg-[#FF7A3D] text-[#1C1410] px-3.5 py-1.5 border-2 border-white font-pixel text-xs font-bold">
                  <span>🕹️ BDFAB 3D CORE</span>
                  <span className="animate-pulse text-white">SYSTEM READY</span>
                </div>

                {/* Center 8-Bit Printer Display */}
                <div className="flex-grow flex flex-col items-center justify-center relative p-6 text-center space-y-4">
                  <div className="w-28 h-28 bg-[#2B1E17] border-4 border-[#FFB84D] shadow-[4px_4px_0px_#00E5FF] flex flex-col items-center justify-center p-3 relative group">
                    <Printer className="w-12 h-12 text-[#00E5FF] animate-bounce" />
                    <span className="font-pixel text-xs text-[#FFB84D] mt-1 font-bold">3D PRINT</span>
                  </div>
                  <div className="bg-[#2B1E17] border-2 border-white px-3.5 py-1.5 text-xs font-semibold text-[#00FF66]">
                    HOTEND: 215°C [STABLE]
                  </div>
                </div>

                {/* Bottom Machine Meter */}
                <div className="bg-[#2B1E17] border-2 border-white p-3 flex justify-between items-center text-xs text-[#FFB84D] font-medium font-sans">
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
      <section className="py-20 bg-white border-b-4 border-[#1C1410]" id="service-pillars-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <FadeIn className="text-center max-w-3xl mx-auto mb-16 space-y-2">
            <div className="pixel-badge pixel-badge-orange inline-block mb-1">
              SERVICES & SOLUTIONS
            </div>
            <h2 className="font-pixel font-bold text-3xl sm:text-4xl text-[#1C1410] uppercase">
              Our Manufacturing Pillars
            </h2>
            <p className="text-sm sm:text-base text-[#5C3B28] font-sans font-medium">
              Select the manufacturing solution tailored to your project scale.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Pillar 1 - Product Commerce */}
            <FadeIn delay={0.05} className="flex">
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[#FFF7F0]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-gold">COMMERCE</span>
                    <ShoppingBag className="w-5 h-5 text-[#FF7A3D]" />
                  </div>
                  <h3 className="font-pixel font-bold text-xl text-[#1C1410]">
                    Product Commerce
                  </h3>
                  <p className="text-sm text-gray-700 font-sans font-medium leading-relaxed">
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
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[#FFF7F0]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-cyan">CUSTOM STL</span>
                    <Printer className="w-5 h-5 text-[#00E5FF]" />
                  </div>
                  <h3 className="font-pixel font-bold text-xl text-[#1C1410]">
                    Custom 3D Printing
                  </h3>
                  <p className="text-sm text-gray-700 font-sans font-medium leading-relaxed">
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
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[#FFF7F0]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-mint">PROTOTYPE</span>
                    <Lightbulb className="w-5 h-5 text-[#2EE6A6]" />
                  </div>
                  <h3 className="font-pixel font-bold text-xl text-[#1C1410]">
                    Idea to Prototype
                  </h3>
                  <p className="text-sm text-gray-700 font-sans font-medium leading-relaxed">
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
              <div className="pixel-box pixel-box-hover w-full p-5 flex flex-col justify-between bg-[#FFF7F0]">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="pixel-badge pixel-badge-orange">INDUSTRIAL</span>
                    <Factory className="w-5 h-5 text-[#FF7A3D]" />
                  </div>
                  <h3 className="font-pixel font-bold text-xl text-[#1C1410]">
                    B2B Industrial
                  </h3>
                  <p className="text-sm text-gray-700 font-sans font-medium leading-relaxed">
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
      <section className="py-20 bg-[#FFF8F0] border-b-4 border-[#1C1410]" id="featured-products-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <FadeIn className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <span className="pixel-badge pixel-badge-gold">FEATURED INVENTORY</span>
            <h2 className="font-pixel font-bold text-3xl sm:text-4xl text-[#1C1410] uppercase">
              Featured 3D Items
            </h2>
            <p className="text-sm text-gray-700 font-sans font-medium">
              Hand-fabricated 3D models and filament materials ready for immediate dispatch.
            </p>
          </FadeIn>

          <FeaturedProducts />
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 4 — HOW CUSTOM PRINTING WORKS
          ════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-white border-b-4 border-[#1C1410]" id="how-it-works-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <FadeIn className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="pixel-badge pixel-badge-cyan">SIMPLE STEPS</span>
            <h2 className="font-pixel font-bold text-3xl sm:text-4xl text-[#1C1410] uppercase">
              How Custom Printing Works
            </h2>
            <p className="text-sm text-gray-700 font-sans font-medium">
              From raw 3D file submission to doorstep delivery in 3 simple stages.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Step 1 */}
            <FadeIn delay={0.05} className="pixel-box p-6 bg-[#FFF7F0] text-center space-y-4">
              <div className="w-14 h-14 bg-[#FFB84D] border-3 border-[#1C1410] shadow-[3px_3px_0px_#1C1410] mx-auto flex items-center justify-center">
                <Upload className="w-7 h-7 text-[#1C1410]" />
              </div>
              <div className="font-pixel text-xs text-[#FF7A3D] font-bold">STEP 01</div>
              <h3 className="font-pixel font-bold text-xl text-[#1C1410]">Upload Your File</h3>
              <p className="text-sm text-gray-700 font-sans font-medium leading-relaxed">
                Drag and drop your STL, OBJ, or STEP models. Our automated analyzer checks mesh integrity and bounding dimensions.
              </p>
            </FadeIn>

            {/* Step 2 */}
            <FadeIn delay={0.1} className="pixel-box p-6 bg-[#FFF7F0] text-center space-y-4">
              <div className="w-14 h-14 bg-[#00E5FF] border-3 border-[#1C1410] shadow-[3px_3px_0px_#1C1410] mx-auto flex items-center justify-center">
                <FileText className="w-7 h-7 text-[#1C1410]" />
              </div>
              <div className="font-pixel text-xs text-[#00E5FF] font-bold">STEP 02</div>
              <h3 className="font-pixel font-bold text-xl text-[#1C1410]">Get Instant Quote</h3>
              <p className="text-sm text-gray-700 font-sans font-medium leading-relaxed">
                Select plastic density and layer heights. Receive explicit cost breakdowns and print duration estimates.
              </p>
            </FadeIn>

            {/* Step 3 */}
            <FadeIn delay={0.15} className="pixel-box p-6 bg-[#FFF7F0] text-center space-y-4">
              <div className="w-14 h-14 bg-[#2EE6A6] border-3 border-[#1C1410] shadow-[3px_3px_0px_#1C1410] mx-auto flex items-center justify-center">
                <Package className="w-7 h-7 text-[#1C1410]" />
              </div>
              <div className="font-pixel text-xs text-[#2EE6A6] font-bold">STEP 03</div>
              <h3 className="font-pixel font-bold text-xl text-[#1C1410]">Print & Deliver</h3>
              <p className="text-sm text-gray-700 font-sans font-medium leading-relaxed">
                Confirm your order, track live print progress status in your dashboard, and receive secure delivery.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 5 — STATS BOARD
          ════════════════════════════════════════════════════════════ */}
      <section className="bg-[#8B5E3C] border-b-4 border-[#1C1410] text-white py-12" id="bdfab-stats-bar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            
            <div className="pixel-box p-4 bg-[#5C3B28] text-white">
              <div className="font-pixel font-bold text-3xl text-[#FFB84D]">500+</div>
              <div className="text-xs font-bold uppercase tracking-wider text-gray-200 mt-1 font-sans">Catalog Items</div>
            </div>

            <div className="pixel-box p-4 bg-[#5C3B28] text-white">
              <div className="font-pixel font-bold text-3xl text-[#00E5FF]">1000+</div>
              <div className="text-xs font-bold uppercase tracking-wider text-gray-200 mt-1 font-sans">Prints Delivered</div>
            </div>

            <div className="pixel-box p-4 bg-[#5C3B28] text-white">
              <div className="font-pixel font-bold text-3xl text-[#FF7A3D]">50+</div>
              <div className="text-xs font-bold uppercase tracking-wider text-gray-200 mt-1 font-sans">B2B Clients</div>
            </div>

            <div className="pixel-box p-4 bg-[#5C3B28] text-white">
              <div className="font-pixel font-bold text-3xl text-[#2EE6A6]">99%</div>
              <div className="text-xs font-bold uppercase tracking-wider text-gray-200 mt-1 font-sans">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SECTION 6 — CTA BANNER
          ════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-[#FFF8F0]" id="bdfab-cta-banner">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="pixel-box-dark p-10 text-center space-y-5 bg-[#1C1410]">
            <span className="pixel-badge pixel-badge-gold font-pixel text-xs font-bold">
              START FABRICATION
            </span>
            <h2 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wider">
              Ready To Bring Your Ideas To Reality?
            </h2>
            <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto font-sans font-medium leading-relaxed">
              Upload your 3D CAD schematic or consult our fabrication team today. Experience rapid turnarounds with exact physical precision.
            </p>
            <div className="pt-2">
              <Link
                href="/custom-print/upload"
                className="pixel-btn text-base px-8 py-3.5 inline-flex items-center gap-2"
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
