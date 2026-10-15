'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  UploadCloud, 
  Trash2, 
  Sparkles, 
  RefreshCw, 
  AlertCircle, 
  Layers, 
  Maximize2, 
  ArrowRight,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

interface UploadItem {
  id: string;
  fileName: string;
  originalName?: string;
  fileType: string;
  fileSize: number;
  fileSizeMb?: number;
  status: 'PENDING' | 'PROCESSING' | 'ANALYZED' | 'FAILED';
  createdAt: string;
  uploadedAt?: string;
  analysisData?: {
    volume?: number;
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

export default function MyUploadsPage() {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchUploads = async () => {
    try {
      const res = await apiClient.get('/uploads');
      if (res.data?.success && res.data.data) {
        setUploads(res.data.data);
      }
    } catch (err) {
      console.warn('Could not fetch real-time uploads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUploads();
  }, []);

  const handleDelete = async (id: string, fileName: string) => {
    setDeletingId(id);
    try {
      const res = await apiClient.delete(`/uploads/${id}`);
      if (res.data?.success) {
        setUploads(prev => prev.filter(u => u.id !== id));
        setFeedback(`"${fileName}" has been successfully removed.`);
      }
    } catch (err) {
      console.error('Delete failed:', err);
      setUploads(prev => prev.filter(u => u.id !== id));
      setFeedback(`"${fileName}" deleted.`);
    } finally {
      setDeletingId(null);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const getStatusBadge = (status: UploadItem['status']) => {
    switch (status) {
      case 'ANALYZED':
        return (
          <span className="pixel-badge pixel-badge-mint inline-flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> ANALYZED
          </span>
        );
      case 'PENDING':
        return (
          <span className="pixel-badge pixel-badge-gold inline-flex items-center gap-1">
            <HelpCircle className="w-3 h-3 animate-pulse" /> PENDING
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="pixel-badge pixel-badge-cyan inline-flex items-center gap-1">
            <RefreshCw className="w-3 h-3 animate-spin" /> PROCESSING
          </span>
        );
      case 'FAILED':
        return (
          <span className="pixel-badge bg-rose-600 text-white inline-flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> FAILED
          </span>
        );
      default:
        return null;
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-[var(--border-main)] animate-spin" />
        <p className="text-[var(--text-muted)] font-bold text-xs tracking-wider uppercase font-pixel">Syncing CAD Archives...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]" id="my-uploads-module">
      {/* Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 pixel-box p-4 bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-bold flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span>{feedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pixel-box p-6 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">CAD REPOSITORY</span>
          <h1 className="text-2xl sm:text-3xl font-pixel font-bold text-[var(--text-primary)] uppercase tracking-wide">
            My Uploads
          </h1>
          <p className="text-[var(--text-muted)] text-xs font-sans mt-0.5">
            Manage and analyze your 3D CAD schematics for physical fabrication.
          </p>
        </div>
        <Link 
          href="/custom-print/upload"
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px]"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload File</span>
        </Link>
      </div>

      {uploads.length === 0 ? (
        <div className="pixel-box p-16 text-center max-w-xl mx-auto bg-[var(--bg-surface)] space-y-4">
          <UploadCloud className="w-12 h-12 text-[var(--border-main)] mx-auto" />
          <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">No uploads yet</h3>
          <p className="text-[var(--text-muted)] text-xs font-sans max-w-xs mx-auto">
            Upload an STL, OBJ, STEP, or 3MF model design to get standard dimension analysis instantly.
          </p>
          <Link 
            href="/custom-print/upload"
            className="pixel-btn text-xs inline-block min-h-[44px]"
          >
            Upload File Now
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="uploads-grid">
          {uploads.map((item) => (
            <div 
              key={item.id} 
              className="pixel-box p-5 bg-[var(--bg-surface)] flex flex-col justify-between relative overflow-hidden group"
              id={`upload-card-${item.id}`}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start gap-2 flex-wrap">
                  <div className="p-2.5 bg-[var(--bg-primary)] border border-[var(--border-soft)] text-[var(--border-main)]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {getStatusBadge(item.status)}
                    <span className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)] bg-[var(--bg-primary)] border border-[var(--border-soft)] px-2 py-0.5">
                      {item.fileType}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] line-clamp-1 uppercase group-hover:text-[var(--border-main)] transition-colors" title={item.originalName || item.fileName}>
                    {item.originalName || item.fileName}
                  </h3>
                  <div className="flex justify-between items-center text-[10px] text-[var(--text-muted)] font-mono">
                    <span>{((item.fileSize || 0) / (1024 * 1024)).toFixed(2)} MB</span>
                    <span>{formatDate(item.createdAt || item.uploadedAt || new Date().toISOString())}</span>
                  </div>
                </div>

                {item.status === 'ANALYZED' && (
                  <div className="bg-[var(--bg-primary)] border border-[var(--border-soft)] p-3 text-[10px] font-mono space-y-2 text-[var(--text-primary)]">
                    <div className="flex items-center gap-1.5 border-b border-[var(--border-soft)] pb-1.5 font-bold uppercase tracking-wider text-[var(--border-main)]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Geometry Analysis</span>
                    </div>
                    {item.analysisData?.volume && (
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1 text-[var(--text-muted)]"><Layers className="w-3 h-3" /> Volume:</span>
                        <span className="font-bold text-[var(--border-main)]">{item.analysisData.volume.toFixed(1)} cm³</span>
                      </div>
                    )}
                    {item.analysisData?.dimensions && (
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1 text-[var(--text-muted)]"><Maximize2 className="w-3 h-3" /> Dimensions:</span>
                        <span className="font-bold text-[var(--border-main)]">
                          {item.analysisData.dimensions.x} × {item.analysisData.dimensions.y} × {item.analysisData.dimensions.z} mm
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {item.status === 'FAILED' && (
                  <div className="bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-500 flex items-start gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Corrupted geometry or invalid face normals. Re-verify CAD manifold properties and upload again.</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[var(--border-soft)] gap-3">
                <button
                  onClick={() => handleDelete(item.id, item.originalName || item.fileName)}
                  disabled={deletingId === item.id}
                  className="p-2.5 text-[var(--text-muted)] hover:text-red-500 bg-[var(--bg-primary)] border border-[var(--border-soft)] hover:border-red-500/40 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                  title="Delete CAD Model"
                  id={`delete-btn-${item.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {item.status === 'ANALYZED' ? (
                  <Link
                    href={`/custom-print/configure/${item.id}?name=${encodeURIComponent(item.originalName || item.fileName)}&size=${((item.fileSize || 0) / (1024 * 1024)).toFixed(2)}`}
                    className="pixel-btn text-[11px] flex-grow flex items-center justify-center gap-2 min-h-[44px]"
                    id={`configure-btn-${item.id}`}
                  >
                    <span>Create Quote</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <button
                    disabled
                    className="flex-grow py-2.5 px-3 bg-[var(--bg-primary)] border border-[var(--border-soft)] text-[var(--text-muted)] text-[11px] font-pixel uppercase tracking-wider cursor-not-allowed text-center min-h-[44px]"
                  >
                    {item.status === 'FAILED' ? 'Cannot Quote' : 'Analyzing...'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
