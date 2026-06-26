'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
import { 
  Settings, 
  Cpu, 
  Flame, 
  Layers, 
  Sparkles, 
  Clock, 
  ArrowRight, 
  FileText, 
  BadgeDollarSign, 
  Check 
} from 'lucide-react';
import axios from 'axios';

const MATERIAL_OPTIONS = [
  { id: 'PLA', name: 'PLA (Polylactic Acid)', rate: 4.0, density: 1.24, description: 'Biodegradable starch base. High ease of print, standard models.' },
  { id: 'ABS', name: 'ABS Thermoplastic', rate: 6.0, density: 1.04, description: 'High hardness and impact proofing. Toughened parts.' },
  { id: 'PETG', name: 'PETG Polyester', rate: 8.0, density: 1.27, description: 'Strong structural parts. Water-tight, chemically sound.' },
  { id: 'RESIN', name: 'SLA Photo Resin', rate: 12.0, density: 1.15, description: 'Ultra high-definition liquid resin. Miniature detail accuracy.' },
  { id: 'NYLON', name: 'Nylon Carbon Fiber', rate: 15.0, density: 1.52, description: 'Extremely strong. Light weight structural engineering molds.' },
];

const COLORS = [
  { name: 'Cosmic Black', hex: '#1C1917' },
  { name: 'Snowflake White', hex: '#FAFAF9' },
  { name: 'Flare Orange', hex: '#FF7A3D' },
  { name: 'Forest Green', hex: '#166534' },
  { name: 'Ruby Red', hex: '#DC2626' },
  { name: 'Liquid Amber', hex: '#D97706' },
];

const RESOLUTIONS = [
  { id: 'DRAFT', label: 'Draft (0.28mm)', factor: 0.8, timing: 'Rapid speed' },
  { id: 'STANDARD', label: 'Standard (0.20mm)', factor: 1.0, timing: 'Balanced' },
  { id: 'FINE', label: 'Fine (0.12mm)', factor: 1.4, timing: 'Detailed (Slower)' },
];

