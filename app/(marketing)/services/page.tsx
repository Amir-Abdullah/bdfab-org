'use client';

import { motion } from 'framer-motion';
import { ShoppingBag, Printer, Compass, Layers, ShieldCheck, Flame, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const pillars = [
  {
    id: 'store',
    title: '3D Printed Products Store',
    icon: ShoppingBag,
    description: 'Directly purchase pre-sliced, tested, and retail-ready 3D models and manufacturing accessories.',
    bulletPoints: [
      'Premium PLA, ABS, and PETG filament spools',
      'Tested functional brackets, accessories, and organizers',
      'Artistic structures, educational toys, and scale architectural segments',
      'Highly calibrated replacement machinery bits and pieces',
    ],
    cta: 'Browse Marketplace',
    href: '/products',
  },
  {
    id: 'custom-print',
    title: 'Custom 3D Printing Service',
    icon: Printer,
    description: 'Transform custom CAD designs into physical components with millimetric precision in Dhaka.',
    bulletPoints: [
      'Compatible file extensions: .STL, .OBJ, .STEP, .IGES',
      'FDM, SLA Resin, and SLS industrial sintering technologies',
      'Finest layer micro-resolutions reaching 25-micron dimensions',
      'Wide color pigments and performance composites (Carbon-fibers)',
    ],
    cta: 'Submit CAD for Slicing',
    href: '/custom-print',
  },
  {
    id: 'prototype',
    title: 'Idea-to-Prototype Studio',
    icon: Compass,
    description: 'Work directly with our local materials panel to turn hand-drawn drafts into printable meshes.',
    bulletPoints: [
      'Individual CAD modeling advisory and dimension adjustments',
      'Structural stress calculation checks before launching print jobs',
      'Multi-part functional assembly fitting diagnostics',
      'Material advising for thermal, mechanical, or chemical environments',
    ],
    cta: 'Connect with a Designer',
    href: '/contact',
  },
  {
    id: 'b2b-solutions',
    title: 'B2B Industrial Solutions',
    icon: Layers,
    description: 'Batch-manufacturing, silicon-molding tooling, and multi-axis CNC metal milling for local enterprises.',
    bulletPoints: [
      'Batch runs up to 10,000 components with injection-molding tooling',
      'Strict quality checks with detailed precision reports',
      'Corporate contract terms with flexible billing pipelines',
      'Corporate local pickup and priority shipment routes',
    ],
    cta: 'Submit Corporate Request',
    href: '/contact',
  },
];

export default function ServicesPage() {
  return (
    <div className="bg-[#FCF8F5] text-[#5C3B28] min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-16">
        
        {/* Page title header */}
        <div className="text-center space-y-3">
          <motion.span 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] font-mono font-extrabold text-[#FF7A3D] uppercase tracking-widest bg-orange-100/50 border border-orange-200/40 px-3 py-1 rounded-full"
          >
            Digital Fabrication Suite
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-poppins font-black text-4xl text-[#5C3B28] tracking-tight leading-tight"
          >
            Our Manufacturing <span className="bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent">Powerhouse</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-xs font-sans max-w-lg mx-auto"
          >
            We manage every stage of physical hardware engineering, from single mechanical spools to corporate scale assembly modules.
          </motion.p>
        </div>

        {/* Pillars Grid */}
        <div className="space-y-12">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.4 }}
                key={p.id}
                className="bg-white border border-[#F5E6D3] rounded-3xl p-8 md:p-10 shadow-xs flex flex-col md:flex-row gap-10 items-stretch"
                id={`service-pillar-${p.id}`}
              >
                {/* Info block */}
                <div className="flex-1 space-y-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="p-3.5 bg-[#FFF7F0] border border-[#F5E6D3] text-[#FF7A3D] rounded-2xl w-fit">
                      <Icon className="w-7 h-7" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="font-poppins font-black text-xl text-[#5C3B28] tracking-tight">{p.title}</h2>
                      <p className="text-gray-400 text-xs leading-relaxed font-sans">{p.description}</p>
                    </div>
                  </div>

                  <Link
                    href={p.href}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#8B5E3C] hover:bg-[#FF7A3D] hover:shadow-sm text-white font-bold text-xs rounded-xl w-fit transition-all"
                  >
                    <span>{p.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Bullets block */}
                <div className="flex-1 bg-[#FFF7F0]/40 rounded-2xl p-6 md:p-8 border border-[#F5E6D3]/40 flex flex-col justify-center">
                  <span className="text-[10px] font-mono font-extrabold text-[#8B5E3C] uppercase tracking-wider block mb-4">Core Specifications & Features</span>
                  <ul className="space-y-3.5 text-xs text-gray-500 font-sans">
                    {p.bulletPoints.map((bullet, key) => (
                      <li key={key} className="flex items-start gap-2.5">
                        <Flame className="w-4.5 h-4.5 text-[#FF7A3D] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Quality commitment banners */}
        <div className="bg-[#FFF7F0]/80 border border-[#F5E6D3] rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex gap-4 items-center max-w-md">
            <div className="p-3 bg-white rounded-2xl border border-[#F5E6D3] text-emerald-600 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-poppins font-black text-[#5C3B28] text-sm tracking-tight">Enterprise Calibration Guarantee</h3>
              <p className="text-gray-400 font-sans text-xs mt-0.5">Every final part passes automated digital precision assessments before packaging.</p>
            </div>
          </div>
          <Link
            href="/contact"
            className="px-6 py-3 border border-[#8B5E3C] text-[#8B5E3C] hover:text-[#FF7A3D] hover:border-[#FF7A3D] font-bold text-xs rounded-xl transition-all"
          >
            Speak with an Engineer
          </Link>
        </div>

      </div>
    </div>
  );
}
