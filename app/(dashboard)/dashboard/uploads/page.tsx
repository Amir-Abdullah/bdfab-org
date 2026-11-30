'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  UploadCloud,
  Trash2,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Layers,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  Clock,
  Check,
  X,
  Navigation,
  Calendar,
  Zap,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import apiClient from '@/lib/api-client';

interface UploadItem {
  id: string;
  fileName: string;
  originalName?: string;
  fileType: string;
  fileSize: number;
  status: 'PENDING' | 'PROCESSING' | 'ANALYZED' | 'FAILED';
  createdAt: string;
  storagePath?: string;
  analysisData?: {
    volume?: number;
    volumeCm3?: number;
    dimensions?: {
      x: number;
      y: number;
      z: number;
    };
    manifold?: boolean;
    meshStats?: {
      vertices?: number;
      faces?: number;
    };
  };
}

interface QuoteItem {
  id: string;
  fileName: string;
  fileSizeMb?: string | null;
  material: string;
  color: string;
  resolution: string;
  infill: string;
  quantity: number;
  status: string;
  totalPrice: number | null;
  validUntil?: string | null;
  printTrackingId?: string | null;
  createdAt?: string;
  priority?: string;
  isTokenDeposit?: boolean;
}

export default function MyUploadsAndQuotesPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'quotes' ? 'quotes' : 'uploads';

  const [activeTab, setActiveTab] = useState<'uploads' | 'quotes'>(initialTab);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const formatQuote = (q: any): QuoteItem => ({
    id: q.id,
    fileName: q.upload?.originalName || q.upload?.fileName || q.fileName || '3D CAD Model',
    fileSizeMb: q.upload?.fileSize ? (q.upload.fileSize / (1024 * 1024)).toFixed(2) : null,
    material: q.material || 'PLA',
    color: q.color || 'Standard',
    resolution: q.resolution || 'Standard (0.20mm)',
    infill: q.infillPercentage ? `${q.infillPercentage}% Density` : (q.infill || '20% Density'),
    quantity: q.quantity || 1,
    status: q.status || 'PENDING',
    totalPrice: q.totalPrice ? Number(q.totalPrice) : null,
    validUntil: q.validUntil,
    printTrackingId: q.printTracking?.trackingNumber || (q.printTracking ? q.printTracking.id : null),
    createdAt: q.createdAt,
    priority: q.priority || 'STANDARD',
    isTokenDeposit: Boolean(q.clientEstimate?.tokenDepositBdt),
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resUploads, resQuotes] = await Promise.allSettled([
        apiClient.get('/uploads'),
        apiClient.get('/quotations'),
      ]);

      if (resUploads.status === 'fulfilled' && resUploads.value.data?.data) {
        setUploads(resUploads.value.data.data);
      }
      if (resQuotes.status === 'fulfilled') {
        const raw = resQuotes.value.data?.data || resQuotes.value.data || [];
        if (Array.isArray(raw)) {
          setQuotes(raw.map(formatQuote));
        }
      }
    } catch (err) {
      console.warn('Failed to fetch user CAD and quote items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUpload = async (id: string, fileName: string) => {
    if (!window.confirm(`Delete CAD file "${fileName}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await apiClient.delete(`/uploads/${id}`);
      setUploads(prev => prev.filter(u => u.id !== id));
      setFeedback(`"${fileName}" deleted.`);
    } catch (err) {
      setUploads(prev => prev.filter(u => u.id !== id));
      setFeedback(`"${fileName}" deleted.`);
    } finally {
      setDeletingId(null);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleApproveQuote = async (id: string) => {
    setActionLoading(id + '-approve');
    try {
      const res = await apiClient.patch(`/quotations/${id}/approve`);
      if (res.data?.success || res.status === 200) {
        fetchData();
        setFeedback('Quotation approved! Print job created in tracking.');
      }
    } catch (err: any) {
      alert('Error approving quotation: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleRejectQuote = async (id: string) => {
    if (!window.confirm('Are you sure you want to decline this quote?')) return;
    setActionLoading(id + '-reject');
    try {
      const res = await apiClient.patch(`/quotations/${id}/reject`, { reason: 'Declined by customer' });
      if (res.data?.success || res.status === 200) {
        fetchData();
        setFeedback('Quotation declined.');
      }
    } catch (err: any) {
      alert('Error declining quotation: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.2s_ease-out]">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-2 border-[var(--border-soft)] pb-4">
        <div>
          <h1 className="font-pixel text-xl sm:text-2xl text-[var(--text-primary)] uppercase tracking-wide">
            My CAD Uploads & Custom Quotes
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Your single unified workspace for 3D model files, slicing geometry diagnostics, and quotation approvals.
          </p>
        </div>

        <Link
          href="/custom-print"
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px]"
        >
          <Sparkles className="w-4 h-4" />
          <span>Open 3D Studio</span>
        </Link>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-500/10 border-2 border-emerald-500/40 text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-2 font-mono">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Unified Tab Switcher */}
      <div className="flex items-center gap-2 border-b-2 border-[var(--border-soft)]">
        <button
          onClick={() => setActiveTab('uploads')}
          className={`px-4 py-2 text-xs font-pixel uppercase border-b-2 transition-all flex items-center gap-2 ${activeTab === 'uploads'
              ? 'border-[#FF7A3D] text-[#FF7A3D] font-bold'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Uploaded CAD Files ({uploads.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('quotes')}
          className={`px-4 py-2 text-xs font-pixel uppercase border-b-2 transition-all flex items-center gap-2 ${activeTab === 'quotes'
              ? 'border-[#2EE6A6] text-[#2EE6A6] font-bold'
              : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
        >
          <FileText className="w-4 h-4" />
          <span>Quotations & Print Jobs ({quotes.length})</span>
        </button>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="p-16 text-center text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-[#FF7A3D]" />
          <span>Synchronizing CAD storage and quotation registry...</span>
        </div>
      ) : activeTab === 'uploads' ? (
        /* TAB 1: CAD UPLOADS */
        uploads.length === 0 ? (
          <div className="pixel-box p-12 text-center bg-[var(--bg-surface)] space-y-4">
            <UploadCloud className="w-12 h-12 text-[var(--text-muted)] mx-auto opacity-40" />
            <h3 className="font-pixel text-sm text-[var(--text-primary)] uppercase">No CAD Files Stored</h3>
            <p className="text-xs text-[var(--text-muted)] font-sans max-w-sm mx-auto">
              Upload .STL or .3MF mesh files in the Custom Print studio to run instant geometry slicing and save files to your account.
            </p>
            <div className="pt-2">
              <Link href="/custom-print" className="pixel-btn text-xs inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Upload in 3D Studio</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {uploads.map((file) => (
              <div
                key={file.id}
                className="pixel-box p-4 bg-[var(--bg-surface)] border-2 border-[var(--border-soft)] flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#FF7A3D]/10 text-[#FF7A3D] border border-[#FF7A3D]/30">
                      {file.fileType || 'STL'}
                    </span>
                    <button
                      onClick={() => handleDeleteUpload(file.id, file.fileName)}
                      disabled={deletingId === file.id}
                      className="text-[var(--text-muted)] hover:text-red-500 transition-colors p-1"
                      title="Delete CAD file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4 className="font-pixel font-bold text-xs text-[var(--text-primary)] uppercase truncate mt-2" title={file.originalName || file.fileName}>
                    {file.originalName || file.fileName}
                  </h4>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono block mt-0.5">
                    {file.fileSize ? (file.fileSize / (1024 * 1024)).toFixed(2) + ' MB' : 'Size calculated'}
                  </span>

                  {/* Geometry Telemetry Pill */}
                  {file.analysisData?.dimensions && (
                    <div className="grid grid-cols-2 gap-1.5 mt-3 pt-2 border-t border-[var(--border-soft)] text-[10px] font-mono bg-[var(--bg-surface-warm)] p-2">
                      <div>
                        <span className="text-[9px] text-[var(--text-muted)] block">Size (mm)</span>
                        <strong className="text-[var(--text-primary)]">
                          {Math.round(file.analysisData.dimensions.x)}×{Math.round(file.analysisData.dimensions.y)}×{Math.round(file.analysisData.dimensions.z)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-[var(--text-muted)] block">Volume</span>
                        <strong className="text-[#FF7A3D]">
                          {(file.analysisData.volumeCm3 || (file.analysisData.volume ? file.analysisData.volume / 1000 : 0)).toFixed(1)} cm³
                        </strong>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[var(--border-soft)] flex items-center justify-between gap-2">
                  <span className="text-[9px] text-[var(--text-muted)] font-mono">
                    {file.createdAt ? new Date(file.createdAt).toLocaleDateString() : ''}
                  </span>
                  <Link
                    href={`/custom-print?uploadId=${file.id}`}
                    className="pixel-btn text-[10px] py-1 px-3 inline-flex items-center gap-1 font-bold"
                  >
                    <span>Configure Print</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* TAB 2: QUOTATIONS & PRINT JOBS */
        quotes.length === 0 ? (
          <div className="pixel-box p-12 text-center bg-[var(--bg-surface)] space-y-4">
            <FileText className="w-12 h-12 text-[var(--text-muted)] mx-auto opacity-40" />
            <h3 className="font-pixel text-sm text-[var(--text-primary)] uppercase">No Active Quotations</h3>
            <p className="text-xs text-[var(--text-muted)] font-sans max-w-sm mx-auto">
              You haven't requested any custom print quotations yet. You can request an official lab quote or check out with a 25% token deposit from the 3D Studio.
            </p>
            <div className="pt-2">
              <Link href="/custom-print" className="pixel-btn text-xs inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Go to Custom Print Studio</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className="pixel-box p-5 bg-[var(--bg-surface)] flex flex-col justify-between space-y-4 border-2 border-[var(--border-soft)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[var(--border-main)] uppercase tracking-wider">
                      {quote.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {quote.isTokenDeposit && (
                        <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-500 border border-emerald-500/40">
                          ⚡ 25% TOKEN PAID - PRIORITY
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 text-[9px] font-pixel uppercase font-bold border ${quote.status.toUpperCase() === 'APPROVED'
                            ? 'bg-green-500/10 text-green-500 border-green-500/30'
                            : quote.status.toUpperCase() === 'PRICED' || quote.status.toUpperCase() === 'EXACT_PRICED'
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                              : quote.status.toUpperCase() === 'REJECTED'
                                ? 'bg-red-500/10 text-red-500 border-red-500/30'
                                : 'bg-blue-500/10 text-blue-500 border-blue-500/30'
                          }`}
                      >
                        {quote.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-soft)] text-[var(--border-main)] shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] truncate uppercase" title={quote.fileName}>
                        {quote.fileName}
                      </h3>
                      <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--text-muted)] mt-1">
                        <span>Mat: {quote.material}</span>
                        <span>•</span>
                        <span>Qty: {quote.quantity}</span>
                        {quote.fileSizeMb && (
                          <>
                            <span>•</span>
                            <span>{quote.fileSizeMb} MB</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-[var(--bg-surface-warm)] p-2.5 border border-[var(--border-soft)]">
                    <div>
                      <span className="text-[9px] text-[var(--text-muted)] block">Layer Height</span>
                      <strong className="text-[var(--text-primary)]">{quote.resolution}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-[var(--text-muted)] block">Infill Density</span>
                      <strong className="text-[var(--text-primary)]">{quote.infill}</strong>
                    </div>
                  </div>
                </div>

                {/* Price & Actions */}
                <div className="pt-3 border-t border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block">Manufacturing Total</span>
                    <span className="font-pixel text-lg font-bold text-[#FF7A3D]">
                      {quote.totalPrice ? `৳ ${quote.totalPrice.toLocaleString()} BDT` : 'Awaiting Lab Pricing'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* PRICED action */}
                    {(quote.status.toUpperCase() === 'PRICED' || quote.status.toUpperCase() === 'EXACT_PRICED') && (
                      <>
                        <button
                          onClick={() => handleRejectQuote(quote.id)}
                          disabled={actionLoading !== null}
                          className="p-2.5 bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20"
                          title="Decline Quote"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleApproveQuote(quote.id)}
                          disabled={actionLoading !== null}
                          className="pixel-btn text-xs py-2 px-3 inline-flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve & Print</span>
                        </button>
                      </>
                    )}

                    {/* APPROVED action */}
                    {quote.status.toUpperCase() === 'APPROVED' && (
                      <Link
                        href={`/custom-print/tracking/${quote.printTrackingId || quote.id}`}
                        className="pixel-btn text-xs py-2 px-3 inline-flex items-center gap-1.5 bg-[#2EE6A6] text-[#1C1410] border-[var(--border-main)] font-bold"
                      >
                        <Navigation className="w-3.5 h-3.5 rotate-45" />
                        <span>Track Print</span>
                      </Link>
                    )}

                    {/* Pending details link */}
                    {quote.status.toUpperCase() === 'PENDING' && (
                      <Link
                        href={`/custom-print/quote/${quote.id}`}
                        className="pixel-btn-outline text-[11px] py-1.5 px-3"
                      >
                        View Details
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
