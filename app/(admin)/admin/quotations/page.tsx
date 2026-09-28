'use client';

import { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  User, 
  DollarSign, 
  Layers, 
  CheckCircle, 
  X, 
  Sparkles, 
  CircleDollarSign,
  MonitorPlay,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';

const MOCK_QUOTATIONS = [
  {
    id: 'QUO-2948',
    fileName: 'propeller_hub_assembly.stl',
    fileSizeMb: 12.4,
    customerName: 'Imtiaz Rezwan',
    material: 'Nylon Carbon Fiber',
    color: 'Cosmic Black',
    resolution: 'Standard (0.20mm)',
    infill: '40% Density',
    quantity: 2,
    priority: 'HIGH',
    status: 'PENDING',
    totalPrice: null,
    validUntil: null,
  },
  {
    id: 'QUO-1938',
    fileName: 'miniature_goblin_warrior.obj',
    fileSizeMb: 4.8,
    customerName: 'Nafis Ahmed',
    material: 'SLA Photo Resin',
    color: 'Snowflake White',
    resolution: 'Fine (0.12mm)',
    infill: '20% Density',
    quantity: 5,
    priority: 'MEDIUM',
    status: 'PRICED',
    totalPrice: 1200,
    validUntil: '2026-06-25T23:59:59Z',
  },
  {
    id: 'QUO-4859',
    fileName: 'scaffold_hinge_mount.step',
    fileSizeMb: 18.2,
    customerName: 'Rakibul Hasan',
    material: 'PETG Polyester',
    color: 'Industrial Grey',
    resolution: 'Fast Draft (0.32mm)',
    infill: '30% Density',
    quantity: 1,
    priority: 'HIGH',
    status: 'APPROVED',
    totalPrice: 2400,
    validUntil: '2026-06-18T23:59:59Z',
  },
  {
    id: 'QUO-5049',
    fileName: 'test_cube_calib.stl',
    fileSizeMb: 0.8,
    customerName: 'Tanvir Hossain',
    material: 'PLA (Polylactic Acid)',
    color: 'Siren Red',
    resolution: 'Standard (0.20mm)',
    infill: '10% Density',
    quantity: 1,
    priority: 'LOW',
    status: 'REJECTED',
    totalPrice: 350,
    validUntil: '2026-06-01T23:59:59Z',
  }
];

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
    // Date preset to +7 days from now as specified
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
    let style = '';
    switch (status.toUpperCase()) {
      case 'PENDING':
        style = 'bg-yellow-500/15 border-yellow-500/30 text-yellow-500';
        break;
      case 'PRICED':
        style = 'bg-blue-500/15 border-blue-500/30 text-blue-450';
        break;
      case 'APPROVED':
        style = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-450';
        break;
      case 'REJECTED':
        style = 'bg-red-500/15 border-red-500/30 text-red-500';
        break;
      default:
        style = 'bg-gray-500/15 border-gray-500/30 text-gray-400';
    }
    return (
      <span className={`text-[9px] font-extrabold uppercase px-2.5 py-0.5 border rounded-full tracking-wider ${style}`}>
        {status}
      </span>
    );
  };

  const filteredQuotes = activeTab === 'ALL'
    ? quotations
    : quotations.filter((q) => q.status.toUpperCase() === activeTab);

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      
      {/* Title block info line */}
      <div>
        <h2 className="font-poppins font-black text-2xl text-[#FFF7F0] tracking-tight">Quotations Pricing Board</h2>
        <p className="text-3xs text-gray-500 font-mono tracking-widest mt-0.5 uppercase">CAD diagnostics, slicing evaluations & pricing</p>
      </div>

      {pricingToast && (
        <div className="p-3.5 bg-emerald-950/45 border border-emerald-900/40 text-emerald-400 text-xs font-bold rounded-2xl flex items-center gap-2.5">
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
            className={`px-4 py-2 text-xs font-bold transition-all rounded-lg border cursor-pointer ${
              activeTab === tab
                ? 'bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white border-transparent'
                : 'bg-[#2A1F1A] border-[rgba(255,122,61,0.15)] text-[#FFF7F0]/70 hover:bg-neutral-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main card layouts */}
      {loading ? (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-16 text-center select-none">
          <div className="w-8 h-8 border-3 border-[#FF7A3D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs font-bold text-[#FF7A3D]">Structuring diagnostic files...</p>
        </div>
      ) : filteredQuotes.length === 0 ? (
        <div className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] rounded-3xl p-14 text-center select-none max-w-lg mx-auto">
          <FileText className="w-10 h-10 text-gray-500 mx-auto mb-3" />
          <h3 className="font-poppins font-bold text-sm text-[#FFF7F0]">No slices detected</h3>
          <p className="text-3xs text-gray-500 mt-1 uppercase font-mono">Status match grid is currently empty</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredQuotes.map((quo) => (
            <div 
              key={quo.id}
              className="bg-[#2A1F1A] border border-[rgba(255,122,61,0.15)] hover:border-[#FF7A3D]/40 rounded-3xl p-6 transition-all flex flex-col justify-between space-y-6"
            >
              
              {/* Header card segment */}
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-3xs font-mono font-bold select-none">
                  <span className="text-[#FF7A3D]">{quo.id}</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase ${quo.priority === 'HIGH' ? 'bg-orange-500/20 text-[#FF7A3D]' : 'bg-white/5 text-gray-400'}`}>
                      {quo.priority} Priority
                    </span>
                    {getStatusBadge(quo.status)}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-3 bg-white/4 border border-[#FF7A3D]/10 rounded-2xl text-[#FF7A3D]">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-mono font-bold text-[#FFF7F0] text-xs truncate leading-tight" title={quo.fileName}>
                      {quo.fileName}
                    </h4>
                    <span className="text-[10px] font-mono text-gray-400 mt-0.5 block">File size: {quo.fileSizeMb} MB</span>
                  </div>
                </div>
              </div>

              {/* Specs detailed lines */}
              <div className="grid grid-cols-2 gap-3.5 bg-neutral-900/35 border border-white/3 p-3.5 rounded-2xl text-4xs font-mono font-extrabold uppercase select-none tracking-wider">
                <div className="space-y-0.5">
                  <span className="text-gray-500">Selected Material</span>
                  <span className="text-[#FF7A3D] block truncate">{quo.material}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-gray-500">Color Variant</span>
                  <span className="text-gray-300 block truncate">{quo.color}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-gray-500">Extrusion microns</span>
                  <span className="text-gray-350 block truncate">{quo.resolution}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-gray-500">Infill Density</span>
                  <span className="text-gray-350 block truncate">{quo.infill}</span>
                </div>
              </div>

              {/* Pricing breakdown summary */}
              <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Meta details */}
                <div className="space-y-1 select-none">
                  <span className="text-[9px] uppercase font-bold text-gray-500 block tracking-wider flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-orange-500" /> {quo.customerName}
                  </span>
                  <div>
                    {quo.totalPrice ? (
                      <span className="text-sm font-mono font-black text-[#FF7A3D] block">
                        {quo.totalPrice.toFixed(0)} BDT <span className="text-4xs text-gray-400 font-bold uppercase">(Fulfillment cost)</span>
                      </span>
                    ) : (
                      <span className="text-3xs font-mono font-extrabold uppercase text-yellow-500 block">
                        Cost: Awaiting Evaluation
                      </span>
                    )}
                  </div>
                  {quo.validUntil && (
                    <span className="text-[9px] text-gray-400 font-sans block flex items-center gap-1 font-bold">
                      <Clock className="w-3 h-3 text-[#FF7A3D]" /> Closes: {new Date(quo.validUntil).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {/* Pricing Actions button */}
                <div className="flex items-center gap-2">
                  {quo.status.toUpperCase() === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleRejectQuote(quo.id)}
                        className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-3xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                        title="Decline Request"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenPricingModal(quo)}
                        className="px-4.5 py-2.5 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] hover:shadow-lg text-white font-bold text-3xs uppercase tracking-wider rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <CircleDollarSign className="w-4 h-4" /> Evaluate & Price
                      </button>
                    </>
                  )}
                  {quo.status.toUpperCase() === 'PRICED' && (
                    <button
                      onClick={() => handleRejectQuote(quo.id)}
                      className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-3xs font-bold uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" /> Decline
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
            <div className="fixed inset-0 bg-black/75 z-45" onClick={() => setPricingQuoteId(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#2a1f1a] border border-[rgba(255,122,61,0.25)] p-6 rounded-3xl w-full max-w-sm z-50 shadow-2xl space-y-4"
            >
              
              {/* Header */}
              <div className="pb-3 border-b border-white/5 flex justify-between items-center">
                <div>
                  <h4 className="font-poppins font-black text-sm text-[#FFF7F0]">GCode Quote Pricing</h4>
                  <span className="text-3xs font-mono text-[#FF7A3D]">{pricingQuoteId}</span>
                </div>
                <button onClick={() => setPricingQuoteId(null)} className="p-1 hover:bg-white/5 rounded text-gray-400">
                  <X className="w-5 h-5 text-[#FF7A3D]" />
                </button>
              </div>

              {/* Form bodies */}
              <form onSubmit={handleCommitPricing} className="space-y-4">
                
                <div>
                  <label className="block text-[9px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Evaluated Flat Price (BDT)</label>
                  <input
                    type="number"
                    required
                    min={50}
                    value={pricingAmount}
                    onChange={(e) => setPricingAmount(Number(e.target.value))}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl text-[#FFF7F0] focus:outline-none"
                    placeholder="e.g. 1200"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Quote Expiry Constraint</label>
                  <input
                    type="date"
                    required
                    value={pricingDate}
                    onChange={(e) => setPricingDate(e.target.value)}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2.5 rounded-xl text-[#FFF7F0] focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold uppercase text-gray-400 tracking-wider mb-2">Technician / Slicer Notes</label>
                  <textarea
                    rows={2}
                    value={pricingNotes}
                    onChange={(e) => setPricingNotes(e.target.value)}
                    className="w-full bg-[#1C1410] border border-[rgba(255,122,61,0.15)] text-xs px-3.5 py-2 rounded-xl text-[#FFF7F0] focus:outline-none resize-none"
                    placeholder="Notes for customer..."
                  />
                </div>

                <div className="bg-[#1C1410]/50 p-3 rounded-xl border border-white/3 text-[9px] text-gray-400 leading-normal font-sans">
                  Submitting these parameters updates the customer dashboard notifications. They can either check out with Card/SSL or bKash directly.
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPricingQuoteId(null)}
                    className="px-4 py-2 bg-transparent border border-white/10 text-gray-450 rounded-lg text-3xs font-bold uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-[#8B5E3C] to-[#FF7A3D] text-white rounded-lg text-3xs font-bold uppercase cursor-pointer"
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
