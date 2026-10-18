'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import apiClient from '@/lib/api-client';
import {
  parseSTL,
  estimateWeight,
  STLAnalysis,
  WeightEstimate,
} from '@/lib/stl-parser';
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
import {
  UploadCloud,
  Layers,
  Cpu,
  Flame,
  Settings,
  BadgeDollarSign,
  Info,
  CheckCircle,
  ArrowRight,
  ShieldAlert,
  Box,
  Scale,
  Clock,
  Sparkles,
  RotateCcw,
  ShoppingCart,
  Check,
  AlertCircle,
  FileCheck2,
} from 'lucide-react';

// Dynamic import of Three.js STL Viewer
const STLViewer = dynamic(() => import('@/components/stl-viewer').then((mod) => mod.STLViewer), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] bg-[var(--bg-surface-warm)] border-3 border-[var(--border-main)] flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin" />
      <span className="text-xs font-pixel uppercase text-[#FF7A3D]">Loading 3D Engine...</span>
    </div>
  ),
});

// Sample STL Generators for instant interactive play
function createCubeSTL(size = 20): ArrayBuffer {
  const s = size / 2;
  const buffer = new ArrayBuffer(80 + 4 + 12 * 50);
  const view = new DataView(buffer);
  view.setUint32(80, 12, true);

  const faces = [
    [[-s,-s, s], [ s,-s, s], [ s, s, s]],
    [[-s,-s, s], [ s, s, s], [-s, s, s]],
    [[ s,-s,-s], [-s,-s,-s], [-s, s,-s]],
    [[ s,-s,-s], [-s, s,-s], [ s, s,-s]],
    [[-s, s, s], [ s, s, s], [ s, s,-s]],
    [[-s, s, s], [ s, s,-s], [-s, s,-s]],
    [[-s,-s,-s], [ s,-s,-s], [ s,-s, s]],
    [[-s,-s,-s], [ s,-s, s], [-s,-s, s]],
    [[ s,-s, s], [ s,-s,-s], [ s, s,-s]],
    [[ s,-s, s], [ s, s,-s], [ s, s, s]],
    [[-s,-s,-s], [-s,-s, s], [-s, s, s]],
    [[-s,-s,-s], [-s, s, s], [-s, s,-s]]
  ];

  let offset = 84;
  for (const tri of faces) {
    view.setFloat32(offset, 0, true);
    view.setFloat32(offset + 4, 0, true);
    view.setFloat32(offset + 8, 0, true);
    for (let v = 0; v < 3; v++) {
      view.setFloat32(offset + 12 + v * 12, tri[v][0], true);
      view.setFloat32(offset + 12 + v * 12 + 4, tri[v][1], true);
      view.setFloat32(offset + 12 + v * 12 + 8, tri[v][2], true);
    }
    view.setUint16(offset + 48, 0, true);
    offset += 50;
  }
  return buffer;
}

function createPyramidSTL(base = 24, height = 20): ArrayBuffer {
  const b = base / 2;
  const buffer = new ArrayBuffer(80 + 4 + 6 * 50);
  const view = new DataView(buffer);
  view.setUint32(80, 6, true);

  const faces = [
    // Base 2 triangles
    [[-b, -b, 0], [ b, -b, 0], [ b,  b, 0]],
    [[-b, -b, 0], [ b,  b, 0], [-b,  b, 0]],
    // 4 sides to apex
    [[-b, -b, 0], [ b, -b, 0], [ 0,  0, height]],
    [[ b, -b, 0], [ b,  b, 0], [ 0,  0, height]],
    [[ b,  b, 0], [-b,  b, 0], [ 0,  0, height]],
    [[-b,  b, 0], [-b, -b, 0], [ 0,  0, height]],
  ];

  let offset = 84;
  for (const tri of faces) {
    view.setFloat32(offset, 0, true);
    view.setFloat32(offset + 4, 0, true);
    view.setFloat32(offset + 8, 0, true);
    for (let v = 0; v < 3; v++) {
      view.setFloat32(offset + 12 + v * 12, tri[v][0], true);
      view.setFloat32(offset + 12 + v * 12 + 4, tri[v][1], true);
      view.setFloat32(offset + 12 + v * 12 + 8, tri[v][2], true);
    }
    view.setUint16(offset + 48, 0, true);
    offset += 50;
  }
  return buffer;
}

