'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { UploadCloud, Layers, Cpu, Compass, Sliders, CheckCircle, ShieldCheck, Zap } from 'lucide-react';
import FadeIn from '@/components/fade-in';

export default function CustomPrintIntroPage() {
  const processSteps = [
    {
      icon: UploadCloud,
      title: '1. STL / STEP Upload',
      desc: 'Drag & drop your 3D CAD model file (.STL, .OBJ, .STEP, .3MF). Our parser analyzes the mesh geometry instantly.',
    },
    {
      icon: Sliders,
      title: '2. Select Materials',
      desc: 'Choose from PLA, ABS, PETG, Resin, or Carbon Fiber. Dynamic pricing updates on the spot as you toggle.',
    },
    {
      icon: Layers,
      title: '3. Choose Infill & Layering',
      desc: 'From fast prototypes (10% infill, 0.28mm layers) to heavy functional parts (100% infill, 0.12mm layers).',
    },
    {
      icon: Cpu,
      title: '4. Precision Print & Doorstep Delivery',
      desc: 'Sliced files are deployed to our direct commercial printing array in Dhaka. Delivered in 3-5 days across BD.',
    },
  ];

  const materials = [
    { name: 'PLA (Polylactic Acid)', type: 'FDM Technology', strength: 'Medium', cost: 'Budget-Friendly', desc: 'Sourced from organic starch. Easy to print, excellent for visual models, custom gaming items, and architectural models.' },
    { name: 'ABS (Acrylonitrile Butadiene Styrene)', type: 'FDM Technology', strength: 'High', cost: 'Moderate', desc: 'Tough, impact-resistant thermoplastic. Standard choice for engineering components, brackets, and outdoor casings.' },
    { name: 'PETG (Polyethylene Terephthalate)', type: 'FDM Technology', strength: 'High', cost: 'Moderate', desc: 'Hybrid of PLA ease-of-use and ABS physical toughness. Chemical and weather resistant, certified for water-tight projects.' },
    { name: 'SLA Photo Resin', type: 'SLA Technology', strength: 'Medium-Tough', cost: 'Premium', desc: 'Advanced ultraviolet liquid photopolymer. Ultra-fine precision (up to 0.05mm layers) for jewelry, dental teeth arrays, and fine miniatures.' },
  ];

  return (
    <div className="min-h-screen bg-[#FFF7F0] text-[#5C3B28]">
      {/* Hero Header Banner */}
      <div className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#FFF7F0] via-[#FFFDFB] to-[#F5E6D3] border-b border-[#F5E6D3] overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#FF7A3D] rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-[#8B5E3C] rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF7A3D]/10 text-[#FF7A3D] text-[10px] font-black uppercase tracking-widest mb-4"
          >
            <Zap className="w-3.5 h-3.5 fill-current" /> Leading 3D Lab in Bangladesh
          </motion.div>

          <h1 className="font-poppins font-black text-4xl sm:text-5xl text-[#5C3B28] mb-6 tracking-tight leading-tight max-w-3xl">
            Custom Industrial-Grade <span className="text-[#FF7A3D]">3D Printing</span> & Rapid Slicing
          </h1>
          
          <p className="font-sans text-base sm:text-lg text-gray-600 max-w-2xl mb-8 leading-relaxed">
            Convert mechanical STL concepts or aesthetic design models into durable physical plastic and resin parts. Upload CAD schemas and configure custom parameters.
          </p>

          <Link
            href="/custom-print/upload"
            className="px-10 py-4 text-base font-bold text-white rounded-full transition-all hover:shadow-lg hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
          >
            Launch Slicing Wizard
          </Link>
        </div>
      </div>

      {/* Feature Stepper Process */}
      <div className="max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
        <h2 className="font-poppins font-bold text-center text-2xl sm:text-3xl mb-12">
          Our 4-Step Slicing & Quote Workflow
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {processSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <FadeIn key={idx} delay={idx * 0.1} className="flex">
                <div className="bg-white border border-[#F5E6D3] rounded-2xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-[#FFF7F0] text-[#FF7A3D] border border-[#F5E6D3] rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-poppins font-bold text-base text-[#5C3B28]">{step.title}</h3>
                    <p className="text-xs text-gray-500 font-sans leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>

      {/* Materials List Section */}
      <div className="bg-white border-y border-[#F5E6D3] py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-poppins font-bold text-center text-2xl sm:text-3xl mb-14">
            Supported Engineering Materials
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {materials.map((mat, idx) => (
              <div key={idx} className="bg-[#FFF7F0] border border-[#F5E6D3] p-6 rounded-2xl space-y-4">
                <h3 className="font-poppins font-bold text-lg text-[#5C3B28] flex items-center justify-between">
                  <span>{mat.name}</span>
                  <span className="text-[10px] bg-[#8B5E3C] text-[#FFF7F0] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold font-mono">
                    {mat.strength} Strength
                  </span>
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">{mat.desc}</p>
                <div className="flex gap-4 pt-2 border-t border-[#F5E6D3]/40 text-[11px] font-bold text-[#8B5E3C] uppercase tracking-wider">
                  <div>Process: <span className="text-[#FF7A3D]">{mat.type}</span></div>
                  <div>Cost factor: <span className="text-[#FF7A3D]">{mat.cost}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Info Cards */}
      <div className="max-w-5xl mx-auto py-20 px-4 text-center">
        <h3 className="font-poppins font-bold text-xl mb-4">Enterprise Grade Guarantee</h3>
        <p className="text-sm text-gray-500 max-w-xl mx-auto mb-8 font-sans">
          All materials undergo strict quality assurance with multi-axis surface microtesting under calibrated temperatures in our laboratory facilities.
        </p>
        <div className="flex flex-wrap justify-center gap-8 text-xs font-bold text-[#8B5E3C] uppercase tracking-wider">
          <div className="flex items-center gap-1.5"><ShieldCheck className="w-5 h-5 text-emerald-500" /> ISO-9001 Sliced Specs</div>
          <div className="flex items-center gap-1.5"><Compass className="w-5 h-5 text-emerald-500" /> Visual Geometry Scans</div>
          <div className="flex items-center gap-1.5"><CheckCircle className="w-5 h-5 text-emerald-500" /> Fully Insured Freight</div>
        </div>
      </div>
    </div>
  );
}
