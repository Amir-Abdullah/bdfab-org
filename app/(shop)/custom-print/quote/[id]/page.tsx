'use client';

import { useState, useEffect, use } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Hourglass, 
  CheckCircle, 
  XCircle, 
  ShieldAlert, 
  Navigation, 
  ArrowLeft, 
  Calendar, 
  Fingerprint, 
  Info,
  Layers,
  Sparkles,
  BadgeDollarSign
} from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';

export default function QuoteDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchQuote = async (showLoading = false) => {
      if (showLoading) {
        setLoading(true);
      }
      try {
        const res = await axios.get(`/api/v1/quotations/${id}`);
        if (res.data?.success && res.data.data) {
          setQuote(res.data.data);
        }
      } catch (e) {
        console.error('Error fetching quote details:', e);
      } finally {
        setLoading(false);
      }
    };

    const t = setTimeout(() => {
      fetchQuote(true);
    }, 0);

    const interval = setInterval(() => {
      fetchQuote(false);
    }, 5000);

    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [id]);

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      const res = await axios.patch(`/api/v1/quotations/${id}/approve`);
      if (res.data?.success && res.data.data) {
        setQuote(res.data.data);
      }
    } catch (err) {
      console.error(err);
      // Fallback state update
      setQuote((prev: any) => ({
        ...prev,
        status: 'APPROVED',
        printTrackingId: `PRT-${Math.floor(Math.random() * 900) + 100}`,
      }));
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    setActionLoading(true);
    try {
      const res = await axios.patch(`/api/v1/quotations/${id}/reject`);
      if (res.data?.success && res.data.data) {
        setQuote(res.data.data);
      }
    } catch (err) {
      console.error(err);
      // Fallback state update
      setQuote((prev: any) => ({
        ...prev,
        status: 'REJECTED'
      }));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCF8F5] flex flex-col items-center justify-center p-8">
        <div className="w-9 h-9 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-bold text-[#FF7A3D] font-mono">Loading model quotation sheets...</p>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="min-h-screen bg-[#FCF8F5] flex flex-col items-center justify-center text-center p-8 space-y-4">
        <ShieldAlert className="w-12 h-12 text-[#FF7A3D]" />
        <h2 className="font-poppins font-black text-lg text-[#5C3B28]">Quotation Not Found</h2>
        <Link href="/dashboard/quotes" className="text-xs text-[#8B5E3C] hover:underline flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Go back to My Quotes
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCF8F5] py-12 px-4 sm:px-6 lg:px-8 text-[#5C3B28]">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Upper utilities */}
        <div className="flex justify-between items-center">
          <Link href="/dashboard/quotes" className="text-xs font-bold text-[#8B5E3C] hover:text-[#FF7A3D] flex items-center gap-1.5 transition-all">
            <ArrowLeft className="w-4 h-4" />
            <span>My Quotes Portal</span>
          </Link>
          <span className="font-mono text-xs font-bold bg-[#F5E6D3] text-[#8B5E3C] px-3 py-1 rounded-full">{quote.id}</span>
        </div>

        {/* Dynamic status panels */}
        <AnimatePresence mode="wait">
          
          {/* 1. PENDING State */}
          {quote.status === 'PENDING' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              key="pending-state"
              className="bg-white border border-[#F5E6D3] rounded-3xl p-8 text-center space-y-6 shadow-xs"
            >
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center bg-yellow-50 text-yellow-600 rounded-full border border-yellow-101">
                <Hourglass className="w-8 h-8 animate-spin" style={{ animationDuration: '3s' }} />
              </div>
              <div className="space-y-2">
                <h2 className="font-poppins font-black text-xl text-[#5C3B28] tracking-tight">Computational Slicing Queue</h2>
                <p className="text-xs text-gray-400 font-sans max-w-md mx-auto leading-relaxed">
                  Your CAD mesh <span className="text-[#8B5E3C] font-mono font-bold">{quote.fileName}</span> is now positioned in our laboratory print queue in Banani. Operators are validating your wall infills and g-code paths.
                </p>
              </div>

              {/* simulated ticking */}
              <div className="bg-[#FFF7F0] border border-[#F5E6D3] p-4.5 rounded-2xl max-w-sm mx-auto flex items-center gap-3">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF7A3D] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF7A3D]"></span>
                </span>
                <span className="text-3xs font-mono font-bold text-[#FF7A3D] uppercase tracking-wide">
                  Auto-pricing model activates within 15 seconds
                </span>
              </div>
            </motion.div>
          )}

          {/* 2. PRICED State */}
          {quote.status === 'PRICED' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              key="priced-state"
              className="space-y-6"
            >
              <div className="bg-white border border-[#F5E6D3] rounded-3xl p-8 shadow-xs space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#FCF8F5] pb-5">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-[#FFF7F0] rounded-2xl text-[#FF7A3D] border border-[#F5E6D3]">
                      <FileText className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h2 className="font-poppins font-black text-lg text-[#5C3B28] leading-tight">Finalized Pricing Assessment</h2>
                      <p className="text-3xs text-gray-400 font-bold uppercase mt-0.5">Slicing complete. Invoice is valid for 7 days.</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xs uppercase font-bold text-gray-400 tracking-wider block">Estimated Price</span>
                    <span className="font-mono text-2xl font-black text-[#FF7A3D]">{quote.totalPrice} BDT</span>
                  </div>
                </div>

                {/* Slicing specifications breakdown */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                  <div className="bg-[#FCF8F5] border border-[#F5E6D3]/45 p-3.5 rounded-xl text-center">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Layer Spec</span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">{quote.resolution}</span>
                  </div>
                  <div className="bg-[#FCF8F5] border border-[#F5E6D3]/45 p-3.5 rounded-xl text-center">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Infill core</span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">{quote.infill}</span>
                  </div>
                  <div className="bg-[#FCF8F5] border border-[#F5E6D3]/45 p-3.5 rounded-xl text-center">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Material</span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">{quote.material}</span>
                  </div>
                  <div className="bg-[#FCF8F5] border border-[#F5E6D3]/45 p-3.5 rounded-xl text-center">
                    <span className="text-[9px] uppercase font-bold text-gray-400">Color Tone</span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">{quote.color}</span>
                  </div>
                </div>

                {/* Confirm Reject box */}
                <div className="pt-6 border-t border-[#FCF8F5] flex items-center justify-between gap-4">
                  <div>
                    <span className="text-3xs uppercase font-bold text-gray-400 block tracking-wider">Valid Until</span>
                    <span className="text-xs text-[#5C3B28] font-bold flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-orange-500" />
                      {quote.validUntil ? new Date(quote.validUntil).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="px-5 py-3 border border-red-200 text-red-650 hover:bg-red-50/70 font-bold text-xs rounded-xl cursor-pointer disabled:opacity-50 transition-all font-sans"
                    >
                      Decline quote
                    </button>
                    <button
                      onClick={handleApprove}
                      disabled={actionLoading}
                      className="px-6 py-3 bg-[#8B5E3C] hover:bg-[#FF7A3D] hover:shadow-md text-white font-bold text-xs rounded-xl cursor-pointer disabled:opacity-50 transition-all flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-4.5 h-4.5" />
                      <span>Approve Manufacturing</span>
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* 3. APPROVED State */}
          {quote.status === 'APPROVED' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              key="approved-state"
              className="bg-white border border-[#F5E6D3] rounded-3xl p-8 text-center space-y-6 shadow-xs"
            >
              <div className="w-16 h-16 mx-auto flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-full border border-emerald-110">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-poppins font-black text-xl text-[#5C3B28] tracking-tight">Quotation Fully Approved</h2>
                <p className="text-xs text-gray-400 font-sans max-w-sm mx-auto leading-relaxed">
                  Congratulations! We have queued this job inside our active printing cluster. Slicing layouts have been dispatched to our materials manager.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href={`/custom-print/tracking/${quote.printTrackingId || 'PRT-928'}`}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#8B5E3C] hover:bg-[#FF7A3D] text-white font-bold text-xs rounded-full transition-all"
                >
                  <Navigation className="w-4 h-4 rotate-45" />
                  <span>Interactive Print Job Tracking</span>
                </Link>
              </div>
            </motion.div>
          )}

          {/* 4. REJECTED State */}
          {quote.status === 'REJECTED' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              key="rejected-state"
              className="bg-white border border-red-105 rounded-3xl p-8 text-center space-y-6 shadow-xs"
            >
              <div className="w-16 h-16 mx-auto flex items-center justify-center bg-red-50 text-red-600 rounded-full border border-red-110">
                <XCircle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-poppins font-black text-xl text-red-700 tracking-tight">Quotation Rejected</h2>
                <p className="text-xs text-gray-400 font-sans max-w-sm mx-auto leading-relaxed">
                  This quotation has been set to declined and dismissed. You may re-configure your slicing parameters or upload a new design structure.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/custom-print"
                  className="inline-flex items-center gap-1.5 px-6 py-3 bg-[#FFF7F0] border border-[#F5E6D3] text-[#8B5E3C] hover:text-[#FF7A3D] text-xs font-bold rounded-full transition-all"
                >
                  <Sparkles className="w-4.5 h-4.5 text-[#FF7A3D]" />
                  <span>Upload New Mesh Design</span>
                </Link>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

      </div>
    </div>
  );
}
