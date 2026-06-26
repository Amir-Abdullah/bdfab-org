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

interface UploadItem {
  id: string;
  fileName: string;
  fileType: 'STL' | 'OBJ' | 'STEP' | '3MF';
  fileSizeMb: number;
  status: 'PENDING' | 'PROCESSING' | 'ANALYZED' | 'FAILED';
  uploadedAt: string;
  volumeCm3?: number;
  dimensions?: {
    x: number;
    y: number;
    z: number;
  };
}

const FALLBACK_UPLOADS: UploadItem[] = [
  {
    id: 'file-29381',
    fileName: 'quadcopter_frame_arm.stl',
    fileType: 'STL',
    fileSizeMb: 14.2,
    status: 'ANALYZED',
    uploadedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    volumeCm3: 45.6,
    dimensions: { x: 125, y: 35, z: 12 }
  },
  {
    id: 'file-10492',
    fileName: 'enclosure_bottom_base.step',
    fileType: 'STEP',
    fileSizeMb: 3.5,
    status: 'PENDING',
    uploadedAt: new Date().toISOString()
  },
  {
    id: 'file-49210',
    fileName: 'corrupted_gearbox_mesh.3mf',
    fileType: '3MF',
    fileSizeMb: 52.1,
    status: 'FAILED',
    uploadedAt: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

export default function MyUploadsPage() {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchUploads = async () => {
    try {
      const response = await fetch('/api/v1/uploads');
      const data = await response.json();
      if (data.success && data.data) {
        setUploads(data.data);
      } else {
        setUploads(FALLBACK_UPLOADS);
      }
    } catch (err) {
      console.warn('Could not fetch real-time uploads, loading mock fallback data:', err);
      setUploads(FALLBACK_UPLOADS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUploads();
  }, []);

  const handleDelete = async (id: string, fileName: string) => {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/v1/uploads/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setUploads(prev => prev.filter(u => u.id !== id));
        setFeedback(`"${fileName}" has been successfully removed.`);
      }
    } catch (err) {
      console.error('Delete failed:', err);
      // Fallback local deletion
      setUploads(prev => prev.filter(u => u.id !== id));
      setFeedback(`"${fileName}" deleted from local view.`);
    } finally {
      setDeletingId(null);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const getStatusBadge = (status: UploadItem['status']) => {
    switch (status) {
      case 'ANALYZED':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-[#E8F8F5] text-[#117A65] border border-[#A3E4D7] inline-flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> ANALYZED
          </span>
        );
      case 'PENDING':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-[#FEF9E7] text-[#D4AC0D] border border-[#F9E79F] inline-flex items-center gap-1">
            <HelpCircle className="w-3 h-3 animate-pulse" /> PENDING
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-[#EBF5FB] text-[#2980B9] border border-[#AED6F1] inline-flex items-center gap-1">
            <RefreshCw className="w-3 h-3 animate-spin" /> PROCESSING
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-[#FDEDEC] text-[#C0392B] border border-[#F9D5D3] inline-flex items-center gap-1">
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
        <RefreshCw className="w-8 h-8 text-[#FF7A3D] animate-spin" />
        <p className="text-gray-500 font-medium text-xs tracking-wider uppercase font-mono">Syncing CAD Archives...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="my-uploads-module">
      {/* Toast Alert */}
      <AnimatePresence>
        {feedback && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 bg-[#8B5E3C] text-white text-xs font-semibold py-3 px-5 rounded-xl shadow-lg border border-[#F5E6D3]/20 flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4 text-[#FFF7F0]" />
            <span>{feedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-poppins font-extrabold text-[#5C3B28] tracking-tight">My Uploads</h1>
          <p className="text-gray-500 text-xs">Manage and analyze your 3D CAD schematics for physical fabrication.</p>
        </div>
        <Link 
          href="/custom-print/upload"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-xs font-bold text-white rounded-xl hover:shadow-md transition-all self-start sm:self-auto"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload File</span>
        </Link>
      </div>

      {uploads.length === 0 ? (
        <div className="bg-white border border-[#F5E6D3] rounded-3xl p-16 text-center max-w-xl mx-auto space-y-5 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-[#FFF7F0] text-[#FF7A3D] flex items-center justify-center mx-auto border border-[#F5E6D3]">
            <UploadCloud className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-poppins font-bold text-base text-[#5C3B28]">No uploads yet</h3>
            <p className="text-gray-400 text-xs max-w-xs mx-auto">Upload an STL, OBJ, STEP, or 3MF model design to get standard dimension analysis instantly.</p>
          </div>
          <Link 
            href="/custom-print/upload"
            className="inline-block px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] rounded-full hover:shadow-md transition-all"
          >
            Upload File Now
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="uploads-grid">
          {uploads.map((item) => (
            <div 
              key={item.id} 
              className="bg-white border border-[#F5E6D3] rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden group"
              id={`upload-card-${item.id}`}
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="p-2.5 rounded-xl bg-[#FFF7F0] text-[#8B5E3C] border border-[#F5E6D3]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {getStatusBadge(item.status)}
                    <span className="text-[10px] font-black uppercase text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
                      {item.fileType}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-poppins font-bold text-sm text-[#5C3B28] line-clamp-1 group-hover:text-[#FF7A3D] transition-colors" title={item.fileName}>
                    {item.fileName}
                  </h3>
                  <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
                    <span>{item.fileSizeMb.toFixed(2)} MB</span>
                    <span>{formatDate(item.uploadedAt)}</span>
                  </div>
                </div>

                {item.status === 'ANALYZED' && (
                  <div className="bg-[#FFF7F0]/60 border border-[#F5E6D3]/40 rounded-xl p-3 text-3xs font-mono space-y-2 text-[#5C3B28]/80">
                    <div className="flex items-center gap-1.5 border-b border-[#F5E6D3]/30 pb-1.5 font-bold text-gray-500 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-[#FF7A3D]" />
                      <span>Geometry Analysis</span>
                    </div>
                    {item.volumeCm3 && (
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1 text-gray-400"><Layers className="w-3 h-3" /> Volume:</span>
                        <span className="font-bold text-[#8B5E3C]">{item.volumeCm3.toFixed(1)} cm³</span>
                      </div>
                    )}
                    {item.dimensions && (
                      <div className="flex justify-between">
                        <span className="flex items-center gap-1 text-gray-400"><Maximize2 className="w-3 h-3" /> Dimensions:</span>
                        <span className="font-bold text-[#8B5E3C]">
                          {item.dimensions.x} × {item.dimensions.y} × {item.dimensions.z} mm
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {item.status === 'FAILED' && (
                  <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-3 text-[10px] text-rose-700 flex items-start gap-1.5">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>Corrupted geometry or invalid face normals. Re-verify CAD manifold properties and upload again.</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#FFF7F0] gap-3">
                <button
                  onClick={() => handleDelete(item.id, item.fileName)}
                  disabled={deletingId === item.id}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  title="Delete CAD Model"
                  id={`delete-btn-${item.id}`}
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>

                {item.status === 'ANALYZED' ? (
                  <Link
                    href={`/custom-print/configure/${item.id}?name=${encodeURIComponent(item.fileName)}&size=${item.fileSizeMb}`}
                    className="flex-grow flex items-center justify-center gap-1.5 py-2 px-3 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white text-[11px] font-black uppercase tracking-wider rounded-lg hover:shadow-xs transition-all active:scale-[0.98]"
                    id={`configure-btn-${item.id}`}
                  >
                    <span>Create Quote</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <button
                    disabled
                    className="flex-grow py-2 px-3 bg-gray-50 border border-gray-200 text-gray-400 text-[11px] font-bold uppercase tracking-wider rounded-lg cursor-not-allowed text-center"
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
