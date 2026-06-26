'use client';

import { motion } from 'framer-motion';
import { Shield, Sparkles, Cpu, Target, Heart, Award } from 'lucide-react';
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
    bio: 'Expert in SLA curing and post-processing polymers with a passion for jewelery prototyping.',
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
    type: 'Subtractive high-speed steel and billing blocks for functional mild metals, alloys, and robust polyacetals.',
    count: '3 Units',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#FCF8F5] text-[#5C3B28] min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-20">
        
        {/* Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <h1 className="font-poppins font-black text-4xl text-[#5C3B28] leading-tight tracking-tight">
              Our Journey to <span className="bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent">Pioneering</span> Prototyping
            </h1>
            <p className="text-gray-500 font-sans text-sm leading-relaxed">
              Founded in 2021, Bangladesh Fabrication (BDFAB) was born out of a simple, audacious goal: to democratize advanced physical manufacturing. In a fast-evolving digital economy, innovators, students, and engineers in Dhaka faced weeks of shipping delays just to test custom design iterations. 
            </p>
            <p className="text-gray-500 font-sans text-sm leading-relaxed">
              Today, BDFAB operates Dhaka’s premier interactive manufacturing laboratory, offering instantaneous cloud-based pricing quotients, professional slicing assessments, and lightning-fast local shipping. We bring blueprints to physical life within 24 hours.
            </p>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative h-96 w-full rounded-2xl overflow-hidden shadow-xl"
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
            <h2 className="font-poppins font-black text-3xl text-[#5C3B28] tracking-tight">Founding Values</h2>
            <p className="text-xs text-gray-400 font-sans max-w-md mx-auto">The core operational pillars that guide our customer-first fabrication processes.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-full bg-white p-6 border border-[#F5E6D3] rounded-2xl space-y-4">
              <div className="p-3 bg-[#FFF7F0] border border-[#F5E6D3] text-[#FF7A3D] rounded-xl w-fit">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Absolute Precision</h3>
              <p className="text-gray-400 text-xs leading-relaxed font-sans">
                We calibrate and check every print or CNC run against CAD specifications. If a component is outside our tolerance boundaries, we run it again automatically.
              </p>
            </div>
            <div className="h-full bg-white p-6 border border-[#F5E6D3] rounded-2xl space-y-4">
              <div className="p-3 bg-[#FFF7F0] border border-[#F5E6D3] text-[#FF7A3D] rounded-xl w-fit">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Accessible Technology</h3>
              <p className="text-gray-400 text-xs leading-relaxed font-sans">
                We believe heavy mechanics shouldn&apos;t lock out independent developers. We keep minimal orders affordable and pricing processes entirely transparent.
              </p>
            </div>
            <div className="h-full bg-white p-6 border border-[#F5E6D3] rounded-2xl space-y-4">
              <div className="p-3 bg-[#FFF7F0] border border-[#F5E6D3] text-[#FF7A3D] rounded-xl w-fit">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-poppins font-bold text-base text-[#5C3B28]">Customer Partnership</h3>
              <p className="text-gray-400 text-xs leading-relaxed font-sans">
                We are more than a service pipeline. We actively analyze shell infills, suggest draft angles, and advise on optimal materials for end-use.
              </p>
            </div>
          </div>
        </div>

        {/* Equipment Section */}
        <div className="space-y-8 bg-white border border-[#F5E6D3] rounded-3xl p-8 md:p-12">
          <div className="flex gap-4 items-center">
            <div className="p-3 bg-orange-100 rounded-xl text-[#FF7A3D] shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">Advanced Equipment</h2>
              <p className="text-2xs text-gray-400 font-sans uppercase tracking-widest mt-0.5">High Performance Fabrication Machinery</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            {equipment.map((eq, i) => (
              <div key={i} className="bg-[#FFF7F0]/45 border border-[#F5E6D3]/60 rounded-2xl p-6 space-y-3">
                <span className="text-[10px] font-mono font-extrabold text-[#FF7A3D]">{eq.count} active</span>
                <h3 className="font-poppins font-bold text-sm text-[#5C3B28]">{eq.name}</h3>
                <p className="text-gray-400 text-xs font-sans leading-relaxed">{eq.type}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-poppins font-black text-3xl text-[#5C3B28] tracking-tight">The Technical Board</h2>
            <p className="text-xs text-gray-400 font-sans max-w-md mx-auto">Meet the passionate laboratory directors and engineering consultants powering our fabrication floor.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {teamMembers.map((member, idx) => (
              <motion.div 
                whileHover={{ y: -5 }}
                key={idx} 
                className="bg-white border border-[#F5E6D3] rounded-2xl overflow-hidden shadow-xs"
              >
                <div className="relative h-64 w-full bg-gray-100">
                  <Image 
                    src={member.image} 
                    alt={member.name} 
                    fill 
                    className="object-cover" 
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6 space-y-2 text-center">
                  <h3 className="font-poppins font-bold text-sm text-[#5C3B28]">{member.name}</h3>
                  <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest bg-orange-100 text-[#FF7A3D] px-2.5 py-0.5 rounded-full">
                    {member.role}
                  </span>
                  <p className="text-[#8B5E3C]/80 text-xs font-sans mt-3 leading-relaxed">{member.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