export default function ConfigurePrintPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = useParams();

  const fileName = searchParams.get('name') || 'gearbox_casing.stl';
  const fileSizeMb = parseFloat(searchParams.get('size') || '8.4');

  const [material, setMaterial] = useState(MATERIAL_OPTIONS[0]);
  const [color, setColor] = useState(COLORS[0].name);
  const [infill, setInfill] = useState(20);
  const [resolution, setResolution] = useState(RESOLUTIONS[1]);
  const [quantity, setQuantity] = useState(1);
  const [priority, setPriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCreateQuotation = async () => {
    setSubmitting(true);
    try {
      const payload = {
        fileName,
        fileSizeMb,
        material: material.name,
        color,
        resolution: resolution.label,
        infill: `${infill}% Density`,
        quantity,
        priority,
        specialInstructions,
      };

      const res = await axios.post('/api/v1/quotations', payload);
      if (res.data?.success && res.data.data) {
        router.push(`/custom-print/quote/${res.data.data.id}`);
      } else {
        router.push('/dashboard/quotes');
      }
    } catch (err) {
      console.error('Error creating quotation:', err);
      router.push('/dashboard/quotes');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF8F5] py-12 px-4 sm:px-6 lg:px-8 text-[#5C3B28]">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div>
          <h1 className="font-poppins font-black text-3xl tracking-tight text-[#5C3B28]">Configure Slicing Parameters</h1>
          <p className="text-xs text-gray-400 mt-1 font-sans">Adjust mechanical factors, volume parameters, and filament core densities for file: <span className="text-[#FF7A3D] font-mono font-bold">{fileName}</span></p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Panel */}
          <div className="lg:col-span-8 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs space-y-6">
            
            {/* File specs */}
            <div className="flex items-center gap-3 p-4 bg-[#FFF7F0] border border-[#F5E6D3] rounded-2xl">
              <div className="p-3 bg-[#F5E6D3] rounded-xl text-[#8B5E3C]">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-poppins font-bold text-sm text-[#5C3B28]">{fileName}</h4>
                <p className="text-3xs text-gray-400 font-bold font-mono">Size: {fileSizeMb} MB • Calibration matches FDM printers</p>
              </div>
            </div>

            {/* Material selector */}
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1">
                <Cpu className="w-4 h-4 text-[#FF7A3D]" /> Material Polymer Type
              </label>
              <div className="grid grid-cols-1 gap-2">
                {MATERIAL_OPTIONS.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setMaterial(opt)}
                    className={`cursor-pointer rounded-xl p-3.5 border-2 flex flex-col transition-all ${
                      material.id === opt.id
                        ? 'border-[#FF7A3D] bg-orange-50/20'
                        : 'border-[#F5E6D3] hover:border-[#FF7A3D]/40 bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-poppins font-bold text-xs text-[#5C3B28]">{opt.name}</span>
                      <span className="text-[10px] bg-[#8B5E3C]/20 text-[#8B5E3C] font-mono font-bold px-2 py-0.5 rounded-full">
                        {opt.rate.toFixed(1)} BDT / gram
                      </span>
                    </div>
                    <span className="text-3xs text-gray-400 mt-1 font-sans">{opt.description}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Color Input */}
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-4 h-4 text-[#FF7A3D]" /> Color Saturated Tint
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {COLORS.map((col) => (
                  <button
                    key={col.name}
                    onClick={() => setColor(col.name)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-xs text-[#5C3B28] font-semibold font-sans hover:bg-[#FFF7F0] cursor-pointer ${
                      color === col.name
                        ? 'border-[#FF7A3D] bg-[#FFF7F0] ring-1 ring-[#FF7A3D]/40'
                        : 'border-[#F5E6D3] bg-white'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-gray-150 shrink-0"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span className="truncate">{col.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Infill Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1">
                  <Settings className="w-4 h-4 text-[#FF7A3D]" /> Core Infill Density
                </label>
                <span className="text-xs font-bold text-[#FF7A3D] font-mono">{infill}% Solid</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={10}
                value={infill}
                onChange={(e) => setInfill(parseInt(e.target.value))}
                className="w-full accent-[#FF7A3D] h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-3xs font-bold text-gray-400 uppercase">
                <span>10% (Visual Enclosure)</span>
                <span>40% (Structural Bracket)</span>
                <span>100% (High Stress Gear)</span>
              </div>
            </div>

            {/* Resolution Cards */}
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1">
                <Layers className="w-4 h-4 text-[#FF7A3D]" /> Layer Nozzle Resolution
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {RESOLUTIONS.map((res) => (
                  <div
                    key={res.id}
                    onClick={() => setResolution(res)}
                    className={`cursor-pointer rounded-xl p-3.5 border-2 flex flex-col justify-between transition-all ${
                      resolution.id === res.id
                        ? 'border-[#FF7A3D] bg-orange-50/20'
                        : 'border-[#F5E6D3] hover:border-[#FF7A3D]/40 bg-white'
                    }`}
                  >
                    <div>
                      <span className="block font-poppins font-bold text-xs text-[#5C3B28]">{res.label}</span>
                      <span className="text-4xs text-gray-400 mt-0.5 block">{res.timing}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stepper & Priority Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-orange-50/50">
              {/* Quantity stepper */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Item Batch Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="w-10 h-10 border border-[#F5E6D3] bg-white hover:bg-orange-50/30 rounded-xl font-bold flex items-center justify-center text-[#8B5E3C] select-none"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-mono font-extrabold text-sm text-[#5C3B28]">{quantity}</span>
                  <button
                    onClick={() => setQuantity((prev) => prev + 1)}
                    className="w-10 h-10 border border-[#F5E6D3] bg-white hover:bg-orange-50/30 rounded-xl font-bold flex items-center justify-center text-[#8B5E3C] select-none"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Priority cards */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Slicing Priority Queue</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['LOW', 'MEDIUM', 'HIGH'] as const).map((pri) => (
                    <button
                      key={pri}
                      onClick={() => setPriority(pri)}
                      className={`py-2 rounded-xl border text-3xs font-extrabold transition-all cursor-pointer ${
                        priority === pri
                          ? 'border-[#FF7A3D] bg-[#FFF7F0] text-[#FF7A3D] ring-1 ring-[#FF7A3D]/35'
                          : 'border-[#F5E6D3] bg-white text-gray-500 hover:text-[#8B5E3C]'
                      }`}
                    >
                      {pri}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Special Instructions textarea */}
            <div className="space-y-2 pt-4 border-t border-orange-50/50">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Special Fabrication Instructions</label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Please leave support markings un-sanded, print solid base margins..."
                rows={3}
                className="w-full bg-[#FFF7F0]/20 border border-[#F5E6D3] focus:border-[#FF7A3D]/60 focus:ring-0 rounded-xl px-4 py-3 text-xs outline-none transition-all font-sans"
              />
            </div>

          </div>

          {/* Pricing Quote Summary */}
          <div className="lg:col-span-4 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-xs sticky top-24 space-y-6">
            <h3 className="font-poppins font-bold text-base text-[#5C3B28] flex items-center gap-1.5 border-b border-[#FCF8F5] pb-3">
              <BadgeDollarSign className="w-5 h-5 text-[#FF7A3D]" /> Quotation Estimate
            </h3>

            <div className="space-y-3.5 text-xs pb-3 border-b border-[#FCF8F5]">
              <div className="flex justify-between">
                <span className="text-gray-405 font-bold uppercase tracking-wider text-[10px]">Mesh volume</span>
                <span className="text-[#5C3B28] font-extrabold font-mono">{fileSizeMb} MB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-405 font-bold uppercase tracking-wider text-[10px]">Polymer Rate</span>
                <span className="text-[#5C3B28] font-bold font-mono">{material.rate.toFixed(1)} BDT/g</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-405 font-bold uppercase tracking-wider text-[10px]">Priority SLA</span>
                <span className="text-[#5C3B28] font-medium font-mono">{priority}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-405 font-bold uppercase tracking-wider text-[10px]">Batch quantity</span>
                <span className="text-[#5C3B28] font-extrabold font-mono">{quantity}x</span>
              </div>
            </div>

            <div className="text-center p-3 bg-yellow-50/40 border border-yellow-101/60 rounded-2xl">
              <p className="text-[10px] text-yellow-800 leading-normal font-medium font-sans">
                Our Banani laboratory operators will assess file slice constraints and publish a finalized pricing ticket within minutes.
              </p>
            </div>

            <button
              onClick={handleCreateQuotation}
              disabled={submitting}
              className="w-full bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white font-bold text-xs py-4 px-6 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-xs"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Drafting Quote...</span>
                </>
              ) : (
                <>
                  <span>Submit for Quotation</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