const SAMPLE_MODELS = [
  { id: 'cube', name: '20mm Calibration Cube', gen: () => createCubeSTL(20) },
  { id: 'pyramid', name: 'Benchmark Wedge', gen: () => createPyramidSTL(24, 20) },
  { id: 'cube-large', name: '35mm Precision Block', gen: () => createCubeSTL(35) },
];

export default function CustomPrintWizardPage() {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);
  const user = useAuthStore((state) => state.user);

  // File & Model state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [modelName, setModelName] = useState<string>('20mm Calibration Cube');
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [selectedSample, setSelectedSample] = useState<string>('cube');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [userUploadedFile, setUserUploadedFile] = useState<File | null>(null);

  // Client-Side Geometry Analysis States
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<STLAnalysis | null>(null);

  // Configuration Parameters
  const [material, setMaterial] = useState<MaterialOption>(MATERIAL_OPTIONS[0]);
  const [color, setColor] = useState<ColorOption>(COLOR_OPTIONS[0]);
  const [infill, setInfill] = useState<number>(20);
  const [resolution, setResolution] = useState<ResolutionOption>(RESOLUTION_OPTIONS[1]);
  const [priority, setPriority] = useState<PriorityOption>(PRIORITY_OPTIONS[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');

  // Cart & Submission Action States
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Load initial sample model on mount
  useEffect(() => {
    const defaultBuf = createCubeSTL(20);
    setFileBuffer(defaultBuf);
    const parsed = parseSTL(defaultBuf);
    setAnalysis(parsed);
  }, []);

  // Handle switching sample models
  const handleSelectSample = (sampleId: string) => {
    setSelectedSample(sampleId);
    setUserUploadedFile(null);
    setUploadError(null);
    const sample = SAMPLE_MODELS.find((s) => s.id === sampleId);
    if (sample) {
      setModelName(sample.name);
      const buf = sample.gen();
      setFileBuffer(buf);
      setAnalyzing(true);
      setTimeout(() => {
        const parsed = parseSTL(buf);
        setAnalysis(parsed);
        setAnalyzing(false);
      }, 50);
    }
  };

  // Process uploaded STL
  const processUploadedFile = (uploadedFile: File) => {
    const ext = uploadedFile.name.split('.').pop()?.toLowerCase();
    if (ext !== 'stl') {
      setUploadError('Please select a standard .STL 3D geometry file.');
      return;
    }

    setUploadError(null);
    setUserUploadedFile(uploadedFile);
    setModelName(uploadedFile.name);
    setSelectedSample('custom');
    setAnalyzing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = e.target?.result as ArrayBuffer;
      if (buffer) {
        setFileBuffer(buffer);
        try {
          const parsed = parseSTL(buffer);
          setAnalysis(parsed);
        } catch (err: any) {
          setUploadError(err.message || 'Failed to parse STL geometry.');
        } finally {
          setAnalyzing(false);
        }
      }
    };
    reader.onerror = () => {
      setUploadError('Failed to read file from disk.');
      setAnalyzing(false);
    };
    reader.readAsArrayBuffer(uploadedFile);
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  // Weight Calculation
  const weightEst: WeightEstimate | null = useMemo(() => {
    if (!analysis) return null;
    return estimateWeight(analysis, material.densityGCm3, infill / 100);
  }, [analysis, material, infill]);

  // Price Calculation
  const priceEst: PriceEstimate | null = useMemo(() => {
    if (!weightEst) return null;
    return calculatePrice(weightEst, {
      materialRateBdtPerGram: material.rateBdtPerGram,
      setupFeeBdt: 120,
      resolutionMultiplier: resolution.priceFactor,
      priorityMultiplier: priority.priceFactor,
      colorSurchargeBdt: color.surchargeFlatBdt,
      finishSurchargeBdt: 0,
      quantity,
      minOrderBdt: 200,
    });
  }, [weightEst, material, resolution, priority, color, quantity]);

  // Add to cart directly
  const handleAddToCart = () => {
    if (!priceEst) return;

    addToCart({
      productId: 'custom-3d-print',
      name: `Custom 3D Print: ${modelName}`,
      imageUrl: 'https://picsum.photos/seed/bdfab-stl/400/400',
      price: priceEst.unitPriceBdt,
      quantity,
      isCustomPrint: true,
      isEstimated: true,
      customPrintDetails: {
        material: material.name,
        color: color.name,
      },
    });

    setActionSuccess('Added custom 3D print configuration to your cart!');
    setTimeout(() => setActionSuccess(null), 3500);
  };

  // Submit official quote request
  const handleRequestQuote = async () => {
    setSubmitting(true);
    try {
      let uploadId = 'sample-cube';

      // If user uploaded a physical file, upload it to storage
      if (userUploadedFile) {
        const formData = new FormData();
        formData.append('file', userUploadedFile);
        formData.append('userId', user?.id || 'guest');
        const uploadRes = await apiClient.post('/uploads', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (uploadRes.data?.data?.id) {
          uploadId = uploadRes.data.data.id;
        }
      }

      // Submit quotation
      const quotePayload = {
        uploadId,
        userId: user?.id || null,
        material: material.code,
        color: color.name,
        infillPercentage: infill,
        resolution: resolution.id.toUpperCase(),
        priority: priority.id.toUpperCase(),
        quantity,
        specialInstructions,
        clientEstimate: {
          unitPriceBdt: priceEst?.unitPriceBdt,
          totalPriceBdt: priceEst?.totalPriceBdt,
          estimatedWeightG: weightEst?.estimatedWeightG,
          estimatedDays: priority.estimatedDays,
          materialCostBdt: priceEst?.materialCostBdt,
          setupFeeBdt: priceEst?.setupFeeBdt,
        },
      };

      const quoteRes = await apiClient.post('/quotations', quotePayload);

      if (quoteRes.data?.success) {
        setActionSuccess('Formal quote request registered! Directing to dashboard...');
        setTimeout(() => {
          router.push(user ? '/dashboard/quotes' : '/cart');
        }, 1500);
      }
    } catch (err: any) {
      // Fallback: If network issue or unauthenticated, add to cart
      handleAddToCart();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      
      {/* Hero Header - Concise, Playground-First */}
      <div className="border-b-3 border-[var(--border-main)] bg-[var(--bg-surface)] py-6 sm:py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#FFB84D] text-[#1C1410] border-2 border-[var(--border-main)] text-[10px] font-pixel font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#FF7A3D]" />
              <span>3D Slicing & Instant Pricing Studio</span>
            </div>
            <h1 className="font-pixel font-bold text-2xl sm:text-4xl text-[var(--text-primary)] uppercase tracking-tight">
              Interactive <span className="text-[#FF7A3D]">Pricing Wizard</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-sans max-w-xl mt-1">
              Select a test model or drop your own CAD STL file. Real-time mesh volume calculation, material toggles, and live BDT quotation.
            </p>
          </div>

          {/* Preset Sample Quick Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-pixel uppercase text-[var(--text-muted)] w-full sm:w-auto">Play With Samples:</span>
            {SAMPLE_MODELS.map((sample) => (
              <button
                key={sample.id}
                onClick={() => handleSelectSample(sample.id)}
                className={`px-3 py-1.5 text-xs font-bold font-sans border-2 transition-all cursor-pointer ${
                  selectedSample === sample.id
                    ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)]'
                    : 'bg-[var(--bg-surface-warm)] text-[var(--text-primary)] border-[var(--border-soft)] hover:border-[#FF7A3D]'
                }`}
              >
                {sample.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Studio Interactive Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        
        {actionSuccess && (
          <div className="pixel-box p-4 bg-emerald-500/15 border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-6 flex items-center gap-2 animate-[fadeIn_0.2s_ease-out]">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {uploadError && (
          <div className="pixel-box p-4 bg-rose-500/15 border-2 border-rose-500 text-rose-600 dark:text-rose-400 text-xs font-bold mb-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* LEFT COLUMN: 3D Viewport & Upload Target (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* 3D Canvas Box */}
            <div className="pixel-box bg-[var(--bg-surface)] p-3 sm:p-4 border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] relative">
              <div className="flex items-center justify-between mb-2 pb-2 border-b-2 border-[var(--border-soft)]">
                <div className="flex items-center gap-2">
                  <Box className="w-4 h-4 text-[#FF7A3D]" />
                  <span className="font-pixel font-bold text-xs uppercase truncate max-w-[200px] sm:max-w-xs text-[var(--text-primary)]">
                    {modelName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {analysis?.isBinary && (
                    <span className="text-[9px] font-mono font-bold bg-[#1C1410] text-[#00E5FF] px-1.5 py-0.5 border border-[#00E5FF]/40">
                      BINARY STL
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-[var(--text-muted)] font-bold">
                    {analysis ? `${analysis.triangleCount.toLocaleString()} Triangles` : 'Analyzing...'}
                  </span>
                </div>
              </div>

              {/* Three.js Viewer Canvas */}
              <div className="relative w-full h-[360px] sm:h-[420px] bg-[#140E0A] border-2 border-[var(--border-main)] overflow-hidden">
                <STLViewer
                  fileBuffer={fileBuffer}
                  fileName={modelName}
                  modelColor={color.hex}
                  autoRotate={true}
                  showGrid={true}
                  showDimensions={true}
                  dimensions={analysis?.boundingBox}
                />
              </div>

              {/* Real-time Dimensions & Geometry Telemetry Bar */}
              {analysis && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t-2 border-[var(--border-soft)] text-center">
                  <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)]">
                    <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Bounding Box</span>
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)]">
                      {analysis.boundingBox.x.toFixed(1)} × {analysis.boundingBox.y.toFixed(1)} × {analysis.boundingBox.z.toFixed(1)} mm
                    </span>
                  </div>
                  <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)]">
                    <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Exact Volume</span>
                    <span className="text-xs font-mono font-bold text-[#FF7A3D]">
                      {analysis.volumeCm3.toFixed(2)} cm³
                    </span>
                  </div>
                  <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)]">
                    <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Est. Print Weight</span>
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ~{weightEst?.estimatedWeightG || 0} g
                    </span>
                  </div>
                  <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)]">
                    <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Surface Area</span>
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)]">
                      {analysis.surfaceAreaCm2.toFixed(1)} cm²
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Upload Dropzone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-4 border-2 border-dashed transition-all cursor-pointer flex items-center justify-between gap-4 ${
                dragActive
                  ? 'border-[#FF7A3D] bg-orange-500/10'
                  : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:border-[#FF7A3D]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FFB84D] text-[#1C1410] border-2 border-[var(--border-main)] flex items-center justify-center shrink-0">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[var(--text-primary)]">Want to test your own file?</h4>
                  <p className="text-[11px] text-[var(--text-muted)] font-sans">
                    Drag & drop or browse .STL (Max 100MB)
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="pixel-btn px-3 py-1.5 text-xs font-bold shrink-0 pointer-events-none"
              >
                Upload STL
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".stl"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    processUploadedFile(e.target.files[0]);
                  }
                }}
              />
            </div>

          </div>

          {/* RIGHT COLUMN: Configuration Slicing Controls & Price Engine (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            <div className="pixel-box bg-[var(--bg-surface)] p-5 border-3 border-[var(--border-main)] shadow-[4px_4px_0px_var(--shadow-color)] space-y-5">
              
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-soft)]">
                <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[#FF7A3D]" />
                  <span>Slicing Parameters</span>
                </h3>
                <span className="text-[10px] font-mono text-[var(--text-muted)] font-bold">Interactive Mode</span>
              </div>

              {/* 1. Material Selector */}
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-2">
                  1. Print Material
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {MATERIAL_OPTIONS.map((mat) => {
                    const isSelected = material.id === mat.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => setMaterial(mat)}
                        className={`p-2.5 text-left border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FF7A3D] text-white border-[var(--border-main)] shadow-[2px_2px_0px_var(--shadow-color)]'
                            : 'bg-[var(--bg-surface-warm)] text-[var(--text-primary)] border-[var(--border-soft)] hover:border-[#FF7A3D]'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="font-bold text-xs">{mat.name}</span>
                          {mat.badge && (
                            <span className="text-[8px] font-bold px-1 py-0.2 bg-[#1C1410] text-[#FFB84D]">
                              {mat.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] opacity-80 block font-mono">৳{mat.rateBdtPerGram}/g</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Infill Density Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                    2. Infill Density
                  </label>
                  <span className="text-xs font-mono font-bold text-[#FF7A3D]">{infill}% Solid</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={infill}
                  onChange={(e) => setInfill(Number(e.target.value))}
                  className="w-full accent-[#FF7A3D] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono mt-1">
                  <span>10% (Draft)</span>
                  <span>20% (Standard)</span>
                  <span>50% (Rigid)</span>
                  <span>100% (Solid)</span>
                </div>
              </div>

              {/* 3. Layer Resolution */}
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-2">
                  3. Layer Resolution
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {RESOLUTION_OPTIONS.map((res) => {
                    const isSelected = resolution.id === res.id;
                    return (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => setResolution(res)}
                        className={`p-2 text-left border-2 text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFB84D] text-[#1C1410] border-[var(--border-main)] font-bold shadow-[2px_2px_0px_var(--shadow-color)]'
                            : 'bg-[var(--bg-surface-warm)] text-[var(--text-primary)] border-[var(--border-soft)] hover:border-[#FF7A3D]'
                        }`}
                      >
                        <div className="font-bold">{res.label}</div>
                        <span className="text-[10px] text-[var(--text-muted)] block">{res.layerHeightMm}mm layers</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Color Palette */}
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-2">
                  4. Filament Color: <span className="text-[#FF7A3D]">{color.name}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((col) => {
                    const isSelected = color.name === col.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => setColor(col)}
                        title={col.name}
                        className={`w-7 h-7 border-2 transition-transform cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'border-[#FF7A3D] scale-110 shadow-[2px_2px_0px_#FF7A3D]'
                            : 'border-[var(--border-main)] hover:scale-105'
                        }`}
                        style={{ backgroundColor: col.hex }}
                      >
                        {isSelected && <Check className={`w-3.5 h-3.5 ${col.hex === '#FFFFFF' || col.hex === '#F0F0F0' ? 'text-black' : 'text-white'}`} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Quantity & Turnaround */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t-2 border-[var(--border-soft)]">
                <div>
                  <label className="block text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                    Quantity
                  </label>
                  <div className="flex items-center border-2 border-[var(--border-main)] bg-[var(--bg-surface-warm)]">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1 font-bold text-sm hover:bg-[#FF7A3D] hover:text-white transition-colors"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center font-mono font-bold text-xs">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-1 font-bold text-sm hover:bg-[#FF7A3D] hover:text-white transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                    Priority
                  </label>
                  <select
                    value={priority.id}
                    onChange={(e) => {
                      const p = PRIORITY_OPTIONS.find((opt) => opt.id === e.target.value);
                      if (p) setPriority(p);
                    }}
                    className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] text-xs font-bold p-1.5 focus:outline-none"
                  >
                    {PRIORITY_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} ({p.estimatedDays}d)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* LIVE PRICING BREAKDOWN CARD */}
              <div className="p-4 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[var(--text-muted)]">Material Cost ({weightEst?.estimatedWeightG || 0}g):</span>
                  <span className="font-mono font-bold">৳ {priceEst?.materialCostBdt.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[var(--text-muted)]">Setup & Machine Calibration:</span>
                  <span className="font-mono font-bold">৳ {priceEst?.setupFeeBdt.toLocaleString()}</span>
                </div>
                {quantity > 1 && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--text-muted)]">Units:</span>
                    <span className="font-mono font-bold">× {quantity}</span>
                  </div>
                )}
                <div className="pt-2 border-t-2 border-[var(--border-main)] flex justify-between items-baseline">
                  <div>
                    <span className="text-[10px] font-pixel uppercase text-[#FF7A3D] block">Instant Estimate</span>
                    <span className="text-xl sm:text-2xl font-bold font-mono text-[var(--text-primary)]">
                      ৳ {priceEst?.totalPriceBdt.toLocaleString()} <span className="text-xs font-sans font-normal text-[var(--text-muted)]">BDT</span>
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    ৳{priceEst?.unitPriceBdt.toLocaleString()}/unit
                  </span>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="pixel-btn w-full py-3 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[3px_3px_0px_var(--shadow-color)]"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add To Cart (Instant Order)</span>
                </button>

                <button
                  type="button"
                  onClick={handleRequestQuote}
                  disabled={submitting}
                  className="pixel-btn-outline w-full py-2.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-[var(--bg-surface-warm)]"
                >
                  <FileCheck2 className="w-4 h-4 text-[#FF7A3D]" />
                  <span>{submitting ? 'Registering Quote...' : 'Save & Request Official Quote'}</span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
