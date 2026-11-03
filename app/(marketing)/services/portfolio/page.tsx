'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Layers,
  Printer,
  Sparkles,
  ArrowLeft,
  Calendar,
  User,
  Wrench,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Filter,
} from 'lucide-react';
import Link from 'next/link';

interface PortfolioItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  serviceType: string;
  material?: string;
  clientName?: string;
  specs?: Record<string, any>;
  images: string[];
  featured: boolean;
  completedAt: string;
}

const CATEGORY_TABS = [
  { id: 'all', label: 'All Projects', icon: Layers },
  { id: 'prototype', label: 'Idea-to-Prototype', icon: Compass },
  { id: 'b2b', label: 'B2B & Industrial', icon: Layers },
  { id: 'custom-print', label: 'Custom STL Slicing', icon: Printer },
];

function PortfolioContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [projects, setProjects] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedProject, setSelectedProject] = useState<PortfolioItem | null>(null);

  useEffect(() => {
    const fetchPortfolio = async () => {
      setLoading(true);
      try {
        const query = activeCategory !== 'all' ? `?serviceType=${activeCategory}` : '';
        const res = await fetch(`/api/v1/portfolio${query}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setProjects(data.data);
        } else {
          setProjects([]);
        }
      } catch (err) {
        console.error('Failed to load portfolio:', err);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, [activeCategory]);

  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen py-10 sm:py-16 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-6xl mx-auto space-y-10">

        {/* Back Link & Header */}
        <div className="space-y-4">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs font-pixel uppercase text-[var(--text-muted)] hover:text-[#FF7A3D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Services</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-block mb-2">
                <span className="pixel-badge pixel-badge-orange">
                  LABORATORY ARCHIVE
                </span>
              </div>
              <h1 className="font-pixel font-bold text-3xl sm:text-5xl text-[var(--text-primary)] uppercase tracking-tight">
                Fabrication <span className="text-[#FF7A3D] bg-[#1C1410] px-2.5 py-0.5 border-3 border-[var(--border-main)] inline-block shadow-[3px_3px_0px_#FFB84D]">Portfolio</span>
              </h1>
              <p className="text-[var(--text-muted)] text-xs sm:text-sm font-sans mt-2 max-w-xl">
                Explore real components, functional prototypes, and mass-manufactured assemblies engineered and printed right in Dhaka.
              </p>
            </div>

            <Link
              href="/contact"
              className="pixel-btn text-xs font-bold py-2.5 px-5 self-start md:self-auto inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Your Project</span>
            </Link>
          </div>
        </div>

        {/* Filter Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b-3 border-[var(--border-main)] pb-4">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 border-3 text-xs font-pixel uppercase transition-all ${
                  isActive
                    ? 'bg-[#FF7A3D] text-[#1C1410] border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] translate-x-0.5 translate-y-0.5'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-main)] hover:border-[#FF7A3D]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-[#FF7A3D] border-t-transparent animate-spin" />
            <span className="text-xs font-pixel uppercase text-[#FF7A3D]">Loading database portfolio records...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="pixel-box p-12 text-center bg-[var(--bg-surface)] space-y-3">
            <Filter className="w-10 h-10 text-[var(--text-muted)] mx-auto opacity-40" />
            <h3 className="font-pixel text-base uppercase text-[var(--text-primary)]">No archived works found</h3>
            <p className="text-xs font-sans text-[var(--text-muted)] max-w-md mx-auto">
              No completed records have been tagged under this specific fabrication category yet. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {projects.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="pixel-box pixel-box-hover p-5 sm:p-6 bg-[var(--bg-surface)] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  {/* Photo Display */}
                  <div className="relative aspect-video w-full overflow-hidden border-3 border-[var(--border-main)] bg-[var(--bg-surface-warm)] shadow-[3px_3px_0px_var(--shadow-color)]">
                    {item.images && item.images[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-pixel text-xs text-[var(--text-muted)]">
                        NO PHOTO ARCHIVE
                      </div>
                    )}
                    <span className="absolute top-2 left-2 pixel-badge pixel-badge-orange uppercase text-[10px]">
                      {item.serviceType === 'prototype' ? 'PROTOTYPE LAB' : item.serviceType === 'b2b' ? 'B2B BATCH' : 'CUSTOM STL'}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-2">
                    <h3 className="font-pixel font-bold text-lg sm:text-xl text-[var(--text-primary)] uppercase leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-sans text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-sans text-[var(--text-muted)]">
                    {item.material && (
                      <div className="flex items-center gap-1 bg-[var(--bg-surface-warm)] px-2 py-1 border border-[var(--border-main)]">
                        <Wrench className="w-3.5 h-3.5 text-[#FF7A3D]" />
                        <span>{item.material}</span>
                      </div>
                    )}
                    {item.clientName && (
                      <div className="flex items-center gap-1 bg-[var(--bg-surface-warm)] px-2 py-1 border border-[var(--border-main)]">
                        <User className="w-3.5 h-3.5 text-[#2EE6A6]" />
                        <span>{item.clientName}</span>
                      </div>
                    )}
                  </div>

                  {/* Specs Breakdown */}
                  {item.specs && Object.keys(item.specs).length > 0 && (
                    <div className="p-3 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] grid grid-cols-2 gap-2 text-[10px] font-mono">
                      {Object.entries(item.specs).map(([key, val]) => (
                        <div key={key}>
                          <span className="text-[var(--text-muted)] uppercase">{key}: </span>
                          <span className="font-bold text-[#FF7A3D]">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer action */}
                <div className="pt-2 flex items-center justify-between border-t border-[var(--border-main)]">
                  <span className="text-[10px] font-mono text-[var(--text-muted)] flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.completedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </span>

                  <button
                    onClick={() => setSelectedProject(item)}
                    className="pixel-btn text-[11px] font-bold py-1.5 px-3 inline-flex items-center gap-1.5"
                  >
                    <span>Inspect Specs</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>

      {/* Modal / Dialog for Detailed Project View */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="pixel-box-lg max-w-2xl w-full bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="pixel-badge pixel-badge-orange uppercase text-[10px]">
                    {selectedProject.serviceType}
                  </span>
                  <h2 className="font-pixel font-bold text-xl sm:text-2xl text-[var(--text-primary)] uppercase mt-1">
                    {selectedProject.title}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="pixel-btn-outline text-xs px-2.5 py-1"
                >
                  ✕
                </button>
              </div>

              {/* Photos Gallery */}
              {selectedProject.images && selectedProject.images.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedProject.images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={selectedProject.title}
                      className="w-full aspect-video object-cover border-2 border-[var(--border-main)]"
                    />
                  ))}
                </div>
              )}

              {/* Description */}
              <div className="space-y-2">
                <span className="font-pixel text-xs text-[#FF7A3D] uppercase block">Engineering Summary</span>
                <p className="font-sans text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {selectedProject.description}
                </p>
              </div>

              {/* Specs */}
              {selectedProject.specs && (
                <div className="space-y-2">
                  <span className="font-pixel text-xs text-[#2EE6A6] uppercase block">Verification & Tolerances</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-[var(--bg-surface-warm)] p-3 border-2 border-[var(--border-main)] text-xs font-mono">
                    {Object.entries(selectedProject.specs).map(([k, v]) => (
                      <div key={k}>
                        <div className="text-[10px] text-[var(--text-muted)] uppercase">{k}</div>
                        <div className="font-bold text-[var(--text-primary)]">{String(v)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex items-center justify-between border-t border-[var(--border-main)]">
                <div className="text-xs font-sans text-[var(--text-muted)]">
                  Client: <strong className="text-[var(--text-primary)]">{selectedProject.clientName || 'Confidential'}</strong>
                </div>
                <Link
                  href="/contact"
                  className="pixel-btn text-xs font-bold py-2 px-4 inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Request Similar Part</span>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default function ServicesPortfolioPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin" />
      </div>
    }>
      <PortfolioContent />
    </Suspense>
  );
}
