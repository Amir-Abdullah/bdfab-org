'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Star,
  Search,
  Filter,
  CheckCircle,
  ExternalLink,
  Sparkles,
  Bot,
  RefreshCw,
  Plus,
  ArrowRight,
  TrendingUp,
  Flame,
  Check,
  ShieldCheck,
  Layers,
  Clock,
  Tag,
  AlertTriangle,
  FileBox,
  Palette,
  DollarSign,
  Cpu,
  Eye,
  Info,
  Calendar,
  Sparkle,
  Sliders,
  Maximize2,
  Package,
  ChevronRight,
  FileText,
  Scale,
  CheckCircle2,
  XCircle,
  Award,
  User
} from 'lucide-react';
import apiClient from '@/lib/api-client';

export interface ModelPlate {
  plateIndex: number;
  name: string;
  weightGrams?: number;
  estimatedHours?: number;
  predictionSeconds?: number;
  thumbnailUrl?: string;
  filaments?: Array<{ type: string; color: string; usedG?: string }>;
}

export interface ModelFileVariant {
  id: string;
  name: string;
  role: string; // e.g. "Main Profile", "Addon / Accessory", "Size Variant", "Speed Tuning"
  isDefault?: boolean;
  summary?: string;
  fileType: string;
  fileSizeBytes?: number;
  filamentWeightGrams?: number;
  estimatedPrintHours?: number;
  predictionSeconds?: number;
  nozzleDiameter?: number;
  recommendedPrinter?: string;
  needsAms?: boolean;
  colorCount?: number;
  coverUrl?: string;
  plates?: ModelPlate[];
  filaments?: Array<{ type: string; color: string; usedG?: string }>;
}

export interface FileAnalysis {
  fileName: string;
  role: string;
  weightGrams: number;
  estimatedHours: number;
  platesCount: number;
  needsAms: boolean;
  printabilityScore: number;
  costBreakdown: {
    rawMaterialBDT: number;
    machineOverheadBDT: number;
    laborSetupBDT: number;
    amsWasteBDT: number;
    totalProductionCostBDT: number;
  };
  recommendedRetailPriceBDT: number;
  projectedGrossMarginPct: number;
}

export interface ScrapedModel {
  sourceProvider: string;
  sourceModelId: string;
  title: string;
  slug: string;
  sourceAuthor: string;
  authorAvatar?: string;
  sourceUrl: string;
  sourceLicense: string;
  licenseDescription?: string;
  authorNotes?: string;
  allowCommercialUse?: boolean;
  allowDerivatives?: boolean;
  commercialLicenseUrl?: string;
  commercialTiers?: Array<{
    platform: string;
    tierName: string;
    monthlyFeeUsd?: number;
    monthlyFeeBdt?: number;
    membershipUrl: string;
    termsSummary: string;
  }>;
  enrichedLicense?: any;
  imageUrl: string;
  description: string;
  tags?: string[];
  publishDate?: string;
  filesCount?: number;
  modelFiles?: ModelFileVariant[];
  printProfile?: {
    title?: string;
    nozzleDiameter?: number;
    recommendedPrinter?: string;
    profileCount?: number;
    plateCount?: number;
    filamentWeightGrams?: number;
    estimatedPrintHours?: number;
    needsAms?: boolean;
    colorCount?: number;
    fileSizeBytes?: number;
    filaments?: Array<{ type: string; color: string; usedG?: string }>;
    plates?: ModelPlate[];
  };
  sourceStats?: {
    downloads: number;
    likes: number;
    prints?: number;
    comments?: number;
    rating: number;
    ratingCount?: number;
    licensing?: any;
  };
  agentAnalysis?: {
    agentStatus: string;
    estimatedWeightGrams: number;
    estimatedPrintHours?: number;
    plateCount?: number;
    colorCount?: number;
    needsAms?: boolean;
    totalFilesCount?: number;
    addonFilesCount?: number;
    sizeVariantsCount?: number;
    costBreakdown?: {
      rawMaterialBDT: number;
      machineOverheadBDT: number;
      laborSetupBDT: number;
      amsWasteBDT: number;
      totalProductionCostBDT: number;
    };
    projectedGrossMarginPct?: number;
    recommendedRetailPriceBDT: number;
    printabilityScore: number;
    filesAnalysis?: FileAnalysis[];
    licenseCompliance?: {
      status: string;
      badge: string;
      badgeColor?: string;
      notes: string;
      isNonCommercial: boolean;
      spdxId?: string;
      commercialPermission?: string;
      enrichedLicense?: any;
    };
    agentRecommendation: string;
  };
}

