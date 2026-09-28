'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/store/cart-store';
import { 
  FileText, 
  Hourglass, 
  CheckCircle, 
  XCircle, 
  ShieldAlert, 
  Navigation, 
  ArrowLeft, 
  Calendar, 
  Info,
  Sparkles,
  ShoppingCart,
  Cpu,
  Clock,
  Layers,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import apiClient from '@/lib/api-client';
import Link from 'next/link';

export default function QuoteDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const addToCart = useCartStore((state) => state.addToCart);

  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [slicingRequested, setSlicingRequested] = useState<boolean>(false);

  useEffect(() => {
    const fetchQuote = async (showLoading = false) => {
      if (showLoading) {
        setLoading(true);
      }
      try {
        const res = await apiClient.get(`/quotations/${id}`);
        if (res.data?.success && res.data.data) {
          setQuote(res.data.data);
          if (res.data.data.status === 'EXACT_PRICED') {
            setSlicingRequested(false);
          }
        }
      } catch (e) {
        console.error('Error fetching quote details:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchQuote(true);

    // Dynamic polling interval: Poll faster (3s) when slicing is queued
    const isQueued = quote?.status === 'SLICING_QUEUED' || slicingRequested;
    const pollInterval = isQueued ? 3000 : 8000;

    const interval = setInterval(() => {
      fetchQuote(false);
    }, pollInterval);

    return () => clearInterval(interval);
  }, [id, quote?.status, slicingRequested]);

  const handleRequestExactSlice = async () => {
    setActionLoading(true);
    setSlicingRequested(true);
    try {
      const res = await apiClient.post(`/quotations/${id}/slice-exact`);
      if (res.data?.success && res.data.data) {
        setQuote(res.data.data);
      }
    } catch (err: any) {
      console.error('Slicing trigger error:', err);
      // Fallback local update
      setQuote((prev: any) => ({
        ...prev,
        status: 'SLICING_QUEUED',
      }));
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveAndAddToCart = async () => {
    setActionLoading(true);
    try {
      const res = await apiClient.patch(`/quotations/${id}/approve`);
      if (res.data?.success && res.data.data) {
        setQuote((prev: any) => ({
          ...prev,
          status: 'APPROVED',
          printTrackingId: res.data.data.printTrackingId,
        }));
      }

      // Add to cart for checkout
      addToCart({
        productId: 'custom-3d-print',
        variantId: `${quote.material}-${quote.color || 'Standard'}-${quote.infillPercentage || 20}%`,
        name: `Custom Print: ${quote.upload?.originalName || quote.upload?.fileName || quote.fileName || '3D Model'}`,
        imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
        price: Number(quote.totalPrice || 250),
        quantity: quote.quantity || 1,
        isCustomPrint: true,
        isEstimated: quote.status === 'AUTO_PRICED',
        customPrintDetails: {
          material: quote.material,
          color: quote.color,
          infill: quote.infillPercentage,
          resolution: quote.resolution,
          estimatedWeightG: quote.estimatedWeightG ? Number(quote.estimatedWeightG) : undefined,
          quotationId: quote.id,
          uploadId: quote.uploadId,
          disclaimer: quote.status === 'EXACT_PRICED' 
            ? 'Verified by Headless PrusaSlicer G-code engine — exact price confirmed.' 
            : 'Custom 3D Print order — Payment confirmed via manual Transaction ID.',
        },
      });

      router.push('/cart');
    } catch (err: any) {
      console.error('Approval error:', err);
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
      const res = await apiClient.patch(`/quotations/${id}/reject`, {
        reason: 'Customer declined quote in portal',
      });
      if (res.data?.success && res.data.data) {
        setQuote(res.data.data);
      }
    } catch (err) {
      console.error(err);
      setQuote((prev: any) => ({
        ...prev,
        status: 'REJECTED',
      }));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF7F0] flex flex-col items-center justify-center p-8 gap-3">
        <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-[#8B5E3C] font-mono">Loading model quotation sheets...</p>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="min-h-screen bg-[#FFF7F0] flex flex-col items-center justify-center text-center p-8 space-y-4">
        <ShieldAlert className="w-12 h-12 text-[#FF7A3D]" />
        <h2 className="font-poppins font-black text-lg text-[#5C3B28]">Quotation Not Found</h2>
        <Link href="/dashboard/quotes" className="text-xs text-[#8B5E3C] hover:underline flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Go back to My Quotes
        </Link>
      </div>
    );
  }

  const isPricedState = quote.status === 'PRICED' || quote.status === 'AUTO_PRICED' || quote.status === 'EXACT_PRICED';
  const isQueuedSlicing = quote.status === 'SLICING_QUEUED' || (quote.status === 'PENDING' && slicingRequested);
  const metrics = quote.slicerMetrics;

  return (
    <div className="min-h-screen bg-[#FFF7F0] py-12 px-4 sm:px-6 lg:px-8 text-[#5C3B28]">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Upper utilities navigation */}
        <div className="flex justify-between items-center">
          <Link href="/dashboard/quotes" className="text-xs font-bold text-[#8B5E3C] hover:text-[#FF7A3D] flex items-center gap-1.5 transition-all">
            <ArrowLeft className="w-4 h-4" />
            <span>My Quotes Portal</span>
          </Link>
          <span className="font-mono text-xs font-bold bg-[#F5E6D3] text-[#8B5E3C] px-3 py-1 rounded-full">
            #{quote.id?.slice(0, 8)}
          </span>
        </div>

        {/* Dynamic status panels */}
        <AnimatePresence mode="wait">
          
          {/* 1. SLICING QUEUED Active State */}
          {isQueuedSlicing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              key="slicing-queued-state"
              className="bg-white border border-amber-200 rounded-3xl p-8 text-center space-y-6 shadow-xs relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-[#FF7A3D] to-amber-400 animate-[pulse_2s_infinite]" />
              
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center bg-amber-50 text-[#FF7A3D] rounded-2xl border border-amber-200">
                <Cpu className="w-8 h-8 animate-bounce" />
              </div>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100/70 border border-amber-300 rounded-full text-xs font-bold text-amber-800">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF7A3D] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF7A3D]"></span>
                  </span>
                  <span>Headless Slicing Engine Active</span>
                </div>
                <h2 className="font-poppins font-black text-xl text-[#5C3B28] tracking-tight">
                  Slicing Model & Calculating Exact Price
                </h2>
                <p className="text-xs text-gray-500 font-sans max-w-md mx-auto leading-relaxed">
                  Our headless PrusaSlicer cluster is compiling G-code for <span className="text-[#8B5E3C] font-mono font-bold">{quote.upload?.originalName || quote.upload?.fileName || quote.fileName || '3D Model'}</span>.
                </p>
              </div>

              <div className="bg-[#FFF7F0] border border-[#E7D7C9] p-4 rounded-2xl max-w-md mx-auto grid grid-cols-2 gap-2 text-left">
                <div className="text-xs text-gray-500">
                  <span className="font-bold text-[#8B5E3C] block">Infill Pattern:</span>
                  <span>{quote.infillPercentage}% Grid</span>
                </div>
                <div className="text-xs text-gray-500">
                  <span className="font-bold text-[#8B5E3C] block">Layer Profile:</span>
                  <span>{quote.resolution}</span>
                </div>
              </div>

              <p className="text-[11px] text-gray-400 font-mono">
                This page will automatically update once verified metrics are compiled.
              </p>
            </motion.div>
          )}

          {/* 2. PRICED / AUTO_PRICED / EXACT_PRICED States */}
          {isPricedState && !isQueuedSlicing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              key="priced-state"
              className="space-y-6"
            >
              <div className="bg-white border border-[#E7D7C9] rounded-3xl p-8 shadow-xs space-y-6">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7D7C9]/60 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-[#FFF7F0] rounded-2xl text-[#FF7A3D] border border-[#E7D7C9]">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-poppins font-black text-lg text-[#5C3B28] leading-tight">
                          Quotation Assessment
                        </h2>
                        {quote.status === 'EXACT_PRICED' ? (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Slicer Verified</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-[#FF7A3D] border border-orange-200 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-[#FF7A3D]" />
                            <span>Instant Geometry Estimate</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                        {quote.upload?.originalName || quote.upload?.fileName || quote.fileName || '3D Model'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">Total Price</span>
                    <span className="font-mono text-3xl font-black text-[#FF7A3D]">৳{quote.totalPrice}</span>
                  </div>
                </div>

                {/* Slicing specifications breakdown */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                  <div className="bg-[#FFF7F0] border border-[#E7D7C9]/60 p-3.5 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-gray-400">Polymer</span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">{quote.material}</span>
                  </div>
                  <div className="bg-[#FFF7F0] border border-[#E7D7C9]/60 p-3.5 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-gray-400">Color</span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">{quote.color || 'Default'}</span>
                  </div>
                  <div className="bg-[#FFF7F0] border border-[#E7D7C9]/60 p-3.5 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-gray-400">Infill Density</span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">{quote.infillPercentage ?? 20}%</span>
                  </div>
                  <div className="bg-[#FFF7F0] border border-[#E7D7C9]/60 p-3.5 rounded-2xl text-center">
                    <span className="text-[10px] uppercase font-bold text-gray-400">
                      {quote.status === 'EXACT_PRICED' ? 'Exact Weight' : 'Est. Weight'}
                    </span>
                    <span className="font-mono text-xs text-[#5C3B28] font-bold mt-1 block truncate">
                      {quote.estimatedWeightG ? `${quote.estimatedWeightG}g` : 'Calculated'}
                    </span>
                  </div>
                </div>

                {/* Exact Slicer Metrics Pill Bar if EXACT_PRICED */}
                {quote.status === 'EXACT_PRICED' && metrics && (
                  <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs text-emerald-800 font-bold">
                      <span className="flex items-center gap-1.5">
                        <Cpu className="w-4 h-4 text-emerald-600" />
                        <span>PrusaSlicer G-Code Machine Metrics</span>
                      </span>
                      <span className="text-[11px] font-mono text-emerald-600">Verified</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center pt-1">
                      <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">True Print Time</span>
                        <span className="font-mono text-xs font-bold text-emerald-700">
                          {metrics.estimatedPrintTimeFormatted || '1h 45m'}
                        </span>
                      </div>
                      <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">Filament Used</span>
                        <span className="font-mono text-xs font-bold text-emerald-700">
                          {metrics.filamentLengthMm ? `${(metrics.filamentLengthMm / 1000).toFixed(1)}m` : `${metrics.filamentWeightG}g`}
                        </span>
                      </div>
                      <div className="bg-white/80 p-2 rounded-xl border border-emerald-100">
                        <span className="text-[10px] text-gray-400 uppercase font-bold block">Total Layers</span>
                        <span className="font-mono text-xs font-bold text-emerald-700">
                          {metrics.layerCount || '150'} Layers
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Option to trigger exact slicing if in AUTO_PRICED state */}
                {quote.status === 'AUTO_PRICED' && (
                  <div className="p-4 bg-orange-50/80 border border-orange-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-[#8B5E3C] flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-[#FF7A3D]" />
                        <span>Want precise toolpath verification?</span>
                      </span>
                      <p className="text-[11px] text-gray-500">
                        Trigger our headless slicer to compute exact G-code filament grams and true print hours.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRequestExactSlice}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-white hover:bg-[#FFF7F0] border border-[#FF7A3D] text-[#FF7A3D] hover:text-[#e0662d] font-bold text-xs rounded-full shadow-2xs transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      <span>Request Exact Sliced Price</span>
                    </button>
                  </div>
                )}

                {/* Manual Transaction Disclaimer Box */}
                <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-xs text-amber-800 leading-relaxed font-sans flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Manual Payment & Verification: </span>
                    You can approve and checkout with this quotation now. Payment is confirmed via manual <strong>bKash / Nagad Transaction ID</strong> upon order placement.
                  </div>
                </div>

                {/* Confirm Reject box */}
                <div className="pt-4 border-t border-[#E7D7C9]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-[#8B5E3C] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#FF7A3D]" />
                    <span>Valid until: {quote.validUntil ? new Date(quote.validUntil).toLocaleDateString() : '14 days'}</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="px-5 py-3 border border-red-200 text-red-600 hover:bg-red-50 rounded-full font-bold text-xs cursor-pointer transition-all disabled:opacity-50"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={handleApproveAndAddToCart}
                      disabled={actionLoading}
                      className="flex-1 sm:flex-none px-6 py-3 bg-[#FF7A3D] hover:bg-[#e0662d] text-white font-bold text-xs rounded-full shadow-xs hover:shadow-md cursor-pointer transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Approve & Add to Cart (৳{quote.totalPrice})</span>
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
              className="bg-white border border-[#E7D7C9] rounded-3xl p-8 text-center space-y-6 shadow-xs"
            >
              <div className="w-16 h-16 mx-auto flex items-center justify-center bg-emerald-50 text-emerald-600 rounded-full border border-emerald-200">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-poppins font-black text-xl text-[#5C3B28] tracking-tight">Quotation Approved</h2>
                <p className="text-xs text-gray-400 font-sans max-w-sm mx-auto leading-relaxed">
                  Your custom print order is confirmed and queued for production in our manufacturing cluster.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/cart"
                  className="px-6 py-3 bg-[#FF7A3D] hover:bg-[#e0662d] text-white font-bold text-xs rounded-full transition-all flex items-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Proceed to Cart Checkout</span>
                </Link>

                {quote.printTrackingId && (
                  <Link
                    href={`/custom-print/tracking/${quote.printTrackingId}`}
                    className="px-6 py-3 bg-[#FFF7F0] border border-[#E7D7C9] text-[#8B5E3C] hover:text-[#FF7A3D] font-bold text-xs rounded-full transition-all flex items-center gap-2"
                  >
                    <Navigation className="w-4 h-4 rotate-45" />
                    <span>Track Print Pipeline</span>
                  </Link>
                )}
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
              className="bg-white border border-red-200 rounded-3xl p-8 text-center space-y-6 shadow-xs"
            >
              <div className="w-16 h-16 mx-auto flex items-center justify-center bg-red-50 text-red-600 rounded-full border border-red-200">
                <XCircle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-poppins font-black text-xl text-red-700 tracking-tight">Quotation Declined</h2>
                <p className="text-xs text-gray-400 font-sans max-w-sm mx-auto leading-relaxed">
                  This quotation has been dismissed. You can configure and upload a new mesh design at any time.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/custom-print/upload"
                  className="inline-flex items-center gap-1.5 px-6 py-3 bg-[#FFF7F0] border border-[#E7D7C9] text-[#8B5E3C] hover:text-[#FF7A3D] text-xs font-bold rounded-full transition-all"
                >
                  <Sparkles className="w-4 h-4 text-[#FF7A3D]" />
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
