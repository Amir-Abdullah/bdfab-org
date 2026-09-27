'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  Check,
  ShoppingCart,
  Info,
  Scale,
} from 'lucide-react';
import apiClient from '@/lib/api-client';
import {
  MATERIAL_OPTIONS,
  RESOLUTION_OPTIONS,
  PRIORITY_OPTIONS,
  COLOR_OPTIONS,
  calculatePrice,
  PriceEstimate,
  MaterialOption,
  ResolutionOption,
  PriorityOption,
  ColorOption,
} from '@/lib/stl-pricing';

export default function ConfigurePrintPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = useParams();

  const fileName = searchParams.get('name') || 'custom_model.stl';
  const fileSizeMb = parseFloat(searchParams.get('size') || '5.2');

  const addToCart = useCartStore((state) => state.addToCart);

  // Configuration options
  const [material, setMaterial] = useState<MaterialOption>(MATERIAL_OPTIONS[0]);
  const [color, setColor] = useState<ColorOption>(COLOR_OPTIONS[0]);
  const [infill, setInfill] = useState<number>(20);
  const [resolution, setResolution] = useState<ResolutionOption>(RESOLUTION_OPTIONS[1]);
  const [quantity, setQuantity] = useState<number>(1);
  const [priority, setPriority] = useState<PriorityOption>(PRIORITY_OPTIONS[0]);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [addingCart, setAddingCart] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Approximate weight calculation based on size & infill
  const estimatedWeightG = useMemo(() => {
    const baseGrams = Math.max(12, fileSizeMb * 4.5);
    const infillFactor = 0.35 + (infill / 100) * 0.65;
    return Number((baseGrams * infillFactor * (material.densityGCm3 / 1.24)).toFixed(1));
  }, [fileSizeMb, infill, material]);

  // Compute live price estimate
  const priceEst: PriceEstimate = useMemo(() => {
    return calculatePrice(
      {
        shellVolumeCm3: Number((estimatedWeightG * 0.35 / material.densityGCm3).toFixed(2)),
        infillVolumeCm3: Number((estimatedWeightG * 0.65 / material.densityGCm3).toFixed(2)),
        totalPrintVolumeCm3: Number((estimatedWeightG / material.densityGCm3).toFixed(2)),
        estimatedWeightG,
        weightRangeG: { min: estimatedWeightG * 0.85, max: estimatedWeightG * 1.15 },
        filamentLengthMm: Math.round((estimatedWeightG * 1000) / 2.4),
        densityGCm3: material.densityGCm3,
        infillRatio: infill / 100,
        wallThicknessMm: 1.2,
      },
      {
        materialRateBdtPerGram: material.rateBdtPerGram,
        setupFeeBdt: 150,
        resolutionMultiplier: resolution.priceFactor,
        priorityMultiplier: priority.priceFactor,
        colorSurchargeBdt: color.surchargeFlatBdt,
        quantity,
        minOrderBdt: 150,
      }
    );
  }, [estimatedWeightG, material, resolution, priority, color, quantity, infill]);

  // Submit quotation to backend
  const handleCreateQuotation = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        uploadId: id as string,
        material: material.code,
        color: color.name,
        resolution: resolution.id,
        infillPercentage: Number(infill),
        quantity: Number(quantity),
        priority: priority.id,
        specialInstructions: specialInstructions || undefined,
        clientEstimate: priceEst,
      };

      const res = await apiClient.post('/quotations', payload);
      if (res.data?.success && res.data.data?.id) {
        router.push(`/custom-print/quote/${res.data.data.id}`);
      } else {
        router.push('/dashboard/quotes');
      }
    } catch (err: any) {
      console.error('Error creating quotation:', err?.response?.data || err);
      if (err?.response?.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      } else {
        const msg = err?.response?.data?.error?.message || err?.response?.data?.message || 'Failed to submit quote request';
        setErrorMsg(typeof msg === 'string' ? msg : JSON.stringify(msg));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Direct checkout with estimated price
  const handleAddToCart = () => {
    addToCart({
      productId: 'custom-3d-print',
      variantId: `${material.id}-${color.name}-${infill}%-${resolution.id}`,
      name: `3D Print: ${fileName}`,
      imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
      price: priceEst.totalPriceBdt,
      quantity,
      isCustomPrint: true,
      isEstimated: true,
      customPrintDetails: {
        material: material.name,
        color: color.name,
        infill,
        resolution: resolution.label,
        estimatedWeightG,
        uploadId: id as string,
        disclaimer: 'Estimated algorithmic price — Payment is settled via manual Transaction ID after order confirmation.',
      },
    });

    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-[#FFF7F0] py-12 px-4 sm:px-6 lg:px-8 text-[#5C3B28]">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF7A3D]/10 text-[#FF7A3D] text-xs font-bold font-mono tracking-wide mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CAD Slicing Matrix</span>
          </div>
          <h1 className="font-poppins font-black text-3xl tracking-tight text-[#5C3B28]">
            Configure Slicing Parameters
          </h1>
          <p className="text-xs text-[#8B5E3C]/80 mt-1 font-sans">
            Adjust polymer factors, layer heights, and infill cores for model: <span className="text-[#FF7A3D] font-mono font-bold">{fileName}</span>
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Panel */}
          <div className="lg:col-span-8 bg-white border border-[#E7D7C9] rounded-3xl p-6 shadow-xs space-y-6">
            
            {/* File specs banner */}
            <div className="flex items-center gap-3 p-4 bg-[#FFF7F0] border border-[#E7D7C9] rounded-2xl">
              <div className="p-3 bg-white rounded-xl text-[#8B5E3C] shadow-xs">
                <FileText className="w-6 h-6 text-[#FF7A3D]" />
              </div>
              <div className="space-y-0.5">
                <h4 className="font-poppins font-bold text-sm text-[#5C3B28]">{fileName}</h4>
                <p className="text-[11px] text-gray-400 font-mono">Size: {fileSizeMb} MB • Est. Weight: ~{estimatedWeightG}g</p>
              </div>
            </div>

            {/* Material selector */}
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-[#FF7A3D]" /> Material Polymer Type
              </label>
              <div className="grid grid-cols-1 gap-2">
                {MATERIAL_OPTIONS.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setMaterial(opt)}
                    className={`cursor-pointer rounded-2xl p-3.5 border-2 flex flex-col transition-all ${
                      material.id === opt.id
                        ? 'border-[#FF7A3D] bg-orange-50/25 shadow-xs'
                        : 'border-[#E7D7C9] hover:border-[#FF7A3D]/40 bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-poppins font-bold text-xs text-[#5C3B28]">{opt.name}</span>
                        {opt.badge && (
                          <span className="text-[9px] bg-[#8B5E3C]/10 text-[#8B5E3C] font-bold px-1.5 py-0.5 rounded-full">
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] bg-[#8B5E3C]/15 text-[#8B5E3C] font-mono font-bold px-2 py-0.5 rounded-full">
                        ৳{opt.rateBdtPerGram.toFixed(1)} / gram
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-400 mt-1 font-sans">{opt.description}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Color Input */}
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#FF7A3D]" /> Filament Color Tint
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COLOR_OPTIONS.map((col) => (
                  <button
                    key={col.name}
                    type="button"
                    onClick={() => setColor(col)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-xs font-semibold cursor-pointer ${
                      color.name === col.name
                        ? 'border-[#FF7A3D] bg-[#FFF7F0] ring-1 ring-[#FF7A3D]/40 text-[#5C3B28]'
                        : 'border-[#E7D7C9] bg-white text-gray-600 hover:bg-[#FFF7F0]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-gray-200 shrink-0"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span className="truncate text-[11px]">{col.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Infill Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-[#FF7A3D]" /> Core Infill Density
                </label>
                <span className="text-xs font-bold text-[#FF7A3D] font-mono">{infill}% Solid</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={infill}
                onChange={(e) => setInfill(parseInt(e.target.value))}
                className="w-full accent-[#FF7A3D] h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase">
                <span>10% (Visual Enclosure)</span>
                <span>40% (Structural Bracket)</span>
                <span>100% (Solid Gear)</span>
              </div>
            </div>

            {/* Resolution Cards */}
            <div className="space-y-3">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#FF7A3D]" /> Layer Nozzle Resolution
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RESOLUTION_OPTIONS.map((res) => (
                  <div
                    key={res.id}
                    onClick={() => setResolution(res)}
                    className={`cursor-pointer rounded-2xl p-3 border-2 flex flex-col justify-between transition-all ${
                      resolution.id === res.id
                        ? 'border-[#FF7A3D] bg-orange-50/25 shadow-xs'
                        : 'border-[#E7D7C9] hover:border-[#FF7A3D]/40 bg-white'
                    }`}
                  >
                    <div>
                      <span className="block font-poppins font-bold text-xs text-[#5C3B28]">{res.label}</span>
                      <span className="text-[10px] text-gray-400 mt-0.5 block">{res.timingNote}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quantity and Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E7D7C9]/50">
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Item Batch Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="w-10 h-10 border border-[#E7D7C9] bg-white hover:bg-[#FFF7F0] rounded-xl font-bold flex items-center justify-center text-[#8B5E3C] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-mono font-extrabold text-sm text-[#5C3B28]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => prev + 1)}
                    className="w-10 h-10 border border-[#E7D7C9] bg-white hover:bg-[#FFF7F0] rounded-xl font-bold flex items-center justify-center text-[#8B5E3C] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Priority Turnaround</label>
                <div className="grid grid-cols-3 gap-2">
                  {PRIORITY_OPTIONS.map((pri) => (
                    <button
                      key={pri.id}
                      type="button"
                      onClick={() => setPriority(pri)}
                      className={`py-2 rounded-xl border text-[11px] font-extrabold transition-all cursor-pointer ${
                        priority.id === pri.id
                          ? 'border-[#FF7A3D] bg-[#FFF7F0] text-[#FF7A3D] ring-1 ring-[#FF7A3D]/35'
                          : 'border-[#E7D7C9] bg-white text-gray-500 hover:text-[#8B5E3C]'
                      }`}
                    >
                      {pri.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Special Instructions */}
            <div className="space-y-2 pt-4 border-t border-[#E7D7C9]/50">
              <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Special Fabrication Instructions</label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Please sand perimeter seams, increase bottom solid wall layers..."
                rows={3}
                className="w-full bg-[#FFF7F0]/40 border border-[#E7D7C9] focus:border-[#FF7A3D] rounded-2xl px-4 py-3 text-xs outline-none transition-all font-sans"
              />
            </div>

          </div>

          {/* Pricing Summary Card */}
          <div className="lg:col-span-4 bg-white border border-[#E7D7C9] rounded-3xl p-6 shadow-xs sticky top-24 space-y-6">
            <h3 className="font-poppins font-bold text-base text-[#5C3B28] flex items-center gap-1.5 border-b border-[#E7D7C9]/60 pb-3">
              <BadgeDollarSign className="w-5 h-5 text-[#FF7A3D]" /> Live Estimate Breakdown
            </h3>

            <div className="space-y-3 text-xs pb-3 border-b border-[#E7D7C9]/60">
              <div className="flex justify-between">
                <span className="text-gray-400 font-medium">Estimated Weight</span>
                <span className="text-[#5C3B28] font-bold font-mono">{estimatedWeightG}g</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-medium">Material Cost</span>
                <span className="text-[#5C3B28] font-bold font-mono">৳{priceEst.materialCostBdt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-medium">Setup & Calibration</span>
                <span className="text-[#5C3B28] font-bold font-mono">৳{priceEst.setupFeeBdt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-medium">Turnaround ETA</span>
                <span className="text-[#5C3B28] font-bold font-mono">{priceEst.estimatedDays} Days</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E7D7C9]/40">
                <span className="text-gray-400 font-bold">Estimated Total</span>
                <span className="text-[#FF7A3D] font-mono text-xl font-black">৳{priceEst.totalPriceBdt}</span>
              </div>
            </div>

            {/* Manual Payment Notice */}
            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-[10px] text-amber-800 leading-relaxed font-sans flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>
                You can checkout with this estimate now. Payment will be finalized via manual <strong>bKash / Nagad Transaction ID</strong> once confirmed.
              </span>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={addingCart}
                className="w-full bg-[#FF7A3D] hover:bg-[#e0662d] text-white font-bold text-xs py-3.5 px-6 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart (৳{priceEst.totalPriceBdt})</span>
              </button>

              <button
                type="button"
                onClick={handleCreateQuotation}
                disabled={submitting}
                className="w-full bg-[#8B5E3C] hover:bg-[#724b2e] text-white font-bold text-xs py-3 px-6 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving Quote...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Formal Quote</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
