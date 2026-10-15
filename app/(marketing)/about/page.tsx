'use client';

import { motion } from 'framer-motion';
import { Shield, Sparkles, Cpu, Target } from 'lucide-react';
import Image from 'next/image';

const teamMembers = [
  {
    name: 'Asif Rahman',
    role: 'CEO & Co-Founder',
    bio: 'Lead materials engineer with over a decade in additive manufacturing research in Germany.',
    image: 'https://picsum.photos/seed/asif/300/300',
  },
  {
    name: 'Sarah Chowdhury',
    role: 'Head of Industrial Solutions',
    bio: 'Experienced precision mechanical designer specialized in aerospace and CNC fabrication.',
    image: 'https://picsum.photos/seed/sarah/300/300',
  },
  {
    name: 'Nayeem Islam',
    role: 'Lead Labs Technologist',
    bio: 'Expert in SLA curing and post-processing polymers with a passion for jewelry prototyping.',
    image: 'https://picsum.photos/seed/nayeem/300/300',
  },
];

const equipment = [
  {
    name: 'Industrial FDM Printers',
    type: 'Dual-extrusion wide-bed systems for high-performance active filaments like Carbon Fiber, Nylon, and TPU.',
    count: '12 Units',
  },
  {
    name: 'Hyper-Precise SLA/Resin Systems',
    type: 'Sub-25-micron liquid stereolithography systems utilizing biocompatible and orthodontic resin liquids.',
    count: '6 Units',
  },
  {
    name: 'Multi-Axis industrial CNC Mills',
    type: 'Subtractive high-speed steel and milling blocks for functional mild metals, alloys, and robust polyacetals.',
    count: '3 Units',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen py-12 sm:py-16 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-6xl mx-auto space-y-16 sm:space-y-20">
        
        {/* Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div className="pixel-badge pixel-badge-orange inline-block">
              OUR STORY & MISSION
            </div>
            <h1 className="font-pixel font-bold text-3xl sm:text-5xl text-[var(--text-primary)] leading-tight uppercase">
              Our Journey to <br />
              <span className="text-[#FF7A3D] bg-[#1C1410] px-2.5 py-0.5 border-3 border-[var(--border-main)] inline-block mt-1 shadow-[3px_3px_0px_#FFB84D]">
                Pioneering
              </span> Prototyping
            </h1>
            <p className="text-[var(--text-secondary)] font-sans text-sm sm:text-base leading-relaxed">
              Founded in 2021, Bangladesh Fabrication (BDFAB) was born out of a simple, audacious goal: to democratize advanced physical manufacturing. In a fast-evolving digital economy, innovators, students, and engineers in Dhaka faced weeks of shipping delays just to test custom design iterations. 
            </p>
            <p className="text-[var(--text-secondary)] font-sans text-sm sm:text-base leading-relaxed">
              Today, BDFAB operates Dhaka’s premier interactive manufacturing laboratory, offering instantaneous cloud-based pricing quotients, professional slicing assessments, and lightning-fast local shipping. We bring blueprints to physical life within 24 hours.
            </p>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="pixel-box-lg relative h-72 sm:h-96 w-full overflow-hidden"
          >
            <Image 
              src="https://picsum.photos/seed/bdfab-about/800/800" 
              alt="BDFAB manufacturing laboratory floor"
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>

        {/* Values Section */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <span className="pixel-badge pixel-badge-gold">CORE VALUES</span>
            <h2 className="font-pixel font-bold text-2xl sm:text-4xl text-[var(--text-primary)] uppercase">Founding Values</h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans max-w-md mx-auto">The core operational pillars that guide our customer-first fabrication processes.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="pixel-box pixel-box-hover h-full p-6 space-y-4 bg-[var(--bg-surface-warm)]">
              <div className="w-12 h-12 bg-[#FFB84D] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] flex items-center justify-center text-[#1C1410]">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">Absolute Precision</h3>
              <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed font-sans">
                We calibrate and check every print or CNC run against CAD specifications. If a component is outside our tolerance boundaries, we run it again automatically.
              </p>
            </div>
            <div className="pixel-box pixel-box-hover h-full p-6 space-y-4 bg-[var(--bg-surface-warm)]">
              <div className="w-12 h-12 bg-[#00E5FF] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] flex items-center justify-center text-[#1C1410]">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">Accessible Tech</h3>
              <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed font-sans">
                We believe heavy mechanics shouldn&apos;t lock out independent developers. We keep minimal orders affordable and pricing processes entirely transparent.
              </p>
            </div>
            <div className="pixel-box pixel-box-hover h-full p-6 space-y-4 bg-[var(--bg-surface-warm)]">
              <div className="w-12 h-12 bg-[#2EE6A6] border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] flex items-center justify-center text-[#1C1410]">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">Customer Partnership</h3>
              <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed font-sans">
                We are more than a service pipeline. We actively analyze shell infills, suggest draft angles, and advise on optimal materials for end-use.
              </p>
            </div>
          </div>
        </div>

        {/* Equipment Section */}
        <div className="pixel-box-lg p-6 sm:p-10 space-y-6 bg-[var(--bg-surface)]">
          <div className="flex gap-4 items-center">
            <div className="w-12 h-12 bg-[#FF7A3D] text-white border-3 border-[var(--border-main)] shadow-[3px_3px_0px_var(--shadow-color)] flex items-center justify-center shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-pixel font-bold text-xl sm:text-3xl text-[var(--text-primary)] uppercase">Advanced Equipment</h2>
              <p className="text-xs font-mono font-bold text-[var(--text-muted)] uppercase tracking-wider mt-0.5">High Performance Fabrication Machinery</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pt-2">
            {equipment.map((eq, i) => (
              <div key={i} className="pixel-box p-5 space-y-2 bg-[var(--bg-surface-warm)]">
                <span className="pixel-badge pixel-badge-orange text-[10px] font-mono">{eq.count} active</span>
                <h3 className="font-pixel font-bold text-base text-[var(--text-primary)]">{eq.name}</h3>
                <p className="text-[var(--text-secondary)] text-xs font-sans leading-relaxed">{eq.type}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <span className="pixel-badge pixel-badge-cyan">LAB LEADERSHIP</span>
            <h2 className="font-pixel font-bold text-2xl sm:text-4xl text-[var(--text-primary)] uppercase">The Technical Board</h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans max-w-md mx-auto">Meet the passionate laboratory directors and engineering consultants powering our fabrication floor.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {teamMembers.map((member, idx) => (
              <motion.div 
                whileHover={{ y: -4 }}
                key={idx} 
                className="pixel-box pixel-box-hover overflow-hidden flex flex-col justify-between bg-[var(--bg-surface)]"
              >
                <div className="relative h-56 sm:h-64 w-full border-b-3 border-[var(--border-main)] bg-[var(--bg-surface-warm)]">
                  <Image 
                    src={member.image} 
                    alt={member.name} 
                    fill 
                    className="object-cover" 
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-5 space-y-2 text-center">
                  <h3 className="font-pixel font-bold text-base sm:text-lg text-[var(--text-primary)]">{member.name}</h3>
                  <span className="pixel-badge pixel-badge-gold text-[10px]">
                    {member.role}
                  </span>
                  <p className="text-[var(--text-secondary)] text-xs font-sans mt-3 leading-relaxed">{member.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
