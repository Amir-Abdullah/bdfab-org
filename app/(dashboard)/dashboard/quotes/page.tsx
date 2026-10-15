'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Calendar, ShieldAlert, Cpu, CircleDollarSign, Check, X, Sparkles, Navigation } from 'lucide-react';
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
    let badgeClass = 'pixel-badge';
    switch (status.toUpperCase()) {
      case 'PENDING':
        badgeClass = 'pixel-badge pixel-badge-gold';
        break;
      case 'PRICED':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      case 'APPROVED':
        badgeClass = 'pixel-badge pixel-badge-mint';
        break;
      case 'REJECTED':
        badgeClass = 'pixel-badge bg-rose-600 text-white';
        break;
      default:
        badgeClass = 'pixel-badge';
    }
    return (
      <span className={badgeClass}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Upper header */}
      <div className="pixel-box p-6 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">FABRICATION QUOTES</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-[var(--text-primary)] uppercase tracking-wide">
            My Quotes
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Approve, reject, or preview slicing cost projections for uploaded 3D meshes.
          </p>
        </div>

        <Link
          href="/custom-print"
          className="pixel-btn text-xs inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px]"
        >
          <Sparkles className="w-4 h-4" />
          <span>Upload CAD Model</span>
        </Link>
      </div>

      {loading ? (
        <div className="pixel-box p-16 text-center bg-[var(--bg-surface)]">
          <div className="w-8 h-8 border-3 border-[var(--border-main)] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-[var(--text-primary)] uppercase">Indexing quote tables...</p>
        </div>
      ) : quotes.length === 0 ? (
        <div className="pixel-box p-16 text-center max-w-lg mx-auto bg-[var(--bg-surface)] space-y-4">
          <FileText className="w-12 h-12 text-[var(--border-main)] mx-auto" />
          <h3 className="font-pixel font-bold text-lg text-[var(--text-primary)] uppercase">No quotations requested</h3>
          <p className="text-xs text-[var(--text-muted)] font-sans">
            You do not have any active custom-print pricing quotients. Convert a STEP/STL mesh using our slicing analyzer.
          </p>
          <Link href="/custom-print" className="pixel-btn text-xs inline-block min-h-[44px]">
            Request Slicing Quote
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quotes.map((quote) => (
            <div
              key={quote.id}
              className="pixel-box p-6 bg-[var(--bg-surface)] flex flex-col justify-between space-y-6"
            >
              
              {/* Header section with fileName */}
              <div className="space-y-3">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--border-main)]">{quote.id}</span>
                  <div className="flex gap-2 items-center flex-wrap">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${quote.priority === 'HIGH' ? 'bg-orange-500/15 border-orange-500/30 text-[#FF7A3D]' : 'bg-[var(--bg-primary)] border-[var(--border-soft)] text-[var(--text-muted)]'}`}>
                      {quote.priority} Priority
                    </span>
                    {getStatusBadge(quote.status)}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-soft)] text-[var(--border-main)] shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-pixel font-bold text-sm text-[var(--text-primary)] truncate uppercase leading-snug" title={quote.fileName}>
                      {quote.fileName}
                    </h3>
                    {quote.fileSizeMb && (
                      <span className="text-[10px] font-mono text-[var(--text-muted)] mt-1 block">Volume size: {quote.fileSizeMb} MB</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Tag sections for materials/colors */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border-soft)] text-[10px] font-bold uppercase tracking-wide">
                <div className="space-y-1">
                  <span className="text-[var(--text-muted)] font-sans">Material Block</span>
                  <span className="text-[var(--text-primary)] bg-[var(--bg-primary)] border border-[var(--border-soft)] px-2 py-1 block truncate">
                    {quote.material}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[var(--text-muted)] font-sans">Color Pigment</span>
                  <span className="text-[var(--text-primary)] bg-[var(--bg-primary)] border border-[var(--border-soft)] px-2 py-1 block truncate">
                    {quote.color}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[var(--text-muted)] font-sans">Layer Resolution</span>
                  <span className="text-[var(--text-primary)] font-mono bg-[var(--bg-primary)] border border-[var(--border-soft)] px-2 py-1 block truncate">
                    {quote.resolution}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[var(--text-muted)] font-sans">Infill Density</span>
                  <span className="text-[var(--text-primary)] font-mono bg-[var(--bg-primary)] border border-[var(--border-soft)] px-2 py-1 block truncate">
                    {quote.infill}
                  </span>
                </div>
              </div>

              {/* Pricing breakdown & buttons */}
              <div className="pt-4 border-t border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                
                {/* Total price or Awaiting status */}
                <div>
                  <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block tracking-wider font-sans">Manufacturing Budget</span>
                  <span className="font-pixel text-xl font-bold text-[var(--border-main)]">
                    {quote.totalPrice ? `${quote.totalPrice.toFixed(0)} BDT` : 'Awaiting Pricing'}
                  </span>
                  {quote.validUntil && (
                    <span className="text-[10px] text-[var(--text-muted)] font-sans mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-orange-400" /> Max Until: {new Date(quote.validUntil).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}
                    </span>
                  )}
                </div>

                {/* Conditional Actions */}
                <div className="flex gap-2 items-center flex-wrap">
                  
                  {/* PRICED state actions */}
                  {quote.status.toUpperCase() === 'PRICED' && (
                    <>
                      <button
                        onClick={() => handleReject(quote.id)}
                        disabled={actionLoading !== null}
                        className="p-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 transition-all cursor-pointer disabled:opacity-50 min-h-[44px] min-w-[44px] flex items-center justify-center"
                        title="Decline Quote"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleApprove(quote.id)}
                        disabled={actionLoading !== null}
                        className="pixel-btn text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 min-h-[44px]"
                      >
                        <Check className="w-4 h-4" />
                        <span>Approve Quote</span>
                      </button>
                    </>
                  )}

                  {/* APPROVED state action */}
                  {quote.status.toUpperCase() === 'APPROVED' && (
                    <Link
                      href={`/custom-print/tracking/${quote.printTrackingId || quote.id}`}
                      className="pixel-btn text-xs inline-flex items-center gap-2 bg-[#2EE6A6] text-[#1C1410] border-[var(--border-main)] min-h-[44px]"
                    >
                      <Navigation className="w-4 h-4 rotate-45" />
                      <span>Track Print Job</span>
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
