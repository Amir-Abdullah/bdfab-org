'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Calendar, Compass, ShieldAlert, Cpu, CircleDollarSign, Check, X, Sparkles, Navigation } from 'lucide-react';
import apiClient from '@/lib/api-client';

const MOCK_QUOTES = [
  {
    id: 'QUO-2948',
    fileName: 'propeller_hub_assembly.stl',
    fileSizeMb: 12.4,
    material: 'Nylon Carbon Fiber',
    color: 'Cosmic Black',
    resolution: 'Standard (0.20mm)',
    infill: '40% Density',
    quantity: 2,
    priority: 'HIGH',
    status: 'PRICED',
    totalPrice: 1200,
    validUntil: '2026-06-25T23:59:59Z',
    printTrackingId: 'PRT-928'
  },
  {
    id: 'QUO-1938',
    fileName: 'miniature_goblin_warrior.obj',
    fileSizeMb: 4.8,
    material: 'SLA Photo Resin',
    color: 'Snowflake White',
    resolution: 'Fine (0.12mm)',
    infill: '20% Density',
    quantity: 5,
    priority: 'MEDIUM',
    status: 'PENDING',
    totalPrice: null,
    validUntil: null,
    printTrackingId: null
  }
];

export default function MyQuotesPage() {
  const [quotes, setQuotes] = useState<any[]>(MOCK_QUOTES);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchQuotes = async (isRefetch = false) => {
    if (isRefetch) {
      setLoading(true);
    }
    try {
      const res = await apiClient.get('/quotations');
      if (res.data?.success && res.data.data) {
        setQuotes(res.data.data);
      } else {
        setQuotes(MOCK_QUOTES);
      }
    } catch (e) {
      console.log('Using default client mock array of quotations');
      setQuotes(MOCK_QUOTES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      fetchQuotes(false);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const handleApprove = async (id: string) => {
    setActionLoading(id + '-approve');
    try {
      await apiClient.patch(`/quotations/${id}/approve`);
      // Update local state is crucial
      setQuotes((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status: 'APPROVED', printTrackingId: `PRT-${Math.floor(Math.random() * 900) + 100}` } : q))
      );
    } catch (err) {
      console.warn('API patch failed, updating local state directly for mock proofing');
      setQuotes((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status: 'APPROVED', printTrackingId: `PRT-${Math.floor(Math.random() * 900) + 100}` } : q))
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id + '-reject');
    try {
      await apiClient.patch(`/quotations/${id}/reject`);
      setQuotes((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status: 'REJECTED' } : q))
      );
    } catch (err) {
      console.warn('API patch failed, updating local state directly for mock proofing');
      setQuotes((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status: 'REJECTED' } : q))
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    let style = '';
    switch (status.toUpperCase()) {
      case 'PENDING':
        style = 'bg-yellow-100 text-yellow-800 border-yellow-200';
        break;
      case 'PRICED':
        style = 'bg-blue-100 text-blue-800 border-blue-200';
        break;
      case 'APPROVED':
        style = 'bg-emerald-100 text-emerald-800 border-emerald-200';
        break;
      case 'REJECTED':
        style = 'bg-red-100 text-red-800 border-red-200';
        break;
      default:
        style = 'bg-gray-100 text-gray-800 border-gray-200';
    }
    return (
      <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 border rounded-full tracking-wider ${style}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-poppins font-black text-2xl text-[#5C3B28] tracking-tight">My Quotes</h2>
          <p className="text-xs text-gray-400 font-sans mt-0.5">Approve, reject, or preview slicing cost projections for uploaded 3D meshes.</p>
        </div>

        <Link
          href="/custom-print"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#FFF7F0] border border-[#F5E6D3] text-[#8B5E3C] hover:text-[#FF7A3D] text-xs font-bold rounded-xl transition-all"
        >
          <Sparkles className="w-4 h-4 text-[#FF7A3D]" />
          <span>Upload New CAD Model</span>
        </Link>
      </div>

      {loading ? (
        <div className="bg-white border border-[#F5E6D3] rounded-3xl p-16 text-center">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D]">Indexing quote tables...</p>
        </div>
      ) : quotes.length === 0 ? (
        <div className="bg-white border border-[#F5E6D3] rounded-3xl p-16 text-center max-w-lg mx-auto">
          <FileText className="w-12 h-12 text-[#FF7A3D] mx-auto mb-4" />
          <h3 className="font-poppins font-bold text-base text-[#5C3B28]">No quotations requested</h3>
          <p className="text-xs text-gray-400 font-sans mt-1.5">
            You do not have any active custom-print pricing quotients. Convert a STEP/STL mesh using our slicing analyzer.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quotes.map((quote) => (
            <div
              key={quote.id}
              className="bg-white border border-[#F5E6D3] hover:border-[#FF7A3D]/40 rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between space-y-6"
            >
              
              {/* Header section with fileName */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-extrabold text-[#8B5E3C]">{quote.id}</span>
                  <div className="flex gap-1.5 items-center">
                    <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${quote.priority === 'HIGH' ? 'bg-orange-100 text-[#FF7A3D]' : 'bg-gray-100 text-gray-500'}`}>
                      {quote.priority} Priority
                    </span>
                    {getStatusBadge(quote.status)}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-3 bg-[#FFF7F0] rounded-2xl border border-[#F5E6D3] text-[#FF7A3D] shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-poppins font-black text-sm text-[#5C3B28] truncate leading-tight" title={quote.fileName}>
                      {quote.fileName}
                    </h3>
                    {quote.fileSizeMb && (
                      <span className="text-[10px] font-mono text-gray-400 mt-1 block">Volume size: {quote.fileSizeMb} MB</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Tag sections for materials/colors */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#FFF7F0] text-3xs font-extrabold uppercase tracking-wide">
                <div className="space-y-1">
                  <span className="text-gray-400 font-bold font-sans">Material Block</span>
                  <span className="text-[#8B5E3C] font-semibold bg-orange-50/60 border border-[#F5E6D3]/40 px-2 py-1 rounded-md block truncate">
                    {quote.material}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-gray-400 font-bold font-sans">Color Pigment</span>
                  <span className="text-gray-700 font-semibold bg-[#FFF7F0]/60 border border-[#F5E6D3]/40 px-2 py-1 rounded-md block truncate">
                    {quote.color}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-gray-400 font-bold font-sans">Layer Resolution</span>
                  <span className="text-gray-600 font-mono bg-gray-50 border border-[#F2F2F2] px-2 py-1 rounded-md block truncate">
                    {quote.resolution}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-gray-400 font-bold font-sans">Infill Density</span>
                  <span className="text-gray-600 font-mono bg-gray-50 border border-[#F2F2F2] px-2 py-1 rounded-md block truncate">
                    {quote.infill}
                  </span>
                </div>
              </div>

              {/* Pricing breakdown & buttons */}
              <div className="pt-4 border-t border-[#FFF7F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                
                {/* Total price or Awaiting status */}
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block tracking-wider">Manufacturing Budget</span>
                  <span className="font-mono text-xl font-black text-[#FF7A3D]">
                    {quote.totalPrice ? `${quote.totalPrice.toFixed(0)} BDT` : 'Awaiting Pricing'}
                  </span>
                  {quote.validUntil && (
                    <span className="text-4xs text-gray-400 font-bold font-sans block mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-orange-400" /> Max Until: {new Date(quote.validUntil).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}
                    </span>
                  )}
                </div>

                {/* Conditional Actions */}
                <div className="flex gap-2">
                  
                  {/* PRICED state actions */}
                  {quote.status.toUpperCase() === 'PRICED' && (
                    <>
                      <button
                        onClick={() => handleReject(quote.id)}
                        disabled={actionLoading !== null}
                        className="p-2.5 bg-red-50 hover:bg-red-100/80 text-red-600 rounded-xl transition-all border border-red-200 cursor-pointer disabled:opacity-50"
                        title="Decline Quote"
                      >
                        <X className="w-4.5 h-4.5" />
                      </button>
                      <button
                        onClick={() => handleApprove(quote.id)}
                        disabled={actionLoading !== null}
                        className="px-4 py-2.5 bg-[#8B5E3C] hover:bg-[#FF7A3D] hover:shadow-sm text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" /> Approve Quote
                      </button>
                    </>
                  )}

                  {/* APPROVED state action */}
                  {quote.status.toUpperCase() === 'APPROVED' && (
                    <Link
                      href={`/custom-print/tracking/${quote.printTrackingId || quote.id}`}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                    >
                      <Navigation className="w-4 h-4 rotate-45" /> Track Print Job
                    </Link>
                  )}

                </div>

              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
