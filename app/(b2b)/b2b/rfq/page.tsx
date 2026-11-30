'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/api-client';
import { FileText, ArrowLeft, CheckCircle2, AlertCircle, Calculator } from 'lucide-react';

export default function B2bRfqPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [material, setMaterial] = useState('PLA');
  const [quantity, setQuantity] = useState(25);
  const [targetDeadline, setTargetDeadline] = useState('Within 7 Days');
  const [stlUrl, setStlUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Volume pricing calculation preview
  const baseRatePerUnit = material === 'PETG' ? 450 : material === 'ABS' ? 520 : material === 'NYLON' ? 850 : 380;
  const volumeDiscountPct = quantity >= 100 ? 25 : quantity >= 50 ? 20 : quantity >= 20 ? 15 : 10;
  const estimatedTotal = Math.round(quantity * baseRatePerUnit * (1 - volumeDiscountPct / 100));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await apiClient.post('/b2b/rfq', {
        title,
        material,
        quantity: Number(quantity),
        targetDeadline,
        stlUrl: stlUrl || undefined,
        notes,
      });

      if (res.data?.success) {
        setSuccessMsg('Bulk RFQ submitted successfully! Quotation ID: ' + res.data.data.id);
        setTimeout(() => {
          router.push('/b2b');
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to submit RFQ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans">
      <button
        onClick={() => router.push('/b2b')}
        className="text-xs font-bold text-[var(--text-muted)] hover:text-[#FF7A3D] flex items-center gap-1.5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to B2B Dashboard
      </button>

      <div className="bg-[var(--bg-surface)] border-2 border-[var(--border-main)] rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-950/60 flex items-center justify-center text-[#FF7A3D]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-[var(--text-primary)]">Commercial Bulk Quote Request (RFQ)</h1>
            <p className="text-xs text-[var(--text-muted)]">Request volume pricing, material specs, and lead times for series production</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Project / Part Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Enclosure Box for IoT Sensor v2 (Series 100)"
              className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Target Material</label>
              <select
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
              >
                <option value="PLA">PLA (Standard Prototyping)</option>
                <option value="PETG">PETG (Durable & Weatherproof)</option>
                <option value="ABS">ABS (Heat Resistant)</option>
                <option value="TPU">TPU (Flexible Elastomer)</option>
                <option value="NYLON">Nylon (Industrial Mechanical)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Quantity (Units) *</label>
              <input
                type="number"
                min={5}
                max={5000}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Target Lead Time</label>
              <select
                value={targetDeadline}
                onChange={(e) => setTargetDeadline(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
              >
                <option value="Rush (3-4 Days)">Rush (3-4 Days)</option>
                <option value="Within 7 Days">Standard (Within 7 Days)</option>
                <option value="Within 14 Days">Economy Batch (14 Days)</option>
                <option value="Flexible">Flexible Schedule</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">3D File / STL Link (Optional)</label>
            <input
              type="text"
              value={stlUrl}
              onChange={(e) => setStlUrl(e.target.value)}
              placeholder="https://drive.google.com/file/... or R2 storage URL"
              className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Fabrication Notes / Tolerances</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Specify dimensional tolerances, infill %, surface finishing, white-label packaging requirements..."
              className="w-full px-3 py-2 text-xs border border-[var(--border-main)] rounded-md bg-[var(--bg-surface-warm)]/30 focus:outline-none focus:ring-1 focus:ring-[#FF7A3D]"
            />
          </div>

          {/* Real-time Pricing Preview Card */}
          <div className="p-4 rounded-lg border border-orange-300 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#FF7A3D]">
                <Calculator className="w-3.5 h-3.5" />
                <span>Estimated Wholesale Batch Estimate</span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Includes {volumeDiscountPct}% volume discount for {quantity} units
              </p>
            </div>
            <div className="text-right">
              <span className="text-xl font-black font-mono text-[var(--text-primary)]">৳ {estimatedTotal.toLocaleString()}</span>
              <p className="text-[10px] text-[var(--text-muted)]">Approx. ৳ {Math.round(estimatedTotal / quantity)} / unit</p>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="pixel-btn px-6 py-2.5 text-xs font-bold bg-[#FF7A3D] text-white rounded-md cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Submitting RFQ...' : 'Submit Commercial RFQ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
