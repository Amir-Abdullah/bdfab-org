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
  Sparkles,
} from 'lucide-react';
import FadeIn from '@/components/fade-in';
import FeaturedProducts from '@/components/featured-products';

export default function HomePage() {
  return (
    <div className="relative overflow-hidden" id="bdfab-home-page">
      {/* SECTION 1 — HERO */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#FFF7F0] overflow-hidden py-12">
        {/* Subtle decorative background grids */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#8B5E3C" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#FF7A3D]/20 blur-3xl pointer-events-none z-0" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-[#8B5E3C]/10 blur-3xl pointer-events-none z-0" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* Left Content Column */}
            <FadeIn className="text-center lg:text-left space-y-6 max-w-2xl mx-auto lg:mx-0">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#F5E6D3] border border-[#8B5E3C]/10 text-sm font-semibold text-[#8B5E3C] tracking-wide">
                <Sparkles className="w-4 h-4 text-[#FF7A3D]" />
                <span>Bangladesh&apos;s Premier Digital Fabrication Hub</span>
              </div>
              
              <h1 className="font-poppins font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#5C3B28] leading-[1.1] tracking-tight">
                From Idea to <br className="hidden sm:block" />
                <span className="bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent">
                  Reality
                </span>
              </h1>
              
              <p className="text-base sm:text-lg text-[#5C3B28]/80 font-sans leading-relaxed">
                Transform 3D models and conceptual sketches into fully finished physical components. From low-cost rapid prototypes to heavy B2B production, BDFAB bridges ideas and physical realities seamlessly.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
                <Link
                  href="/custom-print/upload"
                  className="px-8 py-4 text-base font-bold text-white rounded-full bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:from-[#FF7A3D] hover:to-[#8B5E3C] shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all text-center"
                  id="hero-cta-primary"
                >
                  Start Custom Print
                </Link>
                <Link
                  href="/products"
                  className="px-8 py-4 text-base font-bold text-[#8B5E3C] rounded-full border-2 border-[#8B5E3C] hover:bg-[#8B5E3C] hover:text-white transition-all duration-200 text-center"
                  id="hero-cta-secondary"
                >
                  Browse Products
                </Link>
              </div>
            </FadeIn>

            {/* Right Visual 3D Printer Placeholder Column */}
            <FadeIn delay={0.15} className="flex justify-center relative">
              <div className="relative w-full max-w-[420px] aspect-square rounded-[32px] bg-white border border-[#F5E6D3] shadow-2xl p-6 flex flex-col justify-between overflow-hidden group">
                {/* Floating Glow Radial base */}
                <div 
                  className="absolute inset-0 bg-radial from-[#FF7A3D]/10 via-transparent to-transparent opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none" 
                  style={{ boxShadow: '0 0 50px rgba(255,122,61,0.08) inset' }}
                />

                {/* Laser wireframe visual */}
                <div className="absolute top-4 left-4 right-4 h-0.5 bg-gradient-to-r from-[#8B5E3C] via-[#FF7A3D] to-[#8B5E3C] animate-pulse rounded-full z-10" />

                {/* Nozzle Schematic Wireframe in the center */}
                <div className="flex-grow flex items-center justify-center relative p-8">
                  {/* Subtle spinning gears */}
                  <div className="absolute w-44 h-44 rounded-full border border-dashed border-[#8B5E3C]/20 animate-[spin_20s_linear_infinite]" />
                  <div className="absolute w-32 h-32 rounded-full border border-dashed border-[#FF7A3D]/20 animate-[spin_10s_linear_infinite_reverse]" />

                  {/* Laser core box with glow */}
                  <div 
                    className="relative w-36 h-36 bg-[#FFF7F0] border border-[#F5E6D3] rounded-3xl flex flex-col items-center justify-center shadow-lg transition-transform duration-500 hover:rotate-3"
                    style={{ boxShadow: '0 0 35px rgba(255,122,61,0.18)' }}
                  >
                    <div className="relative p-4 rounded-full bg-[#F5E6D3] text-[#8B5E3C]">
                      <Printer className="w-10 h-10 animate-bounce" />
                    </div>
                    <span className="text-[11px] font-bold text-[#8B5E3C] mt-2 font-mono tracking-widest uppercase">
                      FAB_CORE_V1
                    </span>
                  </div>
                </div>

                {/* Machine stats bar at the bottom */}
                <div className="bg-[#1C1410] rounded-2xl p-3 flex justify-between items-center text-xs text-gray-400 font-mono z-10">
                  <div className="flex items-center space-x-1.5">
                    <Cpu className="w-3.5 h-3.5 text-[#2EE6A6]" />
                    <span>SYSTEM: READY</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#4DA3FF]" />
                    <span>PLA_0.16mm</span>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* SECTION 2 — 4 SERVICE PILLARS */}
      <section className="py-24 bg-white" id="service-pillars-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="font-poppins font-extrabold text-3xl sm:text-4xl text-[#5C3B28] tracking-tight">
              Our Manufacturing Pillars
            </h2>
            <p className="text-gray-600 font-sans">
              Choose the service pillar matching your scale. From ready-to-use fabricated parts to professional production lines.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Pillar 1 - Product Commerce */}
            <FadeIn delay={0.05} className="flex">
              <div className="bdfab-card w-full p-6 border border-[#F5E6D3] flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D]" />
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FFF7F0] text-[#FF7A3D] flex items-center justify-center shadow-xs border border-[#F5E6D3]">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="font-poppins font-bold text-lg text-[#5C3B28] tracking-tight">
                    Product Commerce
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-sans">
                    Browse our interactive shop layout for pre-designed, ready-to-order 3D printed mechanical gadgets and desk decor elements.
                  </p>
                </div>
                <div className="pt-6 group-hover:translate-x-1 transition-transform">
                  <Link href="/products" className="inline-flex items-center text-xs font-bold text-[#FF7A3D] tracking-wider uppercase gap-1.5">
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </FadeIn>

            {/* Pillar 2 - Custom 3D Printing */}
            <FadeIn delay={0.1} className="flex">
              <div className="bdfab-card w-full p-6 border border-[#F5E6D3] flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#FF4D6D] to-[#FFB84D]" />
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FFF7F0] text-[#FF4D6D] flex items-center justify-center shadow-xs border border-[#F5E6D3]">
                    <Printer className="w-6 h-6" />
                  </div>
                  <h3 className="font-poppins font-bold text-lg text-[#5C3B28] tracking-tight">
                    Custom 3D Printing
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-sans">
                    Upload your raw STL, OBJ, STEP, or 3MF model file, configure infills/color tones, and receive responsive quotation estimates.
                  </p>
                </div>
                <div className="pt-6 group-hover:translate-x-1 transition-transform">
                  <Link href="/custom-print" className="inline-flex items-center text-xs font-bold text-[#FF4D6D] tracking-wider uppercase gap-1.5">
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </FadeIn>

            {/* Pillar 3 - Idea to Prototype */}
            <FadeIn delay={0.15} className="flex">
              <div className="bdfab-card w-full p-6 border border-[#F5E6D3] flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#4DA3FF] to-[#2EE6A6]" />
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FFF7F0] text-[#4DA3FF] flex items-center justify-center shadow-xs border border-[#F5E6D3]">
                    <Lightbulb className="w-6 h-6" />
                  </div>
                  <h3 className="font-poppins font-bold text-lg text-[#5C3B28] tracking-tight">
                    Idea to Prototype
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-sans">
                    Work directly with our CAD engineers. Convert loose sketches into valid 3D file formats optimized for functional physical assembly.
                  </p>
                </div>
                <div className="pt-6 group-hover:translate-x-1 transition-transform">
                  <Link href="/services#prototype" className="inline-flex items-center text-xs font-bold text-[#4DA3FF] tracking-wider uppercase gap-1.5">
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </FadeIn>

            {/* Pillar 4 - B2B Industrial */}
            <FadeIn delay={0.2} className="flex">
              <div className="bdfab-card w-full p-6 border border-[#F5E6D3] flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#FFB84D] via-[#FF7A3D] to-[#FF4D6D]" />
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#FFF7F0] text-[#FFB84D] flex items-center justify-center shadow-xs border border-[#F5E6D3]">
                    <Factory className="w-6 h-6" />
                  </div>
                  <h3 className="font-poppins font-bold text-lg text-[#5C3B28] tracking-tight">
                    B2B Industrial
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-sans">
                    Leverage heavy duty robotics, machine retrofitting, factory jigs, continuous batch printing, and service-level-agreements.
                  </p>
                </div>
                <div className="pt-6 group-hover:translate-x-1 transition-transform">
                  <Link href="/services#b2b" className="inline-flex items-center text-xs font-bold text-[#FFB84D] tracking-wider uppercase gap-1.5">
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* SECTION 3 — FEATURED PRODUCTS */}
      <section className="py-24 bg-[#FFF7F0] border-t border-[#F5E6D3]" id="featured-products-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <h2 className="font-poppins font-extrabold text-3xl sm:text-4xl text-[#5C3B28] tracking-tight">
              Featured Products
            </h2>
            <div className="h-1 w-24 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] mx-auto rounded-full mt-3 mb-4" />
            <p className="text-gray-600 font-sans text-sm sm:text-base">
              Add handmade artisan decorations, mechanical toys, and components straight to your desk setup library. See catalog previews below.
            </p>
          </FadeIn>

          <FeaturedProducts />
        </div>
      </section>

      {/* SECTION 4 — HOW IT WORKS */}
      <section className="py-24 bg-white border-t border-[#F5E6D3]" id="how-it-works-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center max-w-2xl mx-auto mb-20 space-y-3">
            <h2 className="font-poppins font-extrabold text-3xl sm:text-4xl text-[#5C3B28] tracking-tight">
              How Custom Printing Works
            </h2>
            <p className="text-gray-600 font-sans">
              Three simple workspace interactions connecting your creative ideas to real-life fabricated deliveries.
            </p>
          </FadeIn>

          <div className="relative">
            {/* Dashed line connector on desktop */}
            <div className="hidden md:block absolute top-1/2 left-16 right-16 h-0.5 border-t-2 border-dashed border-[#8B5E3C]/30 -translate-y-1/2 z-0" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16 relative z-10">
              {/* Step 1 */}
              <FadeIn delay={0.05} className="flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  {/* Circle craft gradient indicator */}
                  <span className="w-8 h-8 rounded-full bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white font-extrabold text-sm flex items-center justify-center absolute -top-3 -right-3 border-4 border-white shadow-xs">
                    1
                  </span>
                  <div className="w-20 h-20 rounded-full bg-[#FFF7F0] border-2 border-[#F5E6D3] text-[#8B5E3C] flex items-center justify-center shadow-md">
                    <Upload className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="font-poppins font-bold text-lg text-[#5C3B28]">
                  Upload Your File
                </h3>
                <p className="text-sm text-gray-500 max-w-xs leading-relaxed font-sans">
                  Drag and drop your CAD export files. We validate geometries, check bounding dimensions, and prepare model calculations.
                </p>
              </FadeIn>

              {/* Step 2 */}
              <FadeIn delay={0.1} className="flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  <span className="w-8 h-8 rounded-full bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white font-extrabold text-sm flex items-center justify-center absolute -top-3 -right-3 border-4 border-white shadow-xs">
                    2
                  </span>
                  <div className="w-20 h-20 rounded-full bg-[#FFF7F0] border-2 border-[#F5E6D3] text-[#FF7A3D] flex items-center justify-center shadow-md">
                    <FileText className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="font-poppins font-bold text-lg text-[#5C3B28]">
                  Get Your Quote
                </h3>
                <p className="text-sm text-gray-500 max-w-xs leading-relaxed font-sans">
                  Choose layer resolutions and plastic fills. Our staff prices material costs with exact print-duration estimates.
                </p>
              </FadeIn>

              {/* Step 3 */}
              <FadeIn delay={0.15} className="flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  <span className="w-8 h-8 rounded-full bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white font-extrabold text-sm flex items-center justify-center absolute -top-3 -right-3 border-4 border-white shadow-xs">
                    3
                  </span>
                  <div className="w-20 h-20 rounded-full bg-[#FFF7F0] border-2 border-[#F5E6D3] text-[#2EE6A6] flex items-center justify-center shadow-md">
                    <Package className="w-8 h-8" />
                  </div>
                </div>
                <h3 className="font-poppins font-bold text-lg text-[#5C3B28]">
                  We Print and Deliver
                </h3>
                <p className="text-sm text-gray-500 max-w-xs leading-relaxed font-sans">
                  Approve the quotation invoice, monitor real-time printing stages on your dashboard, and receive secure delivery at your doorstep.
                </p>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — STATS BAR */}
      <section className="bg-[#8B5E3C] text-white py-12 border-y border-[#5C3B28]/20" id="bdfab-stats-bar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-y divide-white/10 md:divide-y-0 md:divide-x divide-white/20">
            {/* Stat 1 */}
            <div className="text-center py-4 md:py-0">
              <div className="font-poppins font-extrabold text-3xl sm:text-4xl text-white">
                500+
              </div>
              <div className="text-xs sm:text-sm text-[#F5E6D3] font-semibold tracking-wider uppercase mt-1">
                Products In Catalog
              </div>
            </div>

            {/* Stat 2 */}
            <div className="text-center py-4 md:py-0">
              <div className="font-poppins font-extrabold text-3xl sm:text-4xl text-white">
                1000+
              </div>
              <div className="text-xs sm:text-sm text-[#F5E6D3] font-semibold tracking-wider uppercase mt-1">
                Prints Delivered
              </div>
            </div>

            {/* Stat 3 */}
            <div className="text-center py-4 md:py-0">
              <div className="font-poppins font-extrabold text-3xl sm:text-4xl text-white">
                50+
              </div>
              <div className="text-xs sm:text-sm text-[#F5E6D3] font-semibold tracking-wider uppercase mt-1">
                B2B Clients
              </div>
            </div>

            {/* Stat 4 */}
            <div className="text-center py-4 md:py-0">
              <div className="font-poppins font-extrabold text-3xl sm:text-4xl text-[#2EE6A6]">
                99%
              </div>
              <div className="text-xs sm:text-sm text-[#F5E6D3] font-semibold tracking-wider uppercase mt-1">
                Satisfaction Rate
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — CTA BANNER */}
      <section className="py-24 bg-[#FFF7F0]" id="bdfab-cta-banner">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="relative rounded-3xl bg-gradient-to-br from-[#8B5E3C] to-[#FF7A3D] p-12 text-center text-white space-y-6 shadow-xl overflow-hidden border border-white/10">
            {/* Floating ambient decor dots */}
            <div className="absolute top-2 left-2 w-32 h-32 rounded-full bg-white/5 blur-xl pointer-events-none" />
            <div className="absolute bottom-4 right-4 w-40 h-40 rounded-full bg-black/10 blur-xl pointer-events-none" />

            <h2 className="font-poppins font-extrabold text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-tight max-w-2xl mx-auto relative z-10">
              Ready to Bring Your Idea to Life?
            </h2>
            
            <p className="text-white/80 max-w-xl mx-auto font-sans text-sm sm:text-base relative z-10 leading-relaxed">
              Upload your 3D CAD schematic or contact our design assistants today. Experience rapid production turnarounds with absolute dimensional reliability.
            </p>

            <div className="pt-4 relative z-10">
              <Link
                href="/custom-print/upload"
                className="px-8 py-4 bg-white text-[#8B5E3C] font-extrabold text-sm sm:text-base rounded-full hover:bg-[#FFF7F0] hover:text-[#FF7A3D] transition-all hover:shadow-lg active:scale-95 inline-block cursor-pointer shadow-md"
                id="cta-bottom-action"
              >
                Start Custom Print
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
