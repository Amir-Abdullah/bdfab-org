'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
import { UploadCloud, FileSpreadsheet, Settings, BadgeDollarSign, Info, Cpu, CheckCircle, Flame, ArrowRight, ShieldAlert } from 'lucide-react';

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

export default function CustomPrintUploadPage() {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);

  // File states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Slicing analysis simulation
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState('');
  const [analysisDone, setAnalysisDone] = useState(false);

  // Configuration states
  const [material, setMaterial] = useState(MATERIAL_OPTIONS[0]);
  const [color, setColor] = useState(COLORS[0].name);
  const [infill, setInfill] = useState(20); // infill percentage (10-100)
  const [resolution, setResolution] = useState(RESOLUTIONS[1]);
  const [requireSupports, setRequireSupports] = useState(true);

  // Drag over handlers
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
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (selectedFile: File) => {
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    const validExtensions = ['stl', 'obj', 'step', '3mf'];
    if (!ext || !validExtensions.includes(ext)) {
      alert('Unsupported file extension. Please select an STL, OBJ, STEP, or 3MF file.');
      return;
    }
    
    // Check file size limit: 50MB (checklist requirement)
    const limitBytes = 50 * 1024 * 1024;
    if (selectedFile.size > limitBytes) {
      alert('Standard uploads are limited to 50MB maximum payload.');
      return;
    }

    setFile(selectedFile);
    startAnalysis(selectedFile);
  };

  const startAnalysis = (selectedFile: File) => {
    setAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisDone(false);

    const statuses = [
      'Scanning CAD mesh geometries...',
      'Analyzing intersecting volumetric normals...',
      'Positioning digital support elements...',
      'Synthesizing estimated density weight factors...',
    ];

    let currentStep = 0;
    setAnalysisStatus(statuses[0]);

    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        const next = prev + 5;
        if (next % 25 === 0 && currentStep < statuses.length - 1) {
          currentStep += 1;
          setAnalysisStatus(statuses[currentStep]);
        }
        if (next >= 100) {
          clearInterval(interval);
          setAnalysisDone(true);
          setAnalyzing(false);
          
          const fileId = `file-${Math.floor(Math.random() * 90000) + 10000}`;
          const sizeMb = (selectedFile.size / (1024 * 1024)).toFixed(2);
          router.push(`/custom-print/configure/${fileId}?name=${encodeURIComponent(selectedFile.name)}&size=${sizeMb}`);
          
          return 100;
        }
        return next;
      });
    }, 120);
  };

  // Pricing math formulas
  const computeEstWeightAndCost = () => {
    if (!file) return { weightGrams: 0, costBdt: 0 };

    // Deterministic simulation weight based on file name letters and parameters
    const baseWeight = (file.name.length * 2.8) + (file.size % 45);
    const infillVolumeMultiplier = 0.3 + (infill / 100) * 0.7; // 10% infill = 0.37 volume, 100% infill = 1.0 volume
    const supportMultiplier = requireSupports ? 1.15 : 1.0;
    
    // Calculated material weight in grams
    const weightGrams = Math.round(baseWeight * infillVolumeMultiplier * material.density * supportMultiplier * 10) / 10;
    
    // Price math
    const materialCost = weightGrams * material.rate;
    const baseSlicingFee = 200; // Flat startup fee for nozzle heating & print bed prep
    const resolutionMarkup = resolution.factor; // finer detailing takes much longer printer run times
    
    const costBdt = Math.round((baseSlicingFee + materialCost) * resolutionMarkup);

    return { weightGrams, costBdt };
  };

  const { weightGrams, costBdt } = computeEstWeightAndCost();

  const handleAddToCart = () => {
    if (!file) return;

    addToCart({
      productId: 'custom-3d-print',
      variantId: `${material.id}-${color}-${infill}%`,
      name: `Mfg Scribe: ${file.name}`,
      imageUrl: 'https://picsum.photos/seed/slicing/400/400',
      price: costBdt,
      quantity: 1,
    });

    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-[#FFF7F0] py-12 px-4 sm:px-6 lg:px-8 text-[#5C3B28]">
      <div className="max-w-5xl mx-auto">
        
        {/* Banner Headers */}
        <div className="mb-10 text-center">
          <h1 className="font-poppins font-black text-3xl sm:text-4xl tracking-tight bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] bg-clip-text text-transparent">
            Custom Manufacturing & Slicing Lab
          </h1>
          <p className="text-sm text-gray-500 mt-2 font-sans">
            Prepare, analyze, and instantly quote your volumetric files for custom localized FDM/SLA execution.
          </p>
        </div>

        {/* STEP 1: Drag or Drop File */}
        {!file && (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer transition-all border-3 border-dashed rounded-3xl p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto bg-white min-h-[300px] ${
              dragActive
                ? 'border-[#FF7A3D] bg-orange-50/20'
                : 'border-[#F5E6D3] hover:border-[#FF7A3D]/60'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".stl,.obj,.step,.3mf"
              className="hidden"
            />
            <div className="p-4 bg-[#FFF7F0] text-[#FF7A3D] rounded-full mb-4">
              <UploadCloud className="w-10 h-10 animate-bounce" />
            </div>
            <h3 className="font-poppins font-bold text-lg">Click to Upload or Drag CAD Files</h3>
            <p className="text-xs text-gray-400 mt-1 font-sans">
              Accepted: .stl, .obj, .step, or .3mf formats (limit 100MB)
            </p>
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              <span className="text-[10px] font-bold text-[#8B5E3C] bg-orange-100/50 px-2.5 py-1 rounded-md">PLA</span>
              <span className="text-[10px] font-bold text-[#8B5E3C] bg-orange-100/50 px-2.5 py-1 rounded-md">PETG</span>
              <span className="text-[10px] font-bold text-[#8B5E3C] bg-orange-100/50 px-2.5 py-1 rounded-md">Resin</span>
            </div>
          </div>
        )}

        {/* ANALYST LOOPS */}
        {analyzing && (
          <div className="max-w-xl mx-auto bg-white border border-[#F5E6D3] rounded-3xl p-8 shadow-sm text-center">
            <h4 className="font-poppins font-extrabold text-base text-[#5C3B28] mb-4">CAD Parser Initializing</h4>
            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden mb-3">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${analysisProgress}%` }}
                className="h-full bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D]"
              />
            </div>
            <p className="text-xs font-bold text-[#FF7A3D] tracking-wide animate-pulse">{analysisStatus}</p>
            <p className="text-2xs text-gray-400 font-bold mt-1">{analysisProgress}% Complete</p>
          </div>
        )}

        {/* STEP 2 & 3: WIZARD CONFIGS */}
        {file && !analyzing && analysisDone && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Setting Configuration Controls */}
            <div className="lg:col-span-7 bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-sm space-y-6">
              
              {/* File properties */}
              <div className="flex items-center justify-between p-4 bg-[#FFF7F0] border border-[#F5E6D3] rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#F5E6D3] rounded-xl text-[#8B5E3C]">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-poppins font-bold text-sm text-[#5C3B28] truncate max-w-[240px]">{file.name}</h4>
                    <p className="text-3xs text-gray-400 font-bold">{(file.size / (1024 * 1024)).toFixed(2)} MB • Volume calculations confirmed</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setAnalysisDone(false);
                  }}
                  className="text-xs font-bold text-[#FF4D6D] hover:underline"
                >
                  Replace Job
                </button>
              </div>

              {/* Material Dropdown Option */}
              <div>
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Cpu className="w-4 h-4 text-[#FF7A3D]" /> 3D Filament / Liquid Material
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

              {/* Color Tones Picker */}
              <div>
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Flame className="w-4 h-4 text-[#FF7A3D]" /> Color Pigmentation
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COLORS.map((col) => (
                    <button
                      key={col.name}
                      onClick={() => setColor(col.name)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-xs text-[#5C3B28] font-semibold font-sans hover:bg-[#FFF7F0] ${
                        color === col.name
                          ? 'border-[#FF7A3D] bg-[#FFF7F0] ring-1 ring-[#FF7A3D]/40'
                          : 'border-[#F5E6D3] bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#FFF7F0] shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span className="truncate">{col.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Infill Stepper */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider flex items-center gap-1">
                    <Settings className="w-4 h-4 text-[#FF7A3D]" /> Model Infill Density
                  </label>
                  <span className="text-xs font-bold text-[#FF7A3D] font-mono">{infill}% Density</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={10}
                  value={infill}
                  onChange={(e) => setInfill(parseInt(e.target.value))}
                  className="w-full accent-[#FF7A3D] py-2 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase">
                  <span>10% (Ultra-light)</span>
                  <span>40% (Structural)</span>
                  <span>100% (Solid Core)</span>
                </div>
              </div>

              {/* Layer Heights Resolutions */}
              <div>
                <label className="block text-xs font-extrabold text-[#8B5E3C] uppercase tracking-wider mb-2 flex items-center gap-1">
                  Slicing Precision / Nozzle Heights
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {RESOLUTIONS.map((res) => (
                    <div
                      key={res.id}
                      onClick={() => setResolution(res)}
                      className={`cursor-pointer rounded-xl p-3 border-2 flex flex-col justify-between transition-all ${
                        resolution.id === res.id
                          ? 'border-[#FF7A3D] bg-orange-50/20'
                          : 'border-[#F5E6D3] hover:border-[#FF7A3D]/40 bg-white'
                      }`}
                    >
                      <div>
                        <span className="block font-poppins font-bold text-xs text-[#5C3B28]">{res.label}</span>
                        <span className="text-4xs text-gray-400 mt-0.5 block">{res.timing}</span>
                      </div>
                      <span className="text-3xs text-gray-400 font-bold block mt-1">Multiplier: {res.factor}x</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Support Checkbox */}
              <div className="flex items-center justify-between p-3.5 bg-[#FFF7F0] rounded-xl border border-[#F5E6D3]">
                <div>
                  <span className="text-xs font-bold text-[#5C3B28] block">Generate Supports Structuring</span>
                  <span className="text-3xs text-gray-400 mt-0.5 block">Needed for overhanging sections above 45° slopes.</span>
                </div>
                <input
                  type="checkbox"
                  checked={requireSupports}
                  onChange={(e) => setRequireSupports(e.target.checked)}
                  className="w-5 h-5 rounded accent-[#FF7A3D] cursor-pointer"
                />
              </div>

            </div>

            {/* Step 3: Interactive Quote Summary Card */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#F5E6D3] rounded-3xl p-6 shadow-sm sticky top-24">
                
                <h3 className="font-poppins font-bold text-base text-[#5C3B28] mb-4 flex items-center gap-1.5">
                  <BadgeDollarSign className="w-5 h-5 text-[#FF7A3D]" /> Manufacturing Cost Estimate
                </h3>

                <div className="space-y-4 pb-4 border-b border-[#FFF7F0]">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-bold uppercase tracking-wider">Est. Weight mass</span>
                    <span className="text-[#5C3B28] font-extrabold font-mono">{weightGrams} grams</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-bold uppercase tracking-wider">Estimated Material Cost</span>
                    <span className="text-[#5C3B28] font-bold font-mono">{(weightGrams * material.rate).toFixed(1)} BDT</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-bold uppercase tracking-wider">Flat Slicing Bed Fee</span>
                    <span className="text-[#5C3B28] font-bold font-mono">200.0 BDT</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400 font-bold uppercase tracking-wider">Resolution multiplier</span>
                    <span className="text-emerald-500 font-extrabold font-mono">{resolution.factor}x</span>
                  </div>
                </div>

                <div className="flex justify-between items-center py-5">
                  <span className="text-sm font-black text-[#5C3B28] uppercase tracking-wide">Dynamic Quote</span>
                  <span className="text-2xl font-black text-[#FF7A3D] font-mono">{costBdt.toFixed(2)} BDT</span>
                </div>

                {/* Confirm quote CTA button */}
                <button
                  onClick={handleAddToCart}
                  className="w-full py-4 text-white font-bold rounded-full text-center flex items-center justify-center space-x-2 transition-all hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #8B5E3C, #FF7A3D)' }}
                >
                  <span>Approve & Place in Cart</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <div className="bg-[#FFF7F0] border border-[#F5E6D3] p-3.5 rounded-xl flex items-start gap-2.5 mt-5">
                  <Info className="w-4.5 h-4.5 text-orange-500 shrink-0 mt-0.5" />
                  <p className="text-3xs text-gray-500 font-sans leading-relaxed">
                    By approving the quote, we format your customized slicer parameters into our direct local cart schema, allowing secure integration with standard payment processors and freight schedules.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
