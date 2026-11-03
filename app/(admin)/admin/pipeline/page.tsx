'use client';

import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import apiClient from '@/lib/api-client';

interface ScrapedModel {
  sourceProvider: string;
  sourceModelId: string;
  title: string;
  slug: string;
  sourceAuthor: string;
  sourceUrl: string;
  sourceLicense: string;
  imageUrl: string;
  description: string;
  sourceStats?: {
    downloads: number;
    likes: number;
    rating: number;
  };
  agentAnalysis?: {
    agentStatus: string;
    estimatedWeightGrams: number;
    estimatedMaterialCostBDT: number;
    recommendedRetailPriceBDT: number;
    printabilityScore: number;
    agentRecommendation: string;
  };
}

export default function AdminModelPipelinePage() {
  const [provider, setProvider] = useState<'all' | 'makerworld' | 'printables'>('all');
  const [sort, setSort] = useState<'trending' | 'most_downloaded' | 'top_rated'>('trending');
  const [query, setQuery] = useState('');
  const [models, setModels] = useState<ScrapedModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlLoading, setUrlLoading] = useState(false);

  // Publishing Dialog State
  const [selectedModel, setSelectedModel] = useState<ScrapedModel | null>(null);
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

  useEffect(() => {
    // Load brands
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
    setPublishSuccess(false);
    setPublishForm({
      title: m.title,
      basePrice: m.agentAnalysis?.recommendedRetailPriceBDT || 850,
      comparePrice: Math.round((m.agentAnalysis?.recommendedRetailPriceBDT || 850) * 1.25),
      brandId: brands[0]?.id || '',
      material: 'PLA+ Filament',
      status: 'ACTIVE',
    });
  };

  const handlePublish = async () => {
    if (!selectedModel) return;
    setPublishing(true);
    try {
      await apiClient.post('/admin/model-pipeline/publish', {
        title: publishForm.title,
        basePrice: Number(publishForm.basePrice),
        comparePrice: Number(publishForm.comparePrice),
        brandId: publishForm.brandId || undefined,
        material: publishForm.material,
        status: publishForm.status,
        imageUrl: selectedModel.imageUrl,
        sourceProvider: selectedModel.sourceProvider,
        sourceModelId: selectedModel.sourceModelId,
        sourceUrl: selectedModel.sourceUrl,
        sourceAuthor: selectedModel.sourceAuthor,
        sourceLicense: selectedModel.sourceLicense,
        sourceStats: selectedModel.sourceStats,
        description: selectedModel.description,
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

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-block mb-1">
            <span className="pixel-badge pixel-badge-orange">AUTOMATED SOURCING PIPELINE</span>
          </div>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-[var(--text-primary)] uppercase">
            3D Model Ingestion Engine
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans mt-1">
            Discover, curate, and publish trending designs from MakerWorld & Printables into your on-demand print catalog.
          </p>
        </div>

        <button
          onClick={fetchPipeline}
          disabled={loading}
          className="pixel-btn text-xs font-bold py-2.5 px-4 self-start md:self-auto inline-flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Pipeline</span>
        </button>
      </div>

      {/* URL Ingestion Box */}
      <div className="pixel-box p-6 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#FF7A3D]" />
          <h3 className="font-pixel text-sm uppercase text-[var(--text-primary)] font-bold">
            Direct Model Link Importer
          </h3>
        </div>
        <form onSubmit={handleInspectUrl} className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste MakerWorld or Printables link (e.g. https://makerworld.com/en/models/201...)"
            className="flex-1 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] px-4 py-2.5 text-xs text-[var(--text-primary)] font-sans focus:outline-none focus:border-[#FF7A3D]"
          />
          <button
            type="submit"
            disabled={urlLoading}
            className="pixel-btn text-xs font-bold py-2.5 px-6 shrink-0 inline-flex items-center justify-center gap-2"
          >
            {urlLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Ingest Model</span>
          </button>
        </form>
      </div>

      {/* Controls & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[var(--bg-surface)] p-4 border-3 border-[var(--border-main)]">
        {/* Provider Tabs */}
        <div className="flex items-center gap-2">
          {(['all', 'makerworld', 'printables'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setProvider(p)}
              className={`px-3 py-1.5 border-2 text-[11px] font-pixel uppercase transition-all ${
                provider === p
                  ? 'bg-[#FF7A3D] text-[#1C1410] border-[var(--border-main)] font-bold shadow-[2px_2px_0px_var(--shadow-color)]'
                  : 'bg-[var(--bg-surface-warm)] text-[var(--text-secondary)] border-[var(--border-main)] hover:border-[#FF7A3D]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Sort Filter */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-pixel text-[var(--text-muted)] uppercase">Sort:</span>
          {(['trending', 'most_downloaded', 'top_rated'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`px-2.5 py-1 text-[10px] font-mono border transition-all ${
                sort === s
                  ? 'border-[#2EE6A6] bg-[#2EE6A6]/10 text-[#2EE6A6] font-bold'
                  : 'border-[var(--border-main)] text-[var(--text-muted)]'
              }`}
            >
              {s.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchPipeline()}
            placeholder="Search keyword..."
            className="bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] px-3 py-1 text-xs text-[var(--text-primary)] font-sans"
          />
          <button
            onClick={fetchPipeline}
            className="pixel-btn text-xs py-1 px-3"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Models Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-4 border-[#FF7A3D] border-t-transparent animate-spin" />
          <span className="text-xs font-pixel uppercase text-[#FF7A3D]">Scraping Model Metadata...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((m, idx) => (
            <div
              key={`${m.sourceProvider}-${m.sourceModelId}-${idx}`}
              className="pixel-box pixel-box-hover p-4 bg-[var(--bg-surface)] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Photo & Badge */}
                <div className="relative aspect-video w-full overflow-hidden border-2 border-[var(--border-main)] bg-[var(--bg-surface-warm)]">
                  <img
                    src={m.imageUrl}
                    alt={m.title}
                    className="w-full h-full object-cover"
                  />
                  <span className={`absolute top-2 left-2 pixel-badge text-[9px] uppercase ${
                    m.sourceProvider === 'MAKERWORLD' ? 'pixel-badge-orange' : 'pixel-badge-gold'
                  }`}>
                    {m.sourceProvider}
                  </span>
                  <a
                    href={m.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute top-2 right-2 p-1 bg-black/60 text-white hover:text-[#FF7A3D]"
                    title="View Original Model Source"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Title & Creator */}
                <div>
                  <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase line-clamp-2">
                    {m.title}
                  </h3>
                  <div className="text-[11px] font-sans text-[var(--text-muted)] mt-1 flex items-center justify-between">
                    <span>By: <strong className="text-[var(--text-secondary)]">{m.sourceAuthor}</strong></span>
                    <span className="text-[10px] text-[#2EE6A6] font-mono">{m.sourceLicense}</span>
                  </div>
                </div>

                {/* Stats */}
                {m.sourceStats && (
                  <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface-warm)] p-2 border border-[var(--border-main)]">
                    <span className="flex items-center gap-1">
                      <Download className="w-3 h-3 text-[#FF7A3D]" />
                      {m.sourceStats.downloads.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-[#FFB84D] fill-[#FFB84D]" />
                      {m.sourceStats.rating}
                    </span>
                  </div>
                )}

                {/* Agent Economics Card */}
                {m.agentAnalysis && (
                  <div className="p-2.5 bg-[#2EE6A6]/5 border-2 border-[#2EE6A6]/40 text-[10px] font-mono space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-[#2EE6A6] font-bold uppercase">
                        <Bot className="w-3 h-3" /> Agent Economics
                      </span>
                      <span className="text-[9px] text-[var(--text-muted)]">
                        ~{m.agentAnalysis.estimatedWeightGrams}g filament
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-muted)]">Rec. Price:</span>
                      <span className="font-bold text-[#FF7A3D]">৳{m.agentAnalysis.recommendedRetailPriceBDT}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={() => openPublishModal(m)}
                className="pixel-btn text-xs font-bold py-2 px-3 w-full inline-flex items-center justify-center gap-2"
              >
                <span>Curate & Publish to Store</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Publish Dialog Modal */}
      <AnimatePresence>
        {selectedModel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="pixel-box-lg max-w-lg w-full bg-[var(--bg-surface)] p-6 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="pixel-badge pixel-badge-orange uppercase text-[9px]">
                    PUBLISH MODEL
                  </span>
                  <h2 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase mt-1">
                    Add to Print-on-Demand
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedModel(null)}
                  className="pixel-btn-outline text-xs px-2.5 py-1"
                >
                  ✕
                </button>
              </div>

              {publishSuccess ? (
                <div className="p-8 text-center space-y-2">
                  <CheckCircle className="w-12 h-12 text-[#2EE6A6] mx-auto" />
                  <h3 className="font-pixel text-base text-[var(--text-primary)] uppercase">Model Activated!</h3>
                  <p className="text-xs font-sans text-[var(--text-muted)]">
                    Now live on your storefront with maker attribution and custom print pricing.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 text-xs font-sans">
                  <div>
                    <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                      Store Title
                    </label>
                    <input
                      type="text"
                      value={publishForm.title}
                      onChange={(e) => setPublishForm({ ...publishForm, title: e.target.value })}
                      className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                        Print Retail Price (৳ BDT)
                      </label>
                      <input
                        type="number"
                        value={publishForm.basePrice}
                        onChange={(e) => setPublishForm({ ...publishForm, basePrice: Number(e.target.value) })}
                        className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 font-bold text-[#FF7A3D]"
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
                        className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                        Assign In-House Brand
                      </label>
                      <select
                        value={publishForm.brandId}
                        onChange={(e) => setPublishForm({ ...publishForm, brandId: e.target.value })}
                        className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-[var(--text-primary)]"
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
                        Visibility Status
                      </label>
                      <select
                        value={publishForm.status}
                        onChange={(e) => setPublishForm({ ...publishForm, status: e.target.value })}
                        className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2"
                      >
                        <option value="ACTIVE">ACTIVE (Publicly Orderable)</option>
                        <option value="DRAFT">DRAFT (Admin Only)</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-[11px] space-y-1">
                    <span className="font-bold text-[#FFB84D] block">Attribution Contract:</span>
                    <p className="text-[var(--text-muted)] leading-relaxed">
                      Original design created by <strong>{selectedModel.sourceAuthor}</strong> under license <strong>{selectedModel.sourceLicense}</strong>.
                      BDFAB charges exclusively for print materials, slicing calibration, and machine time.
                    </p>
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      onClick={() => setSelectedModel(null)}
                      className="pixel-btn-outline text-xs py-2 px-4"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handlePublish}
                      disabled={publishing}
                      className="pixel-btn text-xs font-bold py-2 px-5 inline-flex items-center gap-2"
                    >
                      {publishing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Confirm & Publish</span>
                    </button>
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

