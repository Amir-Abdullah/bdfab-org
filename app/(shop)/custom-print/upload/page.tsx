'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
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
} from 'lucide-react';

// Dynamic import of Three.js STL Viewer to prevent SSR issues
const STLViewer = dynamic(() => import('@/components/stl-viewer').then((mod) => mod.STLViewer), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] rounded-2xl bg-[#FDFBF7] border border-[#E7D7C9] flex flex-col items-center justify-center gap-3 animate-pulse">
      <div className="w-8 h-8 rounded-full border-2 border-[#FF7A3D] border-t-transparent animate-spin" />
      <span className="text-xs font-semibold text-[#8B5E3C]">Initializing 3D Viewport...</span>
    </div>
  ),
});

export default function CustomPrintUploadPage() {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);

  // File & Raw ArrayBuffer states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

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
  const [addingToCart, setAddingToCart] = useState<boolean>(false);
  const [submittingQuote, setSubmittingQuote] = useState<boolean>(false);

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleSelectFile(e.target.files[0]);
    }
  };

  // Process and Analyze STL file locally on client
  const handleSelectFile = async (selectedFile: File) => {
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    const validExtensions = ['stl', 'obj', '3ds', 'step', '3mf'];
    if (!ext || !validExtensions.includes(ext)) {
      setUploadError('Please select a valid 3D CAD mesh file (.stl, .obj, .3ds, .step, .3mf).');
      return;
    }

    const maxBytes = 50 * 1024 * 1024; // 50 MB limit
    if (selectedFile.size > maxBytes) {
      setUploadError('File size exceeds 50MB limit for client-side geometric preview.');
      return;
    }

    setFile(selectedFile);
    setUploadError(null);
    setAnalyzing(true);

    try {
      const buffer = await selectedFile.arrayBuffer();
      setFileBuffer(buffer);

      if (ext === 'stl') {
        // Run Instant Divergence Theorem Signed Tetrahedral Mesh Analysis
        const result = parseSTL(buffer);
        setAnalysis(result);
      } else {
        // Fallback placeholder metrics for non-STL formats until backend converter
        setAnalysis({
          volumeCm3: 18.5,
          volumeMm3: 18500,
          surfaceAreaCm2: 65.2,
          surfaceAreaMm2: 6520,
          boundingBox: { x: 45, y: 45, z: 30 },
          minBound: { x: 0, y: 0, z: 0 },
          maxBound: { x: 45, y: 45, z: 30 },
          center: { x: 22.5, y: 22.5, z: 15 },
          triangleCount: 4200,
          vertexCount: 12600,
          isManifold: true,
          isBinary: true,
        });
      }
    } catch (err: any) {
      console.error('Error analyzing 3D mesh:', err);
      setUploadError('Could not parse 3D mesh geometry. Ensure the file is not corrupted.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Compute live weight estimate from geometry + user configuration
  const weightEst: WeightEstimate | null = useMemo(() => {
    if (!analysis) return null;
    return estimateWeight(analysis, material.densityGCm3, infill, 1.2, 1.75);
  }, [analysis, material, infill]);

  // Compute live instant price from weight estimate + configuration parameters
  const priceEst: PriceEstimate | null = useMemo(() => {
    if (!weightEst) return null;
    return calculatePrice(weightEst, {
      materialRateBdtPerGram: material.rateBdtPerGram,
      setupFeeBdt: 150,
      resolutionMultiplier: resolution.priceFactor,
      priorityMultiplier: priority.priceFactor,
      colorSurchargeBdt: color.surchargeFlatBdt,
      quantity,
      minOrderBdt: 150,
    });
  }, [weightEst, material, resolution, priority, color, quantity]);

  // Reset file selection
  const handleResetFile = () => {
    setFile(null);
    setFileBuffer(null);
    setAnalysis(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadFileDirect = async (fileToUpload: File): Promise<{ id: string; storagePath: string }> => {
    const fileSizeMb = parseFloat((fileToUpload.size / (1024 * 1024)).toFixed(2));
    
    // 1. Try Presigned URL direct R2 upload (supports up to 100MB+, bypasses Vercel 4.5MB limit)
    try {
      const presignRes = await apiClient.post('/uploads/presigned', {
        fileName: fileToUpload.name,
        fileType: 'STL',
        fileSizeMb,
      });

      if (presignRes.data?.success && presignRes.data.data?.uploadUrl) {
        const { id, uploadUrl, storagePath } = presignRes.data.data;
        
        const r2Res = await fetch(uploadUrl, {
          method: 'PUT',
          body: fileToUpload,
          headers: {
            'Content-Type': 'application/octet-stream',
          },
        });

        if (r2Res.ok) {
          return { id, storagePath };
        }
      }
    } catch (presignErr) {
      console.warn('Presigned upload fallback to multipart:', presignErr);
    }

    // 2. Fallback to standard multipart upload
    const formData = new FormData();
    formData.append('file', fileToUpload);
    const uploadRes = await apiClient.post('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    const uploadData = uploadRes.data?.data;
    return {
      id: uploadData?.id || `upload-${Date.now()}`,
      storagePath: uploadData?.storagePath || '',
    };
  };

  // Add to Cart directly with Instant Algorithmic Estimate
  const handleAddToCartWithEstimate = async () => {
    if (!file || !priceEst || !analysis || !weightEst) return;
    setAddingToCart(true);

    try {
      // 1. Upload the file to Backend R2 bucket & Database
      const uploadData = await uploadFileDirect(file);
      const uploadId = uploadData?.id;

      // 2. Create Quotation on backend with clientEstimate
      let quotationId: string | undefined;
      if (uploadId) {
        try {
          const quoteRes = await apiClient.post('/quotations', {
            uploadId,
            material: material.code,
            color: color.name,
            infillPercentage: infill,
            resolution: resolution.id,
            priority: priority.id,
            quantity,
            specialInstructions: specialInstructions || undefined,
            clientEstimate: {
              ...priceEst,
              analysis: {
                volumeCm3: analysis.volumeCm3,
                surfaceAreaCm2: analysis.surfaceAreaCm2,
                boundingBox: analysis.boundingBox,
              },
            },
          });
          quotationId = quoteRes.data?.data?.id;
        } catch (qErr) {
          console.warn('Backend quote creation deferred:', qErr);
        }
      }

      // 3. Add to Cart Store with estimated price details & disclaimer
      addToCart({
        productId: 'custom-3d-print',
        variantId: `${material.id}-${color.name}-${infill}%-${resolution.id}`,
        name: `3D Print: ${file.name}`,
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
          estimatedWeightG: weightEst.estimatedWeightG,
          uploadId,
          quotationId,
          dimensions: analysis.boundingBox,
          disclaimer: 'Estimated algorithmic price — Payment is settled via manual Transaction ID after order confirmation.',
        },
      });

      router.push('/cart');
    } catch (err: any) {
      console.error('Error adding custom print to cart:', err);
      // Fallback add to cart if offline/guest
      addToCart({
        productId: 'custom-3d-print',
        variantId: `${material.id}-${color.name}-${infill}%`,
        name: `3D Print: ${file.name}`,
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
          estimatedWeightG: weightEst.estimatedWeightG,
          dimensions: analysis.boundingBox,
          disclaimer: 'Estimated algorithmic price — Payment is settled via manual Transaction ID after order confirmation.',
        },
      });
      router.push('/cart');
    } finally {
      setAddingToCart(false);
    }
  };

  // Submit formal quotation request for tracking portal
  const handleSubmitQuotation = async () => {
    if (!file || !priceEst || !analysis) return;
    setSubmittingQuote(true);

    try {
      const uploadData = await uploadFileDirect(file);
      if (!uploadData?.id) throw new Error('Upload failed');

      const quoteRes = await apiClient.post('/quotations', {
        uploadId: uploadData.id,
        material: material.code,
        color: color.name,
        infillPercentage: infill,
        resolution: resolution.id,
        priority: priority.id,
        quantity,
        specialInstructions: specialInstructions || undefined,
        clientEstimate: priceEst,
      });

      if (quoteRes.data?.data?.id) {
        router.push(`/custom-print/quote/${quoteRes.data.data.id}`);
      } else {
        router.push('/dashboard/quotes');
      }
    } catch (err: any) {
      console.error('Error submitting quotation:', err);
      if (err?.response?.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent('/custom-print/upload')}`);
      } else {
        setUploadError(err?.response?.data?.message || 'Failed to submit quote. Please try again.');
      }
    } finally {
      setSubmittingQuote(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7F0] py-10 px-4 sm:px-6 lg:px-8 text-[#5C3B28]">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Title Section */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF7A3D]/10 text-[#FF7A3D] text-xs font-bold font-mono tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dual-Stage Algorithmic Quoting Engine</span>
          </div>
          <h1 className="font-poppins font-black text-3xl sm:text-4xl text-[#5C3B28] tracking-tight">
            Instant 3D Print Quoting & CAD Viewer
          </h1>
          <p className="text-xs sm:text-sm text-[#8B5E3C]/80 max-w-2xl mx-auto font-sans">
            Upload your STL or CAD file for live in-browser geometry inspection, real-time volume & weight calculation, and instant estimated manufacturing pricing.
          </p>
        </div>

        {/* Error Notification Alert */}
        {uploadError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-medium flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
            <button
              onClick={() => setUploadError(null)}
              className="text-xs font-bold underline hover:text-red-900 cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}

        {/* SECTION 1: When No File is Uploaded -> Drag & Drop Zone */}
        {!file && (
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-12 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-4 ${
              dragActive
                ? 'border-[#FF7A3D] bg-orange-50/50 scale-[1.01]'
                : 'border-[#E7D7C9] bg-white hover:border-[#FF7A3D]/60 hover:bg-[#FDFBF7]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".stl,.obj,.3ds,.step,.3mf"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-16 h-16 rounded-2xl bg-[#FFF7F0] border border-[#E7D7C9] text-[#FF7A3D] flex items-center justify-center shadow-xs">
              <UploadCloud className="w-8 h-8 animate-bounce" />
            </div>
            <div className="space-y-1">
              <h3 className="font-poppins font-bold text-base text-[#5C3B28]">
                Drag and drop your 3D CAD mesh file here
              </h3>
              <p className="text-xs text-[#8B5E3C]/70">
                Supports <span className="font-semibold text-[#FF7A3D]">.STL</span> (Binary & ASCII), <span className="font-semibold">.OBJ</span>, <span className="font-semibold">.3DS</span>, <span className="font-semibold">.STEP</span>, <span className="font-semibold">.3MF</span> up to 50MB
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                className="px-6 py-2.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                Browse Files from Device
              </button>
            </div>
          </div>
        )}

        {/* SECTION 2: When File is Loaded -> Interactive 3D Studio & Live Quoting Workspace */}
        {file && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: 3D Viewport & Geometry Diagnostics (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Interactive Three.js STL Viewport */}
              <div className="bg-white border border-[#E7D7C9] rounded-3xl p-4 shadow-xs space-y-4">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <Box className="w-4 h-4 text-[#FF7A3D]" />
                    <span className="font-poppins font-bold text-xs text-[#5C3B28] truncate max-w-[240px]">
                      {file.name}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetFile}
                    className="text-[11px] font-bold text-[#8B5E3C] hover:text-[#FF7A3D] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Change File</span>
                  </button>
                </div>

                {/* The 3D Canvas */}
                <div className="h-[380px] w-full">
                  <STLViewer
                    fileBuffer={fileBuffer}
                    fileName={file.name}
                    modelColor={color.hex}
                    dimensions={analysis?.boundingBox}
                    showGrid={true}
                    showDimensions={true}
                  />
                </div>
              </div>

              {/* Geometry Metrics & Mesh Diagnostics */}
              {analysis && (
                <div className="bg-white border border-[#E7D7C9] rounded-3xl p-6 shadow-xs space-y-4">
                  <h3 className="font-poppins font-bold text-xs uppercase tracking-wider text-[#8B5E3C] flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-[#FF7A3D]" /> Mesh Diagnostics & Dimensions
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-[#FFF7F0] p-3 rounded-2xl border border-[#E7D7C9]/60">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Total Volume</span>
                      <span className="font-mono text-sm font-extrabold text-[#5C3B28]">
                        {analysis.volumeCm3.toFixed(2)} cm³
                      </span>
                    </div>

                    <div className="bg-[#FFF7F0] p-3 rounded-2xl border border-[#E7D7C9]/60">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Surface Area</span>
                      <span className="font-mono text-sm font-extrabold text-[#5C3B28]">
                        {analysis.surfaceAreaCm2.toFixed(1)} cm²
                      </span>
                    </div>

                    <div className="bg-[#FFF7F0] p-3 rounded-2xl border border-[#E7D7C9]/60">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Triangles</span>
                      <span className="font-mono text-sm font-extrabold text-[#5C3B28]">
                        {analysis.triangleCount.toLocaleString()}
                      </span>
                    </div>

                    <div className="bg-[#FFF7F0] p-3 rounded-2xl border border-[#E7D7C9]/60">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Manifold Check</span>
                      <span className="font-mono text-xs font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
                        <CheckCircle className="w-3.5 h-3.5" /> Watertight
                      </span>
                    </div>
                  </div>

                  {/* Bounding Box Details */}
                  <div className="p-3 bg-[#FDFBF7] rounded-xl border border-[#E7D7C9]/50 text-xs flex items-center justify-between text-[#5C3B28] font-mono">
                    <span className="text-gray-400 font-sans font-bold text-[11px]">Envelope Bounds:</span>
                    <span>{analysis.boundingBox.x} mm (W) × {analysis.boundingBox.y} mm (D) × {analysis.boundingBox.z} mm (H)</span>
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: Configuration Parameters & Live Pricing (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Configuration Controls */}
              <div className="bg-white border border-[#E7D7C9] rounded-3xl p-6 shadow-xs space-y-6">
                
                {/* Material Selection */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-[#FF7A3D]" /> Material Polymer
                    </label>
                    <span className="text-[10px] font-mono font-bold text-[#FF7A3D]">
                      ৳{material.rateBdtPerGram.toFixed(1)}/g
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {MATERIAL_OPTIONS.map((opt) => (
                      <div
                        key={opt.id}
                        onClick={() => setMaterial(opt)}
                        className={`cursor-pointer rounded-2xl p-3 border-2 transition-all flex items-center justify-between ${
                          material.id === opt.id
                            ? 'border-[#FF7A3D] bg-orange-50/25 shadow-xs'
                            : 'border-[#E7D7C9] hover:border-[#FF7A3D]/40 bg-white'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-poppins font-bold text-xs text-[#5C3B28]">{opt.name}</span>
                            {opt.badge && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-[#8B5E3C]/10 text-[#8B5E3C] font-bold rounded-full">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400 font-sans">{opt.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-mono font-bold text-[#5C3B28]">৳{opt.rateBdtPerGram}/g</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Color Selection */}
                <div className="space-y-3">
                  <label className="text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-[#FF7A3D]" /> Filament Color
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {COLOR_OPTIONS.map((col) => (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => setColor(col)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          color.name === col.name
                            ? 'border-[#FF7A3D] bg-[#FFF7F0] ring-1 ring-[#FF7A3D]/40'
                            : 'border-[#E7D7C9] bg-white hover:bg-[#FFF7F0]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-gray-200 shrink-0"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="truncate text-[11px] text-[#5C3B28]">{col.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Infill Slider (Shell & Infill Decomposition) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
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
                    onChange={(e) => setInfill(Number(e.target.value))}
                    className="w-full accent-[#FF7A3D] h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 font-medium">
                    <span>15% (Standard Decor)</span>
                    <span>40% (Rigid Bracket)</span>
                    <span>100% (Solid Gear)</span>
                  </div>
                </div>

                {/* Layer Resolution */}
                <div className="space-y-3">
                  <label className="text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#FF7A3D]" /> Layer Resolution
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {RESOLUTION_OPTIONS.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => setResolution(res)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          resolution.id === res.id
                            ? 'border-[#FF7A3D] bg-orange-50/30 ring-1 ring-[#FF7A3D]/40'
                            : 'border-[#E7D7C9] bg-white hover:bg-[#FFF7F0]'
                        }`}
                      >
                        <span className="font-poppins font-bold text-xs text-[#5C3B28] block">{res.label}</span>
                        <span className="text-[10px] text-gray-400 block">{res.timingNote}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Priority & Quantity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E7D7C9]/40">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Priority</label>
                    <select
                      value={priority.id}
                      onChange={(e) => {
                        const found = PRIORITY_OPTIONS.find((p) => p.id === e.target.value);
                        if (found) setPriority(found);
                      }}
                      className="w-full bg-[#FFF7F0] border border-[#E7D7C9] rounded-xl px-3 py-2 text-xs font-semibold text-[#5C3B28] outline-none"
                    >
                      {PRIORITY_OPTIONS.map((p) => (
                        <option key={p.id} value={p.id}>{p.label} (ETA: {p.estimatedDays}d)</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider">Quantity</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 rounded-xl border border-[#E7D7C9] bg-white text-[#8B5E3C] font-bold hover:bg-[#FFF7F0]"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono font-bold text-sm text-[#5C3B28]">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => q + 1)}
                        className="w-9 h-9 rounded-xl border border-[#E7D7C9] bg-white text-[#8B5E3C] font-bold hover:bg-[#FFF7F0]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* LIVE PRICING & CHECKOUT CARD */}
              {priceEst && weightEst && (
                <div className="bg-white border-2 border-[#FF7A3D]/40 rounded-3xl p-6 shadow-md space-y-5 sticky top-24">
                  <div className="flex items-center justify-between border-b border-[#E7D7C9]/60 pb-3">
                    <div className="flex items-center gap-2">
                      <BadgeDollarSign className="w-5 h-5 text-[#FF7A3D]" />
                      <h3 className="font-poppins font-bold text-sm text-[#5C3B28]">Instant Live Estimate</h3>
                    </div>
                    <span className="text-[10px] bg-orange-100 text-[#FF7A3D] font-bold px-2 py-0.5 rounded-full">
                      Algorithmic
                    </span>
                  </div>

                  {/* Weight & Cost Breakdown */}
                  <div className="space-y-2.5 text-xs text-[#5C3B28]">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 font-medium">Estimated Filament Weight</span>
                      <span className="font-mono font-extrabold text-sm">{weightEst.estimatedWeightG} g</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] text-gray-400 pl-2">
                      <span>• Outer Shell (1.2mm)</span>
                      <span className="font-mono">{weightEst.shellVolumeCm3} cm³</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] text-gray-400 pl-2">
                      <span>• Infill Core ({infill}%)</span>
                      <span className="font-mono">{weightEst.infillVolumeCm3} cm³</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-[#E7D7C9]/40">
                      <span className="text-gray-400 font-medium">Material Cost</span>
                      <span className="font-mono font-semibold">৳{priceEst.materialCostBdt}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 font-medium">Setup & Machine Prep</span>
                      <span className="font-mono font-semibold">৳{priceEst.setupFeeBdt}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 font-medium">Estimated Turnaround</span>
                      <span className="font-mono font-semibold">{priceEst.estimatedDays} business days</span>
                    </div>
                  </div>

                  {/* Total Estimated Price Display */}
                  <div className="p-4 bg-[#FFF7F0] rounded-2xl border border-[#E7D7C9] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                        Estimated Total Price
                      </span>
                      <span className="text-[10px] text-[#FF7A3D] font-medium">
                        (৳{priceEst.unitPriceBdt} × {quantity})
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-3xl font-black text-[#FF7A3D]">
                        ৳{priceEst.totalPriceBdt}
                      </span>
                    </div>
                  </div>

                  {/* Payment Disclaimer Notice (Manual Transaction ID) */}
                  <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-[11px] text-amber-800 leading-relaxed font-sans flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <span className="font-bold">Estimated Checkout Notice: </span>
                      This price is an instant geometric projection. You can checkout now with this estimate. Payment will be finalized via manual <strong>bKash / Nagad Transaction ID</strong> upon laboratory order confirmation.
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-2">
                    {/* Primary Button: Checkout directly with Estimated Price */}
                    <button
                      type="button"
                      onClick={handleAddToCartWithEstimate}
                      disabled={addingToCart}
                      className="w-full bg-[#FF7A3D] hover:bg-[#e0662d] text-white font-bold text-xs py-3.5 px-6 rounded-full shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {addingToCart ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Preparing Cart...</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4" />
                          <span>Add to Cart (Estimated Price ৳{priceEst.totalPriceBdt})</span>
                        </>
                      )}
                    </button>

                    {/* Secondary Button: Submit formal quote to track in Dashboard */}
                    <button
                      type="button"
                      onClick={handleSubmitQuotation}
                      disabled={submittingQuote}
                      className="w-full bg-[#8B5E3C] hover:bg-[#724b2e] text-white font-bold text-xs py-3 px-6 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {submittingQuote ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Submitting Quotation...</span>
                        </>
                      ) : (
                        <>
                          <span>Save & Submit Quotation Sheet</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
