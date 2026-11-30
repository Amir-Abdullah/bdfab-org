'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Layers,
  CheckCircle,
  X,
  CircleDollarSign,
  Clock,
  User,
  Settings,
  Sliders,
  Sparkles,
  Zap,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  AlertCircle,
  CheckCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';
import {
  MATERIAL_OPTIONS,
  getCustomPricingConfig,
  saveCustomPricingConfig,
  PricingConfig
} from '@/lib/stl-pricing';

const QUOTE_TABS = ['ALL', 'PRIORITY_TOKEN', 'PENDING', 'PRICED', 'APPROVED', 'REJECTED'];

export default function AdminQuotationsPricingDesk() {
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');

  // Modals status trigger
  const [selectedQuote, setSelectedQuote] = useState<any | null>(null);
  const [pricingQuoteId, setPricingQuoteId] = useState<string | null>(null);
  const [pricingAmount, setPricingAmount] = useState(0);
  const [pricingDate, setPricingDate] = useState('');
  const [pricingNotes, setPricingNotes] = useState('Price evaluated and approved by lab technician');
  const [pricingToast, setPricingToast] = useState<string | null>(null);

  // Settlement Modal State
  const [settlingQuote, setSettlingQuote] = useState<any | null>(null);
  const [settlementMethod, setSettlementMethod] = useState<'BKASH' | 'NAGAD' | 'COD'>('BKASH');
  const [settlementRef, setSettlementRef] = useState('');
  const [isSettling, setIsSettling] = useState(false);

  // Custom Print Price Config Drawer / Modal State
  const [configOpen, setConfigOpen] = useState(false);
  const [pricingConfig, setPricingConfig] = useState<Partial<PricingConfig>>({
    materialRateBdtPerGram: 4.0,
    setupFeeBdt: 150,
    resolutionMultiplier: 1.0,
    priorityMultiplier: 1.0,
  });

  const formatQuotation = (q: any) => {
    const totalPrice = q.totalPrice ? Number(q.totalPrice) : null;
    const isToken = Boolean(
      q.clientEstimate?.tokenDepositBdt ||
      q.clientEstimate?.depositRequiredAmount ||
      q.priceBreakdown?.depositRequiredAmount ||
      q.order?.isCustomPrint ||
      q.order?.depositAmount ||
      q.depositAmount ||
      q.priority === 'PRIORITY_PAID' ||
      q.status === 'DEPOSIT_PAID' ||
      q.status === 'PRICE_ADJUSTED'
    );
    const tokenDepositBdt = q.depositAmount ||
      (q.order?.depositAmount ? Number(q.order.depositAmount) : null) ||
      q.clientEstimate?.tokenDepositBdt ||
      q.clientEstimate?.depositRequiredAmount ||
      q.priceBreakdown?.depositRequiredAmount ||
      (totalPrice ? Math.round(totalPrice * 0.25) : 0);
    const remainingBalance = q.remainingBalance ||
      (q.order?.remainingBalance ? Number(q.order.remainingBalance) : null) ||
      (totalPrice ? Math.max(0, totalPrice - tokenDepositBdt) : 0);

    return {
      id: q.id,
      orderId: q.order?.id || q.orderId || null,
      orderStatus: q.order?.status || null,
      fileName: q.upload?.originalName || q.upload?.fileName || q.fileName || '3D CAD Model',
      fileSizeMb: q.upload?.fileSize ? (q.upload.fileSize / (1024 * 1024)).toFixed(2) : (q.fileSizeMb || '0.35'),
      customerName: q.user ? `${q.user.firstName || ''} ${q.user.lastName || ''}`.trim() || q.user.email : (q.customerName || 'Guest Maker'),
      material: q.material,
      color: q.color || 'Cosmic Black',
      resolution: q.resolution || 'Standard (0.20mm)',
      infill: q.infillPercentage ? `${q.infillPercentage}% Density` : (q.infill || '20% Density'),
      quantity: q.quantity || 1,
      priority: q.priority || 'MEDIUM',
      status: q.status,
      totalPrice,
      validUntil: q.validUntil,
      isTokenDeposit: isToken,
      tokenDepositBdt,
      remainingBalance,
    };
  };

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
    // Load local admin pricing config
    const saved = getCustomPricingConfig();
    if (saved && Object.keys(saved).length > 0) {
      setPricingConfig(prev => ({ ...prev, ...saved }));
    }
  }, []);

  const handleOpenPricingModal = (quo: any) => {
    setSelectedQuote(quo);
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
      // 1. Update quotation
      const res = await apiClient.patch(`/quotations/${pricingQuoteId}`, payload);

      // 2. If this quotation has an associated order, trigger price adjustment
      if (selectedQuote?.orderId) {
        try {
          await apiClient.post(`/orders/${selectedQuote.orderId}/adjust-price`, {
            adjustedTotal: Number(pricingAmount),
            reason: pricingNotes,
          });
        } catch (errOrder: any) {
          console.warn('Order price adjustment sync:', errOrder?.message);
        }
      }

      if (res.data?.success || res.status === 200) {
        fetchQuotations(true);
        setPricingToast(`Pricing valuation registered. Remaining balance updated.`);
      }
    } catch (err: any) {
      console.error('Price submission failed:', err?.response?.data || err);
      setPricingToast('Error setting quotation price');
    }

    setPricingQuoteId(null);
    setSelectedQuote(null);
    setTimeout(() => setPricingToast(null), 3000);
  };

  const handleSettleBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settlingQuote?.orderId) return;

    setIsSettling(true);
    try {
      const res = await apiClient.post(`/orders/${settlingQuote.orderId}/settle-balance`, {
        paymentMethod: settlementMethod,
        paymentReference: settlementRef || `OFFLINE-ADMIN-${Date.now().toString().slice(-6)}`,
      });

      if (res.data?.success || res.status === 200) {
        setPricingToast(`Order ${settlingQuote.orderId} balance settled! Status: FULLY_PAID. PrintTracking queued.`);
        fetchQuotations(true);
        setSettlingQuote(null);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Error settling order balance';
      setPricingToast(typeof msg === 'string' ? msg : 'Error settling balance');
    } finally {
      setIsSettling(false);
      setTimeout(() => setPricingToast(null), 4000);
    }
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveCustomPricingConfig(pricingConfig);
    setConfigOpen(false);
    setPricingToast('Custom print base pricing configuration updated!');
    setTimeout(() => setPricingToast(null), 3000);
  };

  const getStatusBadge = (status: string, isToken?: boolean) => {
    if (isToken) {
      return (
        <span className="pixel-badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 inline-flex items-center gap-1 font-mono text-[9px]">
          <Zap className="w-3 h-3 fill-emerald-400" /> 25% TOKEN PAID (PRIORITY)
        </span>
      );
    }
    let badgeClass = 'pixel-badge';
    switch (status.toUpperCase()) {
      case 'PENDING':
        badgeClass = 'pixel-badge pixel-badge-gold';
        break;
      case 'PRICED':
      case 'EXACT_PRICED':
        badgeClass = 'pixel-badge pixel-badge-cyan';
        break;
      case 'APPROVED':
        badgeClass = 'pixel-badge pixel-badge-mint';
        break;
      case 'REJECTED':
        badgeClass = 'pixel-badge bg-red-500/20 text-red-300 border-red-500';
        break;
      default:
        badgeClass = 'pixel-badge pixel-badge-orange';
    }
    return <span className={badgeClass}>{status}</span>;
  };

  const filteredQuotes = quotations.filter((q) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'PRIORITY_TOKEN') return q.isTokenDeposit;
    return q.status.toUpperCase() === activeTab;
  });

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      {/* Top Banner and Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-3 border-[var(--border-main)] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="pixel-badge pixel-badge-orange uppercase text-[10px]">
              LAB PRICING DESK
            </span>
            <span className="text-[10px] font-mono text-[#2EE6A6] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> CONFIRMATION & SLICING WORKFLOW
            </span>
          </div>
          <h1 className="font-pixel font-bold text-2xl text-[var(--text-primary)] uppercase tracking-tight mt-1">
            Custom Print Quotations & Orders
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Evaluate submitted CAD models, review token deposits, adjust final prices, and schedule manufacturing jobs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/pricing-config"
            className="pixel-btn-outline text-xs font-bold py-2 px-3 flex items-center gap-2 cursor-pointer bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#FF7A3D]"
          >
            <Sliders className="w-3.5 h-3.5 text-[#FF7A3D]" />
            <span>Unit Rates Config</span>
          </Link>

          <button
            onClick={() => setConfigOpen(true)}
            className="pixel-btn-outline text-xs font-bold py-2 px-3 flex items-center gap-2 cursor-pointer bg-[var(--bg-surface)]"
          >
            <Settings className="w-3.5 h-3.5 text-[#FF7A3D]" />
            <span>Legacy Slicer Base</span>
          </button>

          <button
            onClick={() => fetchQuotations(true)}
            className="pixel-btn text-xs font-bold py-2 px-3 flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {pricingToast && (
        <div className="p-3 bg-emerald-500/10 border-2 border-emerald-500/40 text-xs text-emerald-500 font-mono font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{pricingToast}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b-2 border-[var(--border-soft)] overflow-x-auto pb-1">
        {QUOTE_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 text-xs font-pixel uppercase border-b-2 transition-all whitespace-nowrap ${activeTab === tab
                ? 'border-[#FF7A3D] text-[#FF7A3D] font-bold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
          >
            {tab === 'PRIORITY_TOKEN' ? '⚡ 25% Token Paid' : tab}
          </button>
        ))}
      </div>

      {/* Grid of Quotations */}
      {loading ? (
        <div className="p-16 text-center text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
          Querying laboratory quotation registry...
        </div>
      ) : filteredQuotes.length === 0 ? (
        <div className="pixel-box p-12 text-center bg-[var(--bg-surface)] space-y-3">
          <FileText className="w-10 h-10 text-[var(--text-muted)] mx-auto opacity-30" />
          <h3 className="font-pixel text-sm text-[var(--text-primary)] uppercase">No Quotations in this Category</h3>
          <p className="text-xs text-[var(--text-muted)] font-sans max-w-sm mx-auto">
            Quotations submitted from the custom print studio or paid with 25% token deposits will appear here for technician pricing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredQuotes.map((quo) => (
            <div
              key={quo.id}
              className={`pixel-box p-4 flex flex-col justify-between space-y-4 border-2 transition-all ${quo.isTokenDeposit
                  ? 'bg-emerald-500/5 border-emerald-500/40 shadow-sm'
                  : 'bg-[var(--bg-surface)] border-[var(--border-main)]'
                }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#FF7A3D]">
                    {quo.id}
                  </span>
                  {getStatusBadge(quo.status, quo.isTokenDeposit)}
                </div>

                <div>
                  <h4 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase truncate" title={quo.fileName}>
                    {quo.fileName}
                  </h4>
                  <div className="text-[11px] font-sans text-[var(--text-muted)] mt-1 flex items-center justify-between">
                    <span>User: <strong className="text-[var(--text-secondary)]">{quo.customerName}</strong></span>
                    <span>{quo.fileSizeMb ? `${quo.fileSizeMb} MB` : ''}</span>
                  </div>
                </div>

                {/* Parameters strip */}
                <div className="grid grid-cols-2 gap-1.5 p-2 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-[10px] font-mono">
                  <div>
                    <span className="text-[9px] text-[var(--text-muted)] block">Material</span>
                    <strong className="text-[var(--text-primary)] truncate block">{quo.material}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-[var(--text-muted)] block">Color / Finish</span>
                    <strong className="text-[var(--text-primary)] truncate block">{quo.color}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-[var(--text-muted)] block">Resolution</span>
                    <strong className="text-[var(--text-primary)]">{quo.resolution}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-[var(--text-muted)] block">Infill Density</span>
                    <strong className="text-[var(--text-primary)]">{quo.infill}</strong>
                  </div>
                </div>

                {/* Token breakdown notice */}
                {quo.isTokenDeposit && (
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 space-y-1">
                    <div className="flex justify-between items-center font-bold uppercase">
                      <span>⚡ Upfront Token (25%):</span>
                      <span>৳{quo.tokenDepositBdt}</span>
                    </div>
                    <div className="flex justify-between items-center text-[var(--text-primary)] font-bold">
                      <span>Remaining Balance:</span>
                      <span className="text-[#FF7A3D]">৳{quo.remainingBalance}</span>
                    </div>
                    {quo.orderId && (
                      <div className="text-[9px] text-[var(--text-muted)] pt-0.5 border-t border-emerald-500/20">
                        Linked Order: <span className="font-mono">{quo.orderId}</span> ({quo.orderStatus || quo.status})
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Price & Actions Bottom */}
              <div className="pt-3 border-t border-[var(--border-main)] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-[var(--text-muted)] block font-mono">Quoted Amount</span>
                    <span className="font-pixel text-base font-bold text-[#FF7A3D]">
                      {quo.totalPrice ? `৳ ${quo.totalPrice.toLocaleString()}` : 'Not Priced Yet'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenPricingModal(quo)}
                      className="pixel-btn text-xs py-1.5 px-3 font-bold cursor-pointer"
                    >
                      {quo.totalPrice ? 'Re-Price' : 'Set Price'}
                    </button>
                    {quo.status.toUpperCase() !== 'REJECTED' && quo.status.toUpperCase() !== 'APPROVED' && (
                      <button
                        onClick={() => handleRejectQuote(quo.id)}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 border border-red-500/30"
                        title="Decline Quotation"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Settle Balance Button if Order has pending remaining balance */}
                {quo.orderId && (quo.remainingBalance > 0 || quo.isTokenDeposit) && quo.orderStatus !== 'FULLY_PAID' && quo.orderStatus !== 'COMPLETED' && (
                  <button
                    onClick={() => setSettlingQuote(quo)}
                    className="w-full pixel-btn bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] py-1.5 px-3 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Settle Balance (৳{quo.remainingBalance})</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PRICING EVALUATION DIALOG */}
      <AnimatePresence>
        {pricingQuoteId && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pixel-box p-6 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] w-full max-w-md space-y-4"
            >
              <div className="pb-3 border-b-2 border-[var(--border-main)] flex justify-between items-center">
                <div>
                  <h4 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase">
                    Human-in-the-Loop Price Adjustment
                  </h4>
                  <span className="text-xs font-mono text-[#FF7A3D]">{pricingQuoteId}</span>
                </div>
                <button onClick={() => setPricingQuoteId(null)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {selectedQuote?.isTokenDeposit && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono space-y-1.5">
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                    <span>⚡ 25% Token Deposit Paid:</span>
                    <span>৳{selectedQuote.tokenDepositBdt}</span>
                  </div>
                  <div className="flex justify-between text-[var(--text-primary)] font-bold">
                    <span>New Remaining Balance Due:</span>
                    <span className="text-[#FF7A3D]">৳{Math.max(0, pricingAmount - (selectedQuote.tokenDepositBdt || 0))}</span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] pt-1 border-t border-emerald-500/20">
                    Adjusting this total will automatically update the customer's remaining balance due without re-charging the token deposit.
                  </p>
                </div>
              )}

              <form onSubmit={handleCommitPricing} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                    Final Adjusted Manufacturing Total (৳ BDT)
                  </label>
                  <input
                    type="number"
                    required
                    min={50}
                    value={pricingAmount}
                    onChange={(e) => setPricingAmount(Number(e.target.value))}
                    className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs font-bold text-[#FF7A3D] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">Quote Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={pricingDate}
                    onChange={(e) => setPricingDate(e.target.value)}
                    className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                    Technician Reason / Notes
                  </label>
                  <textarea
                    rows={2}
                    value={pricingNotes}
                    onChange={(e) => setPricingNotes(e.target.value)}
                    className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs"
                    placeholder="E.g. Added support tree structures and fine layer height calibration..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t-2 border-[var(--border-main)]">
                  <button
                    type="button"
                    onClick={() => setPricingQuoteId(null)}
                    className="pixel-btn-outline text-xs py-2 px-3"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="pixel-btn text-xs py-2 px-4 font-bold"
                  >
                    Commit Price Adjustment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FINAL BALANCE SETTLEMENT MODAL */}
      <AnimatePresence>
        {settlingQuote && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pixel-box p-6 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] w-full max-w-md space-y-4"
            >
              <div className="pb-3 border-b-2 border-[var(--border-main)] flex justify-between items-center">
                <div>
                  <h4 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase flex items-center gap-1.5">
                    <CheckCheck className="w-4 h-4 text-emerald-400" />
                    <span>Settle Remaining Balance</span>
                  </h4>
                  <span className="text-xs font-mono text-[#FF7A3D]">Order: {settlingQuote.orderId}</span>
                </div>
                <button onClick={() => setSettlingQuote(null)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Breakdown details */}
              <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-xs font-mono space-y-1.5">
                <div className="flex justify-between text-[var(--text-muted)]">
                  <span>Manufacturing Quoted Total:</span>
                  <span className="font-bold text-[var(--text-primary)]">৳{settlingQuote.totalPrice}</span>
                </div>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>25% Upfront Deposit Paid:</span>
                  <span className="font-bold">- ৳{settlingQuote.tokenDepositBdt}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#FF7A3D] pt-1.5 border-t border-[var(--border-main)]">
                  <span>Balance Due Now:</span>
                  <span>৳{settlingQuote.remainingBalance}</span>
                </div>
              </div>

              <form onSubmit={handleSettleBalance} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                    Settlement Payment Method
                  </label>
                  <select
                    value={settlementMethod}
                    onChange={(e) => setSettlementMethod(e.target.value as any)}
                    className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs font-mono"
                  >
                    <option value="BKASH">bKash Merchant Pay</option>
                    <option value="NAGAD">Nagad Online</option>
                    <option value="COD">Cash on Delivery (Remaining Balance)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-pixel uppercase text-[var(--text-muted)] mb-1">
                    Transaction Reference / Note
                  </label>
                  <input
                    type="text"
                    required
                    value={settlementRef}
                    onChange={(e) => setSettlementRef(e.target.value)}
                    placeholder="e.g. TRX847291 or LAB-COUNTER-CASH"
                    className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2 text-xs font-mono"
                  />
                </div>

                <div className="p-2.5 bg-blue-500/10 border border-blue-500/30 text-[10px] text-blue-400 font-mono flex items-start gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Confirming settlement marks order as <strong>FULLY_PAID</strong> and automatically triggers the live print tracking job queue.
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t-2 border-[var(--border-main)]">
                  <button
                    type="button"
                    onClick={() => setSettlingQuote(null)}
                    disabled={isSettling}
                    className="pixel-btn-outline text-xs py-2 px-3"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSettling}
                    className="pixel-btn bg-emerald-600 hover:bg-emerald-500 text-white text-xs py-2 px-4 font-bold flex items-center gap-1.5"
                  >
                    {isSettling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                    <span>Confirm Settlement & Queue Print</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRICING CONFIGURATION MODAL */}
      <AnimatePresence>
        {configOpen && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pixel-box p-6 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="pb-3 border-b-2 border-[var(--border-main)] flex justify-between items-center">
                <div>
                  <h4 className="font-pixel font-bold text-sm text-[var(--text-primary)] uppercase flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#FF7A3D]" />
                    <span>Custom Print Price Configuration</span>
                  </h4>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    Calibrate base rates for the interactive 3D Slicing engine and client estimates.
                  </span>
                </div>
                <button onClick={() => setConfigOpen(false)} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveConfig} className="space-y-4 font-mono text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[var(--text-muted)] mb-1">
                      Base Filament (BDT/g)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      value={pricingConfig.materialRateBdtPerGram || 4.0}
                      onChange={(e) => setPricingConfig({ ...pricingConfig, materialRateBdtPerGram: Number(e.target.value) })}
                      className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2"
                    />
                    <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Standard PLA / PETG</span>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[var(--text-muted)] mb-1">
                      Base Setup Fee (৳ BDT)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={pricingConfig.setupFeeBdt || 150}
                      onChange={(e) => setPricingConfig({ ...pricingConfig, setupFeeBdt: Number(e.target.value) })}
                      className="w-full bg-[var(--bg-surface-warm)] border-2 border-[var(--border-main)] p-2"
                    />
                    <span className="text-[9px] text-[var(--text-muted)] block mt-0.5">Bed prep & slicing QA</span>
                  </div>
                </div>

                {/* Material Tiers Overview */}
                <div className="p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] space-y-2">
                  <span className="font-pixel text-[10px] uppercase text-[var(--text-primary)] block">Active Material Densities & Multipliers:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
                    {MATERIAL_OPTIONS.map((m) => (
                      <div key={m.id} className="p-1.5 bg-[var(--bg-surface)] border border-black/10">
                        <strong className="block text-[#FF7A3D]">{m.code}</strong>
                        <span className="text-[var(--text-muted)]">৳{m.rateBdtPerGram}/g ({m.densityGCm3}g/cm³)</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t-2 border-[var(--border-main)]">
                  <button
                    type="button"
                    onClick={() => setConfigOpen(false)}
                    className="pixel-btn-outline text-xs py-2 px-3"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="pixel-btn text-xs py-2 px-4 font-bold"
                  >
                    Save Configuration
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
