'use client';

import { useState, useEffect } from 'react';
import { 
  FileText, 
  Layers, 
  CheckCircle, 
  X, 
  CircleDollarSign,
  Clock,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

const QUOTE_TABS = ['ALL', 'PENDING', 'PRICED', 'APPROVED', 'REJECTED'];

export default function AdminQuotationsPricingDesk() {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');

  // Modals status trigger
  const [pricingQuoteId, setPricingQuoteId] = useState<string | null>(null);
  const [pricingAmount, setPricingAmount] = useState(0);
  const [pricingDate, setPricingDate] = useState('');
  const [pricingNotes, setPricingNotes] = useState('Price evaluated and approved by lab technician');
  const [pricingToast, setPricingToast] = useState<string | null>(null);

  const formatQuotation = (q: any) => ({
    id: q.id,
    fileName: q.upload?.originalName || q.upload?.fileName || q.fileName || '3D CAD Model',
    fileSizeMb: q.upload?.fileSize ? (q.upload.fileSize / (1024 * 1024)).toFixed(2) : (q.fileSizeMb || '0.35'),
    customerName: q.user ? `${q.user.firstName || ''} ${q.user.lastName || ''}`.trim() || q.user.email : (q.customerName || 'Customer'),
    material: q.material,
    color: q.color || 'Cosmic Black',
    resolution: q.resolution || 'Standard (0.20mm)',
    infill: q.infillPercentage ? `${q.infillPercentage}% Density` : (q.infill || '20% Density'),
    quantity: q.quantity || 1,
    priority: q.priority || 'MEDIUM',
    status: q.status,
    totalPrice: q.totalPrice ? Number(q.totalPrice) : null,
    validUntil: q.validUntil,
  });

  const fetchQuotations = async (isRefetch = false) => {
    if (isRefetch) {
      setLoading(true);
    }
    try {
      const res = await apiClient.get('/quotations');
      if (res.data?.success && Array.isArray(res.data.data)) {
        setQuotations(res.data.data.map(formatQuotation));
      } else {
        setQuotations([]);
      }
    } catch (e) {
      console.warn('Quotation registries fetch failed:', e);
      setQuotations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations(false);
  }, []);

  const handleOpenPricingModal = (quo: any) => {
    setPricingQuoteId(quo.id);
    setPricingAmount(quo.totalPrice || 450);
    setPricingNotes('Price evaluated and approved by lab technician');
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
    const dateFormatted = sevenDaysLater.toISOString().split('T')[0];
    setPricingDate(dateFormatted);
  };

  const handleRejectQuote = async (id: string) => {
    if (!window.confirm('Are you sure you want to decline this quotation request?')) return;
    try {
      await apiClient.patch(`/quotations/${id}/reject`, { reason: 'Declined by lab technician' });
      fetchQuotations(true);
      setPricingToast('Quotation request declined.');
    } catch (err: any) {
      console.error('Failed to reject quotation:', err);
      setPricingToast('Error declining quotation');
    }
    setTimeout(() => setPricingToast(null), 3000);
  };

  const handleCommitPricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pricingQuoteId) return;

    const payload = {
      materialCost: Math.round(Number(pricingAmount) * 0.6),
      printTimeCost: Math.round(Number(pricingAmount) * 0.4),
      totalPrice: Number(pricingAmount),
      estimatedDays: 3,
      validUntil: new Date(pricingDate).toISOString(),
      adminNotes: pricingNotes,
    };

    try {
      const res = await apiClient.patch(`/admin/quotations/${pricingQuoteId}/price`, payload);
      if (res.data?.success) {
        fetchQuotations(true);
        setPricingToast(`Pricing valuation registered for quote`);
      }
    } catch (err: any) {
      console.error('Price submission failed:', err?.response?.data || err);
      setPricingToast('Error setting quotation price');
    }

    setPricingQuoteId(null);
    setTimeout(() => setPricingToast(null), 3000);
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

  const filteredQuotes = activeTab === 'ALL'
    ? quotations
    : quotations.filter((q) => q.status.toUpperCase() === activeTab);

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Title block */}
      <div className="pixel-box p-6 bg-[#1C1410] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="pixel-badge pixel-badge-orange mb-2 inline-block">APPRAISAL DESK</span>
          <h1 className="font-pixel font-bold text-2xl sm:text-3xl text-white uppercase tracking-wide">
            Quotations Board
          </h1>
          <p className="text-xs text-gray-400 font-sans mt-0.5">
            CAD diagnostics, slicing evaluations & pricing approvals.
          </p>
        </div>
      </div>

      {pricingToast && (
        <div className="pixel-box p-4 bg-[#1C1410] text-emerald-400 text-xs font-pixel uppercase flex items-center gap-2">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>{pricingToast}</span>
        </div>
      )}

      {/* Filter tab selectors */}
      <div className="flex flex-wrap gap-2 select-none">
        {QUOTE_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-pixel uppercase tracking-wide transition-all border-2 cursor-pointer min-h-[40px] ${
              activeTab === tab
                ? 'bg-[#FF7A3D] text-white border-[#FF7A3D] shadow-[2px_2px_0px_#000]'
                : 'bg-[#1C1410] border-[var(--border-soft)] text-gray-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main card layouts */}
      {loading ? (
        <div className="pixel-box p-16 text-center bg-[#1C1410]">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-xs font-pixel text-white uppercase">Structuring diagnostic files...</p>
        </div>
      ) : filteredQuotes.length === 0 ? (
        <div className="pixel-box p-14 text-center bg-[#1C1410] max-w-lg mx-auto space-y-3">
          <FileText className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="font-pixel font-bold text-sm text-white uppercase">No slices detected</h3>
          <p className="text-xs text-gray-400 font-sans">Status match grid is currently empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredQuotes.map((quo) => (
            <div 
              key={quo.id}
              className="pixel-box p-6 bg-[#1C1410] flex flex-col justify-between space-y-6"
            >
              
              {/* Header card segment */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-mono font-bold flex-wrap gap-2">
                  <span className="text-[#FF7A3D]">{quo.id}</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 border text-[10px] uppercase font-bold ${quo.priority === 'HIGH' ? 'bg-orange-500/20 text-[#FF7A3D] border-orange-500/30' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                      {quo.priority} Priority
                    </span>
                    {getStatusBadge(quo.status)}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-3 bg-[#120D0A] border border-[var(--border-soft)] text-[#FF7A3D] shrink-0">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-pixel font-bold text-white text-xs sm:text-sm truncate uppercase leading-snug" title={quo.fileName}>
                      {quo.fileName}
                    </h4>
                    <span className="text-[10px] font-mono text-gray-400 mt-0.5 block">File size: {quo.fileSizeMb} MB</span>
                  </div>
                </div>
              </div>

              {/* Specs detailed lines */}
              <div className="grid grid-cols-2 gap-3 bg-[#120D0A] border border-[var(--border-soft)] p-3 text-[10px] font-mono uppercase tracking-wide">
                <div className="space-y-0.5">
                  <span className="text-gray-400">Selected Material</span>
                  <span className="text-[#FF7A3D] font-bold block truncate">{quo.material}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-gray-400">Color Variant</span>
                  <span className="text-gray-300 block truncate">{quo.color}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-gray-400">Resolution</span>
                  <span className="text-gray-300 block truncate">{quo.resolution}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-gray-400">Infill Density</span>
                  <span className="text-gray-300 block truncate">{quo.infill}</span>
                </div>
              </div>

              {/* Pricing breakdown summary */}
              <div className="pt-4 border-t border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Meta details */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider flex items-center gap-1 font-sans">
                    <User className="w-3.5 h-3.5 text-[#FF7A3D]" /> {quo.customerName}
                  </span>
                  <div>
                    {quo.totalPrice ? (
                      <span className="text-sm font-pixel font-bold text-[#FF7A3D] block">
                        {quo.totalPrice.toFixed(0)} BDT <span className="text-[10px] text-gray-400 uppercase font-sans">(Fulfillment cost)</span>
                      </span>
                    ) : (
                      <span className="text-xs font-pixel uppercase text-yellow-400 block">
                        Cost: Awaiting Evaluation
                      </span>
                    )}
                  </div>
                  {quo.validUntil && (
                    <span className="text-[10px] text-gray-400 font-sans block flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#FF7A3D]" /> Closes: {new Date(quo.validUntil).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {/* Pricing Actions button */}
                <div className="flex items-center gap-2 flex-wrap">
                  {quo.status.toUpperCase() === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleRejectQuote(quo.id)}
                        className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-all cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                        title="Decline Request"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenPricingModal(quo)}
                        className="pixel-btn text-xs inline-flex items-center gap-2 min-h-[44px] cursor-pointer"
                      >
                        <CircleDollarSign className="w-4 h-4" />
                        <span>Price Quote</span>
                      </button>
                    </>
                  )}
                  {quo.status.toUpperCase() === 'PRICED' && (
                    <button
                      onClick={() => handleRejectQuote(quo.id)}
                      className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-pixel uppercase transition-all cursor-pointer inline-flex items-center gap-1.5 min-h-[44px] px-3"
                    >
                      <X className="w-4 h-4" /> Decline
                    </button>
                  )}
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

      {/* PRICING EVALUATION DIALOG */}
      <AnimatePresence>
        {pricingQuoteId && (
          <>
            <div className="fixed inset-0 bg-black/80 z-45" onClick={() => setPricingQuoteId(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pixel-box p-6 bg-[#1C1410] w-full max-w-sm z-50 shadow-2xl space-y-4"
            >
              
              {/* Header */}
              <div className="pb-3 border-b border-[var(--border-soft)] flex justify-between items-center">
                <div>
                  <h4 className="font-pixel font-bold text-sm text-white uppercase">Quote Pricing</h4>
                  <span className="text-xs font-mono text-[#FF7A3D]">{pricingQuoteId}</span>
                </div>
                <button onClick={() => setPricingQuoteId(null)} className="p-1 text-gray-400 hover:text-white cursor-pointer">
                  <X className="w-5 h-5 text-[#FF7A3D]" />
                </button>
              </div>

              {/* Form bodies */}
              <form onSubmit={handleCommitPricing} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Evaluated Price (BDT)</label>
                  <input
                    type="number"
                    required
                    min={50}
                    value={pricingAmount}
                    onChange={(e) => setPricingAmount(Number(e.target.value))}
                    className="pixel-input text-xs"
                    placeholder="e.g. 1200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Quote Expiry Constraint</label>
                  <input
                    type="date"
                    required
                    value={pricingDate}
                    onChange={(e) => setPricingDate(e.target.value)}
                    className="pixel-input text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-gray-400 mb-1">Technician / Slicer Notes</label>
                  <textarea
                    rows={2}
                    value={pricingNotes}
                    onChange={(e) => setPricingNotes(e.target.value)}
                    className="pixel-input text-xs resize-none"
                    placeholder="Notes for customer..."
                  />
                </div>

                <div className="bg-[#120D0A] p-3 border border-[var(--border-soft)] text-[10px] text-gray-400 leading-normal font-sans">
                  Submitting these parameters updates customer portal notifications for checkout.
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPricingQuoteId(null)}
                    className="p-2.5 bg-[#120D0A] border border-[var(--border-soft)] text-gray-400 text-xs font-pixel uppercase px-3 min-h-[44px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="pixel-btn text-xs px-4 min-h-[44px] cursor-pointer"
                  >
                    Submit Pricing
                  </button>
                </div>

              </form>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