export default function AdminModelPipelinePage() {
  const [provider, setProvider] = useState<'all' | 'makerworld' | 'printables'>('all');
  const [sort, setSort] = useState<'trending' | 'most_downloaded' | 'top_rated'>('trending');
  const [query, setQuery] = useState('');
  const [models, setModels] = useState<ScrapedModel[]>([]);
  const [loading, setLoading] = useState(false);

  // URL Ingesting
  const [urlInput, setUrlInput] = useState('');
  const [urlLoading, setUrlLoading] = useState(false);

  // Publishing Dialog State
  const [selectedModel, setSelectedModel] = useState<ScrapedModel | null>(null);
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'files' | 'specs' | 'pricing' | 'license'>('files');
  const [brands, setBrands] = useState<any[]>([]);
  const [publishForm, setPublishForm] = useState({
    title: '',
    basePrice: 850,
    comparePrice: 1100,
    brandId: '',
    material: 'PLA+ Filament',
    status: 'ACTIVE',
  });
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Quick stats computed across pipeline
  const totalDownloads = models.reduce((acc, m) => acc + (m.sourceStats?.downloads || 0), 0);
  const totalPrints = models.reduce((acc, m) => acc + (m.sourceStats?.prints || 0), 0);
  const avgPrintability = models.length
    ? (models.reduce((acc, m) => acc + (m.agentAnalysis?.printabilityScore || 9.0), 0) / models.length).toFixed(1)
    : '9.4';

  useEffect(() => {
    apiClient.get('/brands')
      .then((res: any) => {
        if (res.data?.data) {
          setBrands(res.data.data);
          if (res.data.data[0]) {
            setPublishForm((prev) => ({ ...prev, brandId: res.data.data[0].id }));
          }
        }
      })
      .catch((err: any) => console.error('Failed to load brands:', err));
  }, []);

  const fetchPipeline = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/model-pipeline/search', {
        params: { provider, sort, query, limit: 12 },
      });
      if (res.data?.data) {
        setModels(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to query pipeline:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPipeline();
  }, [provider, sort]);

  const handleInspectUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setUrlLoading(true);
    try {
      const res = await apiClient.post('/admin/model-pipeline/inspect', { url: urlInput.trim() });
      if (res.data?.data) {
        setModels((prev) => [res.data.data, ...prev]);
        setUrlInput('');
      }
    } catch (err: any) {
      alert('Failed to parse URL: ' + (err.response?.data?.message || err.message));
    } finally {
      setUrlLoading(false);
    }
  };

  const openPublishModal = (m: ScrapedModel) => {
    setSelectedModel(m);
    setSelectedFileIndex(0);
    setPublishSuccess(false);
    setActiveTab('files');

    const firstFile = m.modelFiles && m.modelFiles.length > 0 ? m.modelFiles[0] : null;
    const fileAnalysis = m.agentAnalysis?.filesAnalysis && m.agentAnalysis.filesAnalysis[0];
    const recPrice = fileAnalysis?.recommendedRetailPriceBDT || m.agentAnalysis?.recommendedRetailPriceBDT || 850;

    setPublishForm({
      title: firstFile ? `${m.title} - ${firstFile.name}` : m.title,
      basePrice: recPrice,
      comparePrice: Math.round(recPrice * 1.3),
      brandId: brands[0]?.id || '',
      material: (firstFile?.needsAms || m.printProfile?.needsAms) ? 'PLA+ AMS Multicolor' : 'PLA+ Precision Filament',
      status: 'ACTIVE',
    });
  };

  // When switching files in curation modal, update current file economics and title proposal
  const handleSelectFile = (idx: number) => {
    setSelectedFileIndex(idx);
    if (!selectedModel || !selectedModel.modelFiles) return;
    const currentFile = selectedModel.modelFiles[idx];
    if (!currentFile) return;

    const fileAnalysis = selectedModel.agentAnalysis?.filesAnalysis?.[idx];
    const recPrice = fileAnalysis?.recommendedRetailPriceBDT || Math.max(Math.round(((currentFile.filamentWeightGrams || 70) * 2.6 + (currentFile.estimatedPrintHours || 2) * 55) * 2.2 + 180), 450);

    setPublishForm((prev) => ({
      ...prev,
      title: `${selectedModel.title} (${currentFile.name})`,
      basePrice: recPrice,
      comparePrice: Math.round(recPrice * 1.3),
      material: currentFile.needsAms ? 'PLA+ AMS Multicolor' : 'PLA+ Precision Filament',
    }));
  };

  const handlePublish = async () => {
    if (!selectedModel) return;
    setPublishing(true);
    try {
      const activeFile = selectedModel.modelFiles?.[selectedFileIndex];
      await apiClient.post('/admin/model-pipeline/publish', {
        title: publishForm.title,
        basePrice: Number(publishForm.basePrice),
        comparePrice: Number(publishForm.comparePrice),
        brandId: publishForm.brandId || undefined,
        material: publishForm.material,
        status: publishForm.status,
        imageUrl: activeFile?.coverUrl || selectedModel.imageUrl,
        sourceProvider: selectedModel.sourceProvider,
        sourceModelId: selectedModel.sourceModelId,
        sourceUrl: selectedModel.sourceUrl,
        sourceAuthor: selectedModel.sourceAuthor,
        sourceLicense: selectedModel.agentAnalysis?.licenseCompliance?.enrichedLicense?.license?.shortName || selectedModel.sourceLicense,
        sourceStats: {
          ...(selectedModel.sourceStats || {}),
          licensing: selectedModel.agentAnalysis?.licenseCompliance?.enrichedLicense || selectedModel.enrichedLicense,
        },
        description: activeFile?.summary ? `${activeFile.summary}\n\n${selectedModel.description}` : selectedModel.description,
      });
      setPublishSuccess(true);
      setTimeout(() => {
        setSelectedModel(null);
      }, 1500);
    } catch (err: any) {
      alert('Error publishing product: ' + (err.response?.data?.message || err.message));
    } finally {
      setPublishing(false);
    }
  };

  const currentFileVariant = selectedModel?.modelFiles?.[selectedFileIndex];
  const currentFileAnalysis = selectedModel?.agentAnalysis?.filesAnalysis?.[selectedFileIndex];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-3 border-[var(--border-main)] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="pixel-badge pixel-badge-orange uppercase text-[10px]">
              AUTONOMOUS INGESTION
            </span>
            <span className="text-[10px] font-mono text-[#2EE6A6] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> MULTI-FILE & VARIANT TELEMETRY
            </span>
          </div>
          <h1 className="font-pixel font-bold text-2xl text-[var(--text-primary)] uppercase tracking-tight mt-1">
            3D Model Sourcing Pipeline
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Discover verified models from MakerWorld & Printables with deep multi-part inspection, scaled variants, addon parts, and unit economics.
          </p>
        </div>

        <button
          onClick={fetchPipeline}
          className="pixel-btn text-xs font-bold py-2.5 px-4 self-start md:self-auto flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Pipeline</span>
        </button>
      </div>

      {/* Pipeline Analytics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="pixel-box p-3 bg-[var(--bg-surface)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Active Candidates</span>
            <span className="font-pixel text-lg text-[var(--text-primary)] font-bold">{models.length} Models</span>
          </div>
          <FileBox className="w-6 h-6 text-[#FF7A3D]" />
        </div>
        <div className="pixel-box p-3 bg-[var(--bg-surface)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Global Downloads</span>
            <span className="font-pixel text-lg text-[#FFB84D] font-bold">{totalDownloads.toLocaleString()}</span>
          </div>
          <Download className="w-6 h-6 text-[#FFB84D]" />
        </div>
        <div className="pixel-box p-3 bg-[var(--bg-surface)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Verified Makes</span>
            <span className="font-pixel text-lg text-[#2EE6A6] font-bold">{totalPrints.toLocaleString()}</span>
          </div>
          <CheckCircle className="w-6 h-6 text-[#2EE6A6]" />
        </div>
        <div className="pixel-box p-3 bg-[var(--bg-surface)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase block">Avg Printability</span>
            <span className="font-pixel text-lg text-[#2EE6A6] font-bold">{avgPrintability} / 10</span>
          </div>
          <Bot className="w-6 h-6 text-[#2EE6A6]" />
        </div>
      </div>

      {/* URL Ingestion Strip */}
      <div className="pixel-box p-4 bg-[var(--bg-surface)] border-2 border-[#FF7A3D]/40">
        <form onSubmit={handleInspectUrl} className="flex flex-col sm:flex-row gap-3 items-stretch">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Paste MakerWorld or Printables URL (e.g. makerworld.com/en/models/700000)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] py-2.5 px-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] font-mono focus:outline-none focus:border-[#FF7A3D]"
            />
          </div>
          <button
            type="submit"
            disabled={urlLoading || !urlInput.trim()}
            className="pixel-btn text-xs font-bold py-2.5 px-6 shrink-0 flex items-center justify-center gap-2"
          >
            {urlLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>Inspect Deep Files</span>
          </button>
        </form>
      </div>

      {/* Search & Provider Filter Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-[var(--bg-surface)] p-3 border-2 border-[var(--border-main)]">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-[10px] font-pixel text-[var(--text-muted)] uppercase">Source:</span>
          {(['all', 'makerworld', 'printables'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setProvider(p)}
              className={`px-3 py-1.5 text-[11px] font-pixel uppercase transition-colors ${
                provider === p
                  ? 'bg-[var(--border-main)] text-[var(--text-inverse)]'
                  : 'bg-[var(--bg-surface-warm)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-main)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchPipeline();
            }}
            className="flex items-center gap-2 flex-1 md:w-64"
          >
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search models, tags, creators..."
                className="w-full bg-[var(--bg-surface-warm)] border border-[var(--border-main)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] font-sans focus:outline-none focus:border-[#FF7A3D]"
              />
            </div>
            <button type="submit" className="pixel-btn text-[10px] py-1.5 px-3 uppercase shrink-0">
              Filter
            </button>
          </form>

          <select
            value={sort}
            onChange={(e: any) => setSort(e.target.value)}
            className="bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-xs text-[var(--text-primary)] py-1.5 px-2.5 font-pixel uppercase"
          >
            <option value="trending">🔥 Trending</option>
            <option value="most_downloaded">⬇ Most Downloaded</option>
            <option value="top_rated">⭐ Top Rated</option>
          </select>
        </div>
      </div>

      {/* Grid of Discovered Models */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#FF7A3D] animate-spin mx-auto" />
          <p className="font-pixel text-xs text-[var(--text-muted)] uppercase tracking-wider">
            Querying maker repositories & running agent geometry analysis...
          </p>
        </div>
      ) : models.length === 0 ? (
        <div className="pixel-box p-12 text-center bg-[var(--bg-surface)] space-y-3">
          <Bot className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
          <h3 className="font-pixel text-sm text-[var(--text-primary)] uppercase">No Models Found</h3>
          <p className="text-xs text-[var(--text-muted)] font-sans max-w-sm mx-auto">
            Try adjusting your search query or paste a direct MakerWorld / Printables URL in the top inspection bar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {models.map((m, idx) => {
            const filesCount = m.filesCount || (m.modelFiles ? m.modelFiles.length : 1);
            return (
              <div
                key={`${m.sourceProvider}-${m.sourceModelId}-${idx}`}
                className="pixel-box pixel-box-hover p-4 bg-[var(--bg-surface)] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Photo & Badges */}
                  <div className="relative aspect-video w-full overflow-hidden border-2 border-[var(--border-main)] bg-[var(--bg-surface-warm)]">
                    <img
                      src={m.imageUrl}
                      alt={m.title}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=800';
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 flex-wrap">
                      <span className={`pixel-badge text-[9px] uppercase ${
                        m.sourceProvider === 'MAKERWORLD' ? 'pixel-badge-orange' : 'pixel-badge-gold'
                      }`}>
                        {m.sourceProvider}
                      </span>
                      {filesCount > 1 && (
                        <span className="px-1.5 py-0.5 bg-blue-600 text-white font-mono text-[8px] font-bold rounded-xs flex items-center gap-1">
                          <Layers className="w-2.5 h-2.5" /> {filesCount} FILES/VARIANTS
                        </span>
                      )}
                      {m.printProfile?.needsAms && (
                        <span className="px-1.5 py-0.5 bg-purple-600 text-white font-mono text-[8px] font-bold rounded-xs">
                          AMS MULTICOLOR
                        </span>
                      )}
                    </div>
                    <a
                      href={m.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute top-2 right-2 p-1.5 bg-black/70 text-white hover:text-[#FF7A3D] transition-colors"
                      title="View Original Model on Platform"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Title & Creator */}
                  <div>
                    <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase line-clamp-2">
                      {m.title}
                    </h3>
                    <div className="text-[11px] font-sans text-[var(--text-muted)] mt-1.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 truncate max-w-[65%]">
                        {m.authorAvatar ? (
                          <img src={m.authorAvatar} alt={m.sourceAuthor} className="w-4 h-4 rounded-full border border-[var(--border-main)] object-cover" />
                        ) : null}
                        <span className="truncate">By: <strong className="text-[var(--text-secondary)]">{m.sourceAuthor}</strong></span>
                      </span>
                      <span className="text-[10px] text-[#2EE6A6] font-mono truncate max-w-[35%] text-right font-bold">
                        {m.sourceLicense}
                      </span>
                    </div>
                  </div>

                  {/* Files & Variant Indicator Tag */}
                  {m.modelFiles && m.modelFiles.length > 0 && (
                    <div className="bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)] text-[10px] font-mono space-y-1">
                      <div className="flex items-center justify-between text-[9px] text-[var(--text-muted)] uppercase">
                        <span className="flex items-center gap-1">
                          <Layers className="w-3 h-3 text-[#FF7A3D]" /> Included Profiles & Parts:
                        </span>
                        <strong className="text-[var(--text-primary)]">{m.modelFiles.length} Options</strong>
                      </div>
                      <div className="space-y-1">
                        {m.modelFiles.slice(0, 2).map((f, fidx) => (
                          <div key={fidx} className="flex items-center justify-between text-[10px] truncate bg-[var(--bg-surface)] px-1.5 py-0.5 border border-black/10">
                            <span className="truncate font-sans text-[var(--text-secondary)]">{f.name}</span>
                            <span className="text-[#FF7A3D] font-mono shrink-0 ml-1.5 text-[9px] font-bold">
                              ~{f.filamentWeightGrams}g ({f.plates?.length || 1}P)
                            </span>
                          </div>
                        ))}
                        {m.modelFiles.length > 2 && (
                          <span className="text-[9px] text-[#2EE6A6] block text-center pt-0.5">
                            +{m.modelFiles.length - 2} more files available in Curate mode
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Verified Hardware / Slicer Telemetry Bar */}
                  <div className="grid grid-cols-3 gap-1 bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)] text-[10px] font-mono">
                    <div className="text-center border-r border-[var(--border-main)] pr-1">
                      <span className="text-[9px] text-[var(--text-muted)] block">Mass</span>
                      <strong className="text-[var(--text-primary)]">~{m.agentAnalysis?.estimatedWeightGrams || 120}g</strong>
                    </div>
                    <div className="text-center border-r border-[var(--border-main)] px-1">
                      <span className="text-[9px] text-[var(--text-muted)] block">Time</span>
                      <strong className="text-[var(--text-primary)]">~{m.agentAnalysis?.estimatedPrintHours || 4}h</strong>
                    </div>
                    <div className="text-center pl-1">
                      <span className="text-[9px] text-[var(--text-muted)] block">Plates</span>
                      <strong className="text-[#2EE6A6]">{m.printProfile?.plateCount || 1} Plate{m.printProfile?.plateCount !== 1 ? 's' : ''}</strong>
                    </div>
                  </div>

                  {/* Stats */}
                  {m.sourceStats && (
                    <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)]">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1" title="Total Downloads">
                          <Download className="w-3 h-3 text-[#FF7A3D]" />
                          {m.sourceStats.downloads.toLocaleString()}
                        </span>
                        {m.sourceStats.prints ? (
                          <span className="flex items-center gap-1 text-[#2EE6A6]" title="Printed Community Makes">
                            <CheckCircle className="w-3 h-3 text-[#2EE6A6]" />
                            {m.sourceStats.prints.toLocaleString()}
                          </span>
                        ) : null}
                        <span className="flex items-center gap-1" title="Community Likes">
                          <Flame className="w-3 h-3 text-[#FFB84D]" />
                          {m.sourceStats.likes.toLocaleString()}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 font-bold text-[#FFB84D]">
                        <Star className="w-3 h-3 fill-[#FFB84D]" />
                        {m.sourceStats.rating}
                      </span>
                    </div>
                  )}

                  {/* Agent Economics Card */}
                  {m.agentAnalysis && (
                    <div className="p-2.5 bg-[#2EE6A6]/5 border-2 border-[#2EE6A6]/40 text-[10px] font-mono space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-[#2EE6A6] font-bold uppercase">
                          <Bot className="w-3 h-3" /> Cost vs Retail
                        </span>
                        <span className="text-[9px] font-bold text-[#2EE6A6] px-1 bg-[#2EE6A6]/10">
                          {m.agentAnalysis.projectedGrossMarginPct || 55}% MARGIN
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-0.5">
                        <span className="text-[var(--text-muted)]">
                          Cost: ৳{m.agentAnalysis.costBreakdown?.totalProductionCostBDT}
                        </span>
                        <span className="font-bold text-[#FF7A3D]">
                          Retail: ৳{m.agentAnalysis.recommendedRetailPriceBDT}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Tags preview */}
                  {m.tags && m.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {m.tags.slice(0, 3).map((t, tidx) => (
                        <span key={tidx} className="text-[9px] font-sans px-1.5 py-0.5 bg-[var(--bg-surface-warm)] text-[var(--text-muted)] border border-[var(--border-main)]">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Curate Button */}
                <button
                  onClick={() => openPublishModal(m)}
                  className="pixel-btn text-xs font-bold py-2.5 px-4 w-full flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Inspect Files & Curate</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* CURATION & MULTI-FILE INSPECTION MODAL */}
      <AnimatePresence>
        {selectedModel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="pixel-box p-6 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] max-w-4xl w-full my-8 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Top Header */}
              <div className="flex items-center justify-between border-b-2 border-[var(--border-main)] pb-3">
                <div className="flex items-center gap-2">
                  <span className="pixel-badge pixel-badge-orange uppercase text-[10px]">
                    STAGE & FABRICATE
                  </span>
                  <span className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase">
                    Curate: {selectedModel.title}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedModel(null)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] font-mono text-sm px-2"
                >
                  ✕
                </button>
              </div>

              {publishSuccess ? (
                <div className="p-12 text-center space-y-3">
                  <CheckCircle className="w-16 h-16 text-[#2EE6A6] mx-auto animate-bounce" />
                  <h3 className="font-pixel text-xl text-[var(--text-primary)] uppercase">Model Activated on BDFAB!</h3>
                  <p className="text-xs font-sans text-[var(--text-muted)] max-w-md mx-auto">
                    The 3D model file is now live in your storefront inventory with verified maker attribution, custom print pricing, and calibrated print settings.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Model Header Inspection Banner */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[var(--bg-surface-warm)] p-4 border-2 border-[var(--border-main)]">
                    <div className="relative aspect-video md:aspect-square w-full overflow-hidden border border-[var(--border-main)] bg-black/20">
                      <img
                        src={currentFileVariant?.coverUrl || selectedModel.imageUrl}
                        alt={selectedModel.title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=800';
                        }}
                        className="w-full h-full object-cover"
                      />
                      {currentFileVariant?.role && (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/80 text-[#2EE6A6] text-[9px] font-mono font-bold">
                          {currentFileVariant.role}
                        </span>
                      )}
                    </div>
                    <div className="md:col-span-2 space-y-3 flex flex-col justify-between">
                      <div>
                        <h4 className="font-pixel font-bold text-base text-[var(--text-primary)] uppercase">
                          {selectedModel.title}
                        </h4>
                        <div className="text-[11px] font-sans text-[var(--text-muted)] mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span className="flex items-center gap-1.5">
                            {selectedModel.authorAvatar ? (
                              <img src={selectedModel.authorAvatar} alt={selectedModel.sourceAuthor} className="w-4 h-4 rounded-full border border-[var(--border-main)]" />
                            ) : null}
                            <span>Creator: <strong className="text-[var(--text-primary)]">{selectedModel.sourceAuthor}</strong></span>
                          </span>
                          <span>License: <span className="font-mono text-[#2EE6A6] font-bold">{selectedModel.sourceLicense}</span></span>
                          <a
                            href={selectedModel.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#FF7A3D] hover:underline"
                          >
                            <span>Open Source Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>

                      {/* Live Community Engagement Stats */}
                      {selectedModel.sourceStats && (
                        <div className="grid grid-cols-4 gap-2 text-[10px] font-mono bg-[var(--bg-surface)] p-2.5 border border-[var(--border-main)] text-center">
                          <div>
                            <span className="text-[var(--text-muted)] block text-[9px]">Downloads</span>
                            <strong className="text-[#FF7A3D] text-xs">{selectedModel.sourceStats.downloads.toLocaleString()}</strong>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)] block text-[9px]">Likes</span>
                            <strong className="text-[#FFB84D] text-xs">{selectedModel.sourceStats.likes.toLocaleString()}</strong>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)] block text-[9px]">Prints</span>
                            <strong className="text-[#2EE6A6] text-xs">{selectedModel.sourceStats.prints?.toLocaleString() || '100+'}</strong>
                          </div>
                          <div>
                            <span className="text-[var(--text-muted)] block text-[9px]">Rating</span>
                            <strong className="text-[#FFB84D] text-xs flex items-center justify-center gap-1">
                              <Star className="w-3 h-3 fill-[#FFB84D]" />
                              {selectedModel.sourceStats.rating}
                            </strong>
                          </div>
                        </div>
                      )}

                      {/* Slicer & Geometry Badges */}
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-[var(--text-muted)]">
                        <span className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-main)]">
                          Files/Variants: <strong className="text-[#FF7A3D]">{selectedModel.modelFiles?.length || 1}</strong>
                        </span>
                        <span className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-main)]">
                          Plates: <strong className="text-[#2EE6A6]">{currentFileVariant?.plates?.length || selectedModel.printProfile?.plateCount || 1}</strong>
                        </span>
                        <span className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-main)]">
                          Nozzle: <strong className="text-[var(--text-primary)]">{currentFileVariant?.nozzleDiameter || 0.4}mm</strong>
                        </span>
                        <span className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-main)]">
                          Printer: <strong className="text-[var(--text-primary)]">{currentFileVariant?.recommendedPrinter || 'Universal FDM'}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Multi-Tab Navigation */}
                  <div className="flex border-b-2 border-[var(--border-main)] gap-2 overflow-x-auto">
                    <button
                      onClick={() => setActiveTab('files')}
                      className={`px-4 py-2 font-pixel text-xs uppercase border-b-2 transition-all whitespace-nowrap ${
                        activeTab === 'files'
                          ? 'border-[#FF7A3D] text-[#FF7A3D] font-bold'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" /> Model Files & Variants ({selectedModel.modelFiles?.length || 1})
                      </span>
                    </button>
                    <button
                      onClick={() => setActiveTab('specs')}
                      className={`px-4 py-2 font-pixel text-xs uppercase border-b-2 transition-all whitespace-nowrap ${
                        activeTab === 'specs'
                          ? 'border-[#2EE6A6] text-[#2EE6A6] font-bold'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5" /> Slicing & Plate Breakdown
                      </span>
                    </button>
                    <button
                      onClick={() => setActiveTab('pricing')}
                      className={`px-4 py-2 font-pixel text-xs uppercase border-b-2 transition-all whitespace-nowrap ${
                        activeTab === 'pricing'
                          ? 'border-[#FFB84D] text-[#FFB84D] font-bold'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5" /> File Economics & Margins
                      </span>
                    </button>
                    <button
                      onClick={() => setActiveTab('license')}
                      className={`px-4 py-2 font-pixel text-xs uppercase border-b-2 transition-all whitespace-nowrap ${
                        activeTab === 'license'
                          ? 'border-purple-400 text-purple-400 font-bold'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" /> License & Attribution
                      </span>
                    </button>
                  </div>

                  {/* TAB 0: SWITCH BETWEEN MODEL FILES & VARIANTS */}
                  {activeTab === 'files' && (
                    <div className="space-y-4 font-mono text-xs">
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span>Select a file variant below to inspect individual plates, dimensions, weight, and pricing:</span>
                        <span className="text-[#FF7A3D] font-bold font-mono">
                          Viewing File #{selectedFileIndex + 1} of {selectedModel.modelFiles?.length || 1}
                        </span>
                      </div>

                      {/* File Variants Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(selectedModel.modelFiles || []).map((file, fidx) => {
                          const isSelected = selectedFileIndex === fidx;
                          const fAnalysis = selectedModel.agentAnalysis?.filesAnalysis?.[fidx];

                          return (
                            <div
                              key={file.id || fidx}
                              onClick={() => handleSelectFile(fidx)}
                              className={`p-3.5 border-2 cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-[#FF7A3D]/10 border-[#FF7A3D] shadow-sm'
                                  : 'bg-[var(--bg-surface-warm)] border-[var(--border-main)] hover:border-[var(--text-muted)]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-pixel font-bold text-xs text-[var(--text-primary)] uppercase">
                                      {file.name}
                                    </span>
                                    {file.isDefault && (
                                      <span className="px-1.5 py-0.2 bg-[#2EE6A6]/20 text-[#2EE6A6] text-[8px] font-mono font-bold">
                                        DEFAULT
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-[#FF7A3D] font-mono font-bold block">
                                    Role: {file.role}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-xs font-bold text-[var(--text-primary)] block">
                                    ~{file.filamentWeightGrams}g
                                  </span>
                                  <span className="text-[10px] text-[var(--text-muted)]">
                                    ~{file.estimatedPrintHours}h
                                  </span>
                                </div>
                              </div>

                              {file.summary && (
                                <p className="text-[10px] text-[var(--text-secondary)] font-sans line-clamp-2 mt-2 pt-2 border-t border-[var(--border-main)]/50">
                                  {file.summary}
                                </p>
                              )}

                              <div className="mt-2.5 pt-2 border-t border-[var(--border-main)] flex items-center justify-between text-[10px]">
                                <span className="text-[var(--text-muted)]">
                                  {file.plates?.length || 1} Build Plate(s) • {file.needsAms ? 'Multicolor AMS' : 'Single Color'}
                                </span>
                                {fAnalysis && (
                                  <span className="text-[#2EE6A6] font-bold">
                                    Rec: ৳{fAnalysis.recommendedRetailPriceBDT}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Detail card of currently selected file variant */}
                      {currentFileVariant && (
                        <div className="p-4 bg-[var(--bg-surface)] border-2 border-[var(--border-main)] space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-pixel text-xs text-[var(--text-primary)] uppercase flex items-center gap-1.5">
                              <Sliders className="w-3.5 h-3.5 text-[#FF7A3D]" /> Active File Variant Configuration:
                            </span>
                            <span className="text-[#2EE6A6] font-mono text-[10px] font-bold">
                              {currentFileVariant.fileType}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono">
                            <div className="bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)]">
                              <span className="text-[var(--text-muted)] block">Mass (g)</span>
                              <strong className="text-sm">{currentFileVariant.filamentWeightGrams}g</strong>
                            </div>
                            <div className="bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)]">
                              <span className="text-[var(--text-muted)] block">Print Duration</span>
                              <strong className="text-sm">{currentFileVariant.estimatedPrintHours}h</strong>
                            </div>
                            <div className="bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)]">
                              <span className="text-[var(--text-muted)] block">Nozzle Required</span>
                              <strong className="text-sm">{currentFileVariant.nozzleDiameter}mm</strong>
                            </div>
                            <div className="bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)]">
                              <span className="text-[var(--text-muted)] block">Printer Platform</span>
                              <strong className="text-sm truncate block">{currentFileVariant.recommendedPrinter}</strong>
                            </div>
                          </div>

                          {currentFileVariant.summary && (
                            <div className="p-2.5 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-[11px] font-sans text-[var(--text-secondary)]">
                              <strong>Variant Instructions: </strong>{currentFileVariant.summary}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 1: Slicing & Plate Breakdown */}
                  {activeTab === 'specs' && (
                    <div className="space-y-4 font-mono text-xs">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-[var(--bg-surface-warm)] p-3 border border-[var(--border-main)]">
                          <span className="text-[10px] text-[var(--text-muted)] block uppercase">Active File Mass</span>
                          <span className="font-bold text-base text-[var(--text-primary)]">
                            ~{currentFileVariant?.filamentWeightGrams || selectedModel.agentAnalysis?.estimatedWeightGrams || 120}g
                          </span>
                          <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Slicer calculated</span>
                        </div>
                        <div className="bg-[var(--bg-surface-warm)] p-3 border border-[var(--border-main)]">
                          <span className="text-[10px] text-[var(--text-muted)] block uppercase">Print Duration</span>
                          <span className="font-bold text-base text-[var(--text-primary)]">
                            ~{currentFileVariant?.estimatedPrintHours || selectedModel.agentAnalysis?.estimatedPrintHours || 4}h
                          </span>
                          <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Machine runtime</span>
                        </div>
                        <div className="bg-[var(--bg-surface-warm)] p-3 border border-[var(--border-main)]">
                          <span className="text-[10px] text-[var(--text-muted)] block uppercase">Build Plates</span>
                          <span className="font-bold text-base text-[#2EE6A6]">
                            {currentFileVariant?.plates?.length || 1} Plate(s)
                          </span>
                          <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Independent setups</span>
                        </div>
                        <div className="bg-[var(--bg-surface-warm)] p-3 border border-[var(--border-main)]">
                          <span className="text-[10px] text-[var(--text-muted)] block uppercase">Printability Score</span>
                          <span className="font-bold text-base text-[#FFB84D]">
                            {currentFileAnalysis?.printabilityScore || selectedModel.agentAnalysis?.printabilityScore || 9.5} / 10
                          </span>
                          <span className="text-[9px] text-[#2EE6A6] block mt-0.5">Manifold geometry</span>
                        </div>
                      </div>

                      {/* Plate-by-plate breakdown if model has multi-plates */}
                      {currentFileVariant?.plates && currentFileVariant.plates.length > 0 && (
                        <div className="space-y-2">
                          <span className="font-pixel text-[11px] text-[var(--text-primary)] uppercase flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-[#2EE6A6]" /> Individual Build Plates for this Variant:
                          </span>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {currentFileVariant.plates.map((plate, pidx) => (
                              <div key={pidx} className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-[11px] text-[var(--text-primary)]">
                                    Plate {plate.plateIndex}: {plate.name}
                                  </span>
                                </div>
                                {plate.thumbnailUrl ? (
                                  <div className="relative aspect-video w-full overflow-hidden border border-[var(--border-main)] bg-black/20">
                                    <img src={plate.thumbnailUrl} alt={plate.name} className="w-full h-full object-contain" />
                                  </div>
                                ) : null}
                                <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-main)]">
                                  <span>Weight: <strong className="text-[var(--text-primary)]">{plate.weightGrams}g</strong></span>
                                  <span>Time: <strong className="text-[var(--text-primary)]">{plate.estimatedHours}h</strong></span>
                                </div>
                                {plate.filaments && plate.filaments.length > 0 && (
                                  <div className="flex items-center gap-1 pt-1">
                                    {plate.filaments.map((pf, pfidx) => (
                                      <span key={pfidx} className="w-3 h-3 rounded-full border border-black/30" style={{ backgroundColor: pf.color }} title={`${pf.type} (${pf.usedG}g)`} />
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Multi-filament and AMS breakdown */}
                      {currentFileVariant?.filaments && currentFileVariant.filaments.length > 0 && (
                        <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] space-y-2">
                          <span className="text-[10px] font-pixel text-[var(--text-muted)] uppercase block">
                            Required Filament Color Distribution:
                          </span>
                          <div className="flex flex-wrap gap-3">
                            {currentFileVariant.filaments.map((f, fidx) => (
                              <div key={fidx} className="flex items-center gap-2 bg-[var(--bg-surface)] px-2.5 py-1 border border-[var(--border-main)] text-[10px]">
                                <span className="w-3.5 h-3.5 rounded-full border border-black/40" style={{ backgroundColor: f.color }} />
                                <span>{f.type}</span>
                                {f.usedG && <span className="text-[var(--text-muted)] font-bold">({f.usedG}g)</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Original Maker Notes */}
                      {selectedModel.description && (
                        <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] space-y-1">
                          <span className="text-[10px] font-pixel text-[var(--text-muted)] uppercase block">
                            Designer Instructions & Print Parameters:
                          </span>
                          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed max-h-24 overflow-y-auto">
                            {selectedModel.description}
                          </p>
                        </div>
                      )}

                      {/* Tags */}
                      {selectedModel.tags && selectedModel.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <Tag className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                          {selectedModel.tags.map((t, tidx) => (
                            <span key={tidx} className="px-2 py-0.5 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-[9px] text-[var(--text-muted)]">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: Machine Economics & Pricing */}
                  {activeTab === 'pricing' && (
                    <div className="space-y-4 font-mono text-xs">
                      {currentFileAnalysis?.costBreakdown && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="bg-[var(--bg-surface-warm)] p-3 border border-[var(--border-main)]">
                            <span className="text-[10px] text-[var(--text-muted)] block uppercase">Raw Material (Filament)</span>
                            <span className="font-bold text-base text-[var(--text-primary)]">
                              ৳{currentFileAnalysis.costBreakdown.rawMaterialBDT}
                            </span>
                            <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">High-grade PLA+ / PETG</span>
                          </div>
                          <div className="bg-[var(--bg-surface-warm)] p-3 border border-[var(--border-main)]">
                            <span className="text-[10px] text-[var(--text-muted)] block uppercase">Machine Depreciation</span>
                            <span className="font-bold text-base text-[var(--text-primary)]">
                              ৳{currentFileAnalysis.costBreakdown.machineOverheadBDT}
                            </span>
                            <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Power + Nozzle amort</span>
                          </div>
                          <div className="bg-[var(--bg-surface-warm)] p-3 border border-[var(--border-main)]">
                            <span className="text-[10px] text-[var(--text-muted)] block uppercase">Bed Setup & QA Labor</span>
                            <span className="font-bold text-base text-[var(--text-primary)]">
                              ৳{currentFileAnalysis.costBreakdown.laborSetupBDT}
                            </span>
                            <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Post-print finishing</span>
                          </div>
                          <div className="bg-[#2EE6A6]/10 p-3 border-2 border-[#2EE6A6]/40">
                            <span className="text-[10px] text-[#2EE6A6] block uppercase font-bold">Total Unit Cost</span>
                            <span className="font-bold text-base text-[#2EE6A6]">
                              ৳{currentFileAnalysis.costBreakdown.totalProductionCostBDT}
                            </span>
                            <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Base Manufacturing</span>
                          </div>
                        </div>
                      )}

                      <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] flex items-center justify-between">
                        <div>
                          <span className="font-pixel text-[11px] text-[var(--text-primary)] uppercase block">
                            Recommended Storefront Retail Price
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)]">
                            Calibrated for {currentFileAnalysis?.projectedGrossMarginPct || 55}% gross margin including packaging.
                          </span>
                        </div>
                        <span className="font-pixel text-xl text-[#FF7A3D] font-bold">
                          ৳{currentFileAnalysis?.recommendedRetailPriceBDT || selectedModel.agentAnalysis?.recommendedRetailPriceBDT}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: License & Attribution */}
                  {activeTab === 'license' && (() => {
                    const enriched = selectedModel.agentAnalysis?.licenseCompliance?.enrichedLicense || selectedModel.enrichedLicense;
                    const commPerm = enriched?.license?.commercialPermission 
                      || (selectedModel.agentAnalysis?.licenseCompliance?.isNonCommercial ? 'RESTRICTED_NC' : 'ALLOWED');
                    const isAllowed = commPerm === 'ALLOWED';
                    const isSub = commPerm === 'SUBSCRIPTION_REQUIRED';
                    const isNC = commPerm === 'RESTRICTED_NC';

                    const badgeBorderColor = isAllowed 
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' 
                      : isSub 
                      ? 'border-purple-500 bg-purple-500/10 text-purple-400'
                      : isNC
                      ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                      : 'border-rose-500 bg-rose-500/10 text-rose-400';

                    const badgeText = isAllowed
                      ? 'Commercial Physical Sales Permitted'
                      : isSub
                      ? 'Commercial Subscription Required'
                      : isNC
                      ? 'Personal Fabrication Only (Non-Commercial)'
                      : 'Standard Maker License - Resale Prohibited';

                    const spdxId = enriched?.license?.spdxId || (isNC ? 'CC-BY-NC-4.0' : (isAllowed ? 'CC-BY-4.0' : 'LicenseRef-MakerWorld-Standard'));
                    const deedUrl = enriched?.license?.legalDeedUrl || 'https://creativecommons.org/licenses/';
                    const shortName = enriched?.license?.shortName || selectedModel.sourceLicense || 'Standard License';
                    const fullName = enriched?.license?.fullName || selectedModel.sourceLicense;
                    const plainSummary = enriched?.plainEnglishSummary 
                      || (isAllowed 
                        ? 'Permissive open license. Full commercial fabrication, distribution, and attribution permitted.' 
                        : isSub 
                        ? 'Commercial rights available via creator subscription (Patreon / Club). Fabricated under customer order.'
                        : 'Personal fabrication permitted. Direct retail resale prohibited unless authorized by creator.');

                    const authorNotes = selectedModel.authorNotes 
                      || selectedModel.licenseDescription 
                      || enriched?.authorNotes;

                    const tiers = (selectedModel.commercialTiers && selectedModel.commercialTiers.length > 0)
                      ? selectedModel.commercialTiers
                      : (enriched?.commercialTiers && enriched.commercialTiers.length > 0)
                      ? enriched.commercialTiers
                      : (selectedModel.commercialLicenseUrl || enriched?.commercialTerms?.licenseUrl)
                      ? [
                          {
                            platform: enriched?.commercialTerms?.platform || 'Creator Membership',
                            tierName: enriched?.commercialTerms?.commercialTierName || 'Commercial Print Tier',
                            monthlyFeeUsd: enriched?.commercialTerms?.monthlyFeeUsd || 10.0,
                            monthlyFeeBdt: enriched?.commercialTerms?.monthlyFeeBdt || 1200,
                            membershipUrl: selectedModel.commercialLicenseUrl || enriched?.commercialTerms?.licenseUrl || selectedModel.sourceUrl,
                            termsSummary: 'Permits sale of physical 3D prints on local markets while active member.',
                          }
                        ]
                      : [];

                    return (
                      <div className="space-y-4 text-xs font-sans animate-[fadeIn_0.2s_ease-out]">
                        {/* 1. Header: License Badge, SPDX, Deed */}
                        <div className="p-4 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 text-[10px] font-pixel uppercase font-bold border-2 rounded ${badgeBorderColor}`}>
                                {badgeText}
                              </span>
                              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                                SPDX: <strong className="text-[var(--text-primary)]">{spdxId}</strong>
                              </span>
                            </div>

                            <a 
                              href={deedUrl} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="pixel-btn-outline text-[10px] py-1 px-2.5 flex items-center gap-1 text-[#FF7A3D]"
                            >
                              <Scale className="w-3 h-3" />
                              <span>View Deed</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          <div>
                            <h4 className="font-pixel text-xs text-[var(--text-primary)] uppercase">
                              {fullName} ({shortName})
                            </h4>
                            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mt-1">
                              {plainSummary}
                            </p>
                          </div>
                        </div>

                        {/* 2. Designer Attribution & Source Repository */}
                        <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--border-soft)]">
                            <div className="flex items-center gap-2.5">
                              {selectedModel.authorAvatar ? (
                                <Image 
                                  src={selectedModel.authorAvatar} 
                                  alt={selectedModel.sourceAuthor} 
                                  width={32}
                                  height={32}
                                  className="w-8 h-8 rounded-full border border-[var(--border-main)] object-cover" 
                                  unoptimized
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-[var(--bg-surface-warm)] border border-[var(--border-main)] flex items-center justify-center">
                                  <User className="w-4 h-4 text-[var(--text-muted)]" />
                                </div>
                              )}
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <strong className="text-xs font-pixel uppercase text-[var(--text-primary)]">
                                    {selectedModel.sourceAuthor}
                                  </strong>
                                  <span className="pixel-badge pixel-badge-mint text-[8px] font-mono uppercase">
                                    CREATOR
                                  </span>
                                </div>
                                <span className="text-[10px] text-[var(--text-muted)] font-mono">
                                  Provider: <strong className="text-[#FF7A3D]">{selectedModel.sourceProvider}</strong> {selectedModel.sourceModelId ? `(#${selectedModel.sourceModelId})` : ''}
                                </span>
                              </div>
                            </div>

                            {selectedModel.sourceUrl && (
                              <a 
                                href={selectedModel.sourceUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="pixel-btn-outline text-[10px] py-1 px-3 flex items-center gap-1.5 shrink-0"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Inspect Upstream Model</span>
                              </a>
                            )}
                          </div>

                          {/* 3. 4-Cell Manufacturing Permissions Matrix */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                            {/* Commercial */}
                            <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-0.5">
                              <span className="text-[9px] font-pixel text-[var(--text-muted)] uppercase block">Commercial</span>
                              <div className="flex items-center gap-1">
                                {isAllowed ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5 text-amber-400" />
                                )}
                                <span className="font-bold text-[10px] text-[var(--text-primary)]">
                                  {isAllowed ? 'Permitted' : isSub ? 'Subscription' : 'Personal Only'}
                                </span>
                              </div>
                            </div>

                            {/* Remixing */}
                            <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-0.5">
                              <span className="text-[9px] font-pixel text-[var(--text-muted)] uppercase block">Remixing</span>
                              <div className="flex items-center gap-1">
                                {enriched?.license?.remixAllowed ?? !selectedModel.sourceLicense.includes('ND') ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                                )}
                                <span className="font-bold text-[10px] text-[var(--text-primary)]">
                                  {enriched?.license?.remixAllowed ?? !selectedModel.sourceLicense.includes('ND') ? 'Allowed' : 'No Derivs'}
                                </span>
                              </div>
                            </div>

                            {/* Attribution */}
                            <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-0.5">
                              <span className="text-[9px] font-pixel text-[var(--text-muted)] uppercase block">Attribution</span>
                              <div className="flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="font-bold text-[10px] text-[var(--text-primary)]">Mandatory</span>
                              </div>
                            </div>

                            {/* ShareAlike */}
                            <div className="p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-soft)] space-y-0.5">
                              <span className="text-[9px] font-pixel text-[var(--text-muted)] uppercase block">ShareAlike</span>
                              <div className="flex items-center gap-1">
                                {selectedModel.sourceLicense.includes('SA') ? (
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                )}
                                <span className="font-bold text-[10px] text-[var(--text-primary)]">
                                  {selectedModel.sourceLicense.includes('SA') ? 'Required' : 'None'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 4. Author Custom Remarks */}
                        {authorNotes && (
                          <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] space-y-1">
                            <div className="flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 text-[#FF7A3D]" />
                              <strong className="text-[10px] font-pixel uppercase text-[var(--text-primary)]">
                                Author Custom Notes & Remarks:
                              </strong>
                            </div>
                            <blockquote className="border-l-2 border-[#FF7A3D] pl-2.5 py-0.5 text-[11px] text-[var(--text-secondary)] italic">
                              &quot;{authorNotes}&quot;
                            </blockquote>
                          </div>
                        )}

                        {/* 5. Creator Commercial Subscription Tiers */}
                        {tiers.length > 0 && (
                          <div className="p-3 bg-[var(--bg-surface-warm)] border border-purple-500/40 space-y-2">
                            <div className="flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5 text-purple-400" />
                              <strong className="text-[10px] font-pixel uppercase text-[var(--text-primary)]">
                                Creator Commercial Licensing Tiers (External):
                              </strong>
                            </div>

                            <div className="space-y-1.5">
                              {tiers.map((tier: any, tIdx: number) => (
                                <div key={tIdx} className="p-2 bg-[var(--bg-surface)] border border-purple-500/20 flex items-center justify-between gap-2 text-[11px]">
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-[var(--text-primary)]">{tier.tierName}</span>
                                      <span className="pixel-badge pixel-badge-orange text-[8px] font-mono">{tier.platform}</span>
                                    </div>
                                    <p className="text-[10px] text-[var(--text-muted)]">{tier.termsSummary}</p>
                                    {tier.monthlyFeeUsd && (
                                      <span className="text-[10px] font-mono font-bold text-[#FF7A3D]">
                                        ${tier.monthlyFeeUsd}/mo {tier.monthlyFeeBdt ? `(৳${tier.monthlyFeeBdt} BDT)` : ''}
                                      </span>
                                    )}
                                  </div>

                                  {tier.membershipUrl && (
                                    <a 
                                      href={tier.membershipUrl} 
                                      target="_blank" 
                                      rel="noopener noreferrer" 
                                      className="pixel-btn text-[10px] py-1 px-2.5 flex items-center gap-1 shrink-0"
                                    >
                                      <span>Join Tier</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 6. BDFAB Print-on-Demand Contract Terms & Safe Harbor */}
                        <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-main)] text-[11px] space-y-1">
                          <div className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#2EE6A6]" />
                            <strong className="text-[#FFB84D] text-[10px] font-pixel uppercase">
                              BDFAB Print-on-Demand Contract & Attribution Terms:
                            </strong>
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 text-[var(--text-muted)] text-[10px]">
                            <li>Custom additive manufacturing on-demand for client. Intellectual property remains with <strong>{selectedModel.sourceAuthor}</strong>.</li>
                            <li>Package delivery includes certified creator attribution tag linking to original model on <strong>{selectedModel.sourceProvider}</strong>.</li>
                            <li>Commercial classification: <strong className={isAllowed ? 'text-emerald-400' : 'text-amber-400'}>{badgeText}</strong>.</li>
                          </ul>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Publishing Configuration Form */}
                  <div className="space-y-4 pt-3 border-t-2 border-[var(--border-main)]">
                    <div>
                      <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                        Storefront Product Title (Auto-assigned to Active File Variant)
                      </label>
                      <input
                        type="text"
                        value={publishForm.title}
                        onChange={(e) => setPublishForm({ ...publishForm, title: e.target.value })}
                        className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2.5 text-xs text-[var(--text-primary)] font-sans focus:outline-none focus:border-[#FF7A3D]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                          Print Retail Price (৳ BDT)
                        </label>
                        <input
                          type="number"
                          value={publishForm.basePrice}
                          onChange={(e) => setPublishForm({ ...publishForm, basePrice: Number(e.target.value) })}
                          className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs font-bold text-[#FF7A3D] font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                          Compare Price (৳ BDT)
                        </label>
                        <input
                          type="number"
                          value={publishForm.comparePrice}
                          onChange={(e) => setPublishForm({ ...publishForm, comparePrice: Number(e.target.value) })}
                          className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                          Default Material Spec
                        </label>
                        <select
                          value={publishForm.material}
                          onChange={(e) => setPublishForm({ ...publishForm, material: e.target.value })}
                          className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs"
                        >
                          <option value="PLA+ Precision Filament">PLA+ Precision (Standard)</option>
                          <option value="PLA+ AMS Multicolor">PLA+ AMS Multicolor</option>
                          <option value="PETG Tough Weatherproof">PETG Tough (Outdoor)</option>
                          <option value="ABS High-Temp Mechanical">ABS High-Temp (Engineering)</option>
                          <option value="TPU 95A Flexible">TPU 95A (Flexible Rubber)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                          Assign In-House Brand
                        </label>
                        <select
                          value={publishForm.brandId}
                          onChange={(e) => setPublishForm({ ...publishForm, brandId: e.target.value })}
                          className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs text-[var(--text-primary)]"
                        >
                          {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                          Catalog Visibility
                        </label>
                        <select
                          value={publishForm.status}
                          onChange={(e) => setPublishForm({ ...publishForm, status: e.target.value })}
                          className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs"
                        >
                          <option value="ACTIVE">ACTIVE (Storefront Orderable)</option>
                          <option value="DRAFT">DRAFT (Admin Staging Only)</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end gap-3 border-t-2 border-[var(--border-main)]">
                      <button
                        onClick={() => setSelectedModel(null)}
                        className="pixel-btn-outline text-xs py-2 px-4"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handlePublish}
                        disabled={publishing}
                        className="pixel-btn text-xs font-bold py-2 px-6 inline-flex items-center gap-2"
                      >
                        {publishing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        <span>Confirm & Publish to Store</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
