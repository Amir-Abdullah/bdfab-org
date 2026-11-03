'use client';

import { motion } from 'framer-motion';
import { ShoppingBag, Printer, Compass, Layers, ShieldCheck, Flame, ArrowRight, FolderGit2 } from 'lucide-react';
import Link from 'next/link';

const pillars = [
  {
    id: 'store',
    title: '3D Printed Products Store',
    icon: ShoppingBag,
    badge: 'COMMERCE',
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
    badge: 'CUSTOM STL',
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
    badge: 'PROTOTYPE LAB',
    description: 'Work directly with our local materials panel to turn hand-drawn drafts into printable meshes.',
    bulletPoints: [
      'Individual CAD modeling advisory and dimension adjustments',
      'Structural stress calculation checks before launching print jobs',
      'Multi-part functional assembly fitting diagnostics',
      'Material advising for thermal, mechanical, or chemical environments',
    ],
    cta: 'Connect with a Designer',
    href: '/contact',
    portfolioCta: 'View Past Prototypes',
    portfolioHref: '/services/portfolio?category=prototype',
  },
  {
    id: 'b2b-solutions',
    title: 'B2B Industrial Solutions',
    icon: Layers,
    badge: 'ENTERPRISE B2B',
    description: 'Batch-manufacturing, silicon-molding tooling, and multi-axis CNC metal milling for local enterprises.',
    bulletPoints: [
      'Batch runs up to 10,000 components with injection-molding tooling',
      'Strict quality checks with detailed precision reports',
      'Corporate contract terms with flexible billing pipelines',
      'Corporate local pickup and priority shipment routes',
    ],
    cta: 'Submit Corporate Request',
    href: '/contact',
    portfolioCta: 'View B2B Projects',
    portfolioHref: '/services/portfolio?category=b2b',
  },
];

export default function ServicesPage() {
  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen py-12 sm:py-16 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-5xl mx-auto space-y-12 sm:space-y-16">
        
        {/* Page title header */}
        <div className="text-center space-y-3">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="pixel-badge pixel-badge-orange">
              DIGITAL FABRICATION SUITE
            </span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-pixel font-bold text-3xl sm:text-5xl text-[var(--text-primary)] tracking-tight uppercase"
          >
            Our Manufacturing <span className="text-[#FF7A3D] bg-[#1C1410] px-2.5 py-0.5 border-3 border-[var(--border-main)] inline-block shadow-[3px_3px_0px_#FFB84D]">Powerhouse</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-[var(--text-muted)] text-xs sm:text-sm font-sans max-w-lg mx-auto"
          >
            We manage every stage of physical hardware engineering, from single mechanical spools to corporate scale assembly modules.
          </motion.p>
        </div>

        {/* Pillars Grid */}
        <div className="space-y-8 sm:space-y-10">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.3 }}
                key={p.id}
                className="pixel-box pixel-box-hover p-6 sm:p-8 flex flex-col md:flex-row gap-6 sm:gap-8 items-stretch bg-[var(--bg-surface)]"
                id={`service-pillar-${p.id}`}
              >
                {/* Info block */}
                <div className="flex-1 space-y-5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#FFB84D] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] text-[#1C1410] flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="pixel-badge pixel-badge-gold">{p.badge}</span>
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="font-pixel font-bold text-xl sm:text-2xl text-[var(--text-primary)] uppercase">{p.title}</h2>
                      <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed font-sans">{p.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href={p.href}
                      className="pixel-btn text-xs font-bold py-2.5 px-4 inline-flex items-center gap-2"
                    >
                      <span>{p.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {(p as any).portfolioHref && (
                      <Link
                        href={(p as any).portfolioHref}
                        className="pixel-btn-outline text-xs font-bold py-2.5 px-4 inline-flex items-center gap-2 bg-[var(--bg-surface-warm)] text-[var(--text-primary)] hover:border-[#FF7A3D] transition-colors"
                      >
                        <FolderGit2 className="w-4 h-4 text-[#FF7A3D]" />
                        <span>{(p as any).portfolioCta}</span>
                      </Link>
                    )}
                  </div>
                </div>

                {/* Bullets block */}
                <div className="flex-1 pixel-box p-5 sm:p-6 bg-[var(--bg-surface-warm)] flex flex-col justify-center">
                  <span className="text-[10px] font-mono font-extrabold text-[#FF7A3D] uppercase tracking-wider block mb-3">Core Specifications & Features</span>
                  <ul className="space-y-3 text-xs text-[var(--text-secondary)] font-sans">
                    {p.bulletPoints.map((bullet, key) => (
                      <li key={key} className="flex items-start gap-2">
                        <Flame className="w-4 h-4 text-[#FF7A3D] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Quality commitment banner */}
        <div className="pixel-box-lg p-6 sm:p-8 bg-[var(--bg-surface-warm)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex gap-4 items-center max-w-md">
            <div className="w-12 h-12 bg-[#2EE6A6] text-[#1C1410] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-pixel font-bold text-[var(--text-primary)] text-base sm:text-lg uppercase">Enterprise Calibration Guarantee</h3>
              <p className="text-[var(--text-muted)] font-sans text-xs mt-0.5">Every final part passes automated digital precision assessments before packaging.</p>
            </div>
          </div>
          <Link
            href="/contact"
            className="pixel-btn-outline text-xs font-bold py-2.5 px-6"
          >
            Speak with an Engineer
          </Link>
        </div>

      </div>
    </div>
  );
}
