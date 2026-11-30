'use client';

import { useState, useEffect } from 'react';
import {
  Sliders,
  Save,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Zap,
  DollarSign,
  Clock,
  Flame,
  Wrench,
  Layers,
  Sparkles,
  Info,
  ShieldCheck,
  Calculator,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '@/lib/api-client';
import {
  DEFAULT_PRICING_CONFIG,
  PrintPricingConfigDto,
  calculateDynamicQuotationPrice,
  saveCustomPricingConfig,
} from '@/lib/stl-pricing';

export default function AdminPricingConfigDesk() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form states
  const [rates, setRates] = useState<PrintPricingConfigDto>({
    ...DEFAULT_PRICING_CONFIG,
  });

  // Sample calculator state for live preview
  const [previewMaterial, setPreviewMaterial] = useState<'PLA' | 'ABS' | 'TPU'>('PLA');
  const [previewWeightG, setPreviewWeightG] = useState(64.0);
  const [previewHours, setPreviewHours] = useState(2.0);
  const [previewLaborMins, setPreviewLaborMins] = useState(15);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/pricing-config');
      if (res.data?.data) {
        const d = res.data.data;
        setRates({
          id: d.id || 'cfg_default_2026',
          materialRates: {
            PLA: d.materialRates?.PLA ?? d.materialRatePLA ?? 4.0,
            ABS: d.materialRates?.ABS ?? d.materialRateABS ?? 5.5,
            TPU: d.materialRates?.TPU ?? d.materialRateTPU ?? 8.0,
          },
          materialRatePLA: d.materialRates?.PLA ?? d.materialRatePLA ?? 4.0,
          materialRateABS: d.materialRates?.ABS ?? d.materialRateABS ?? 5.5,
          materialRateTPU: d.materialRates?.TPU ?? d.materialRateTPU ?? 8.0,
          machineRateHourly: d.machineRateHourly ?? 80.0,
          electricityRateHourly: d.electricityRateHourly ?? 15.0,
          laborRateHourly: d.laborRateHourly ?? 120.0,
          postProcessingFlatFee: d.postProcessingFlatFee ?? 100.0,
          minOrderAmount: d.minOrderAmount ?? 150.0,
          depositPercentage: d.depositPercentage ?? 25.0,
          updatedAt: d.updatedAt || new Date().toISOString(),
        });
      }
    } catch {
      // Graceful fallback to default config
      setRates({ ...DEFAULT_PRICING_CONFIG });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleRateChange = (field: string, value: number) => {
    setRates((prev) => {
      const updated = { ...prev };
      if (field === 'PLA' || field === 'ABS' || field === 'TPU') {
        updated.materialRates = {
          ...updated.materialRates,
          [field]: value,
        };
        if (field === 'PLA') updated.materialRatePLA = value;
        if (field === 'ABS') updated.materialRateABS = value;
        if (field === 'TPU') updated.materialRateTPU = value;
      } else {
        (updated as any)[field] = value;
      }
      return updated;
    });
  };

  const validateInputs = (): string | null => {
    if (rates.materialRates.PLA <= 0 || rates.materialRates.PLA > 500000) {
      return 'PLA material rate must be greater than 0 and under 500,000 BDT/g';
    }
    if (rates.materialRates.ABS <= 0 || rates.materialRates.ABS > 500000) {
      return 'ABS material rate must be greater than 0 and under 500,000 BDT/g';
    }
    if (rates.materialRates.TPU <= 0 || rates.materialRates.TPU > 500000) {
      return 'TPU material rate must be greater than 0 and under 500,000 BDT/g';
    }
    if (rates.machineRateHourly <= 0 || rates.machineRateHourly > 500000) {
      return 'Machine hourly rate must be greater than 0 and under 500,000 BDT/hr';
    }
    if (rates.electricityRateHourly <= 0 || rates.electricityRateHourly > 500000) {
      return 'Electricity hourly rate must be greater than 0 and under 500,000 BDT/hr';
    }
    if (rates.laborRateHourly <= 0 || rates.laborRateHourly > 500000) {
      return 'Labor hourly rate must be greater than 0 and under 500,000 BDT/hr';
    }
    if (rates.postProcessingFlatFee < 0 || rates.postProcessingFlatFee > 500000) {
      return 'Post-processing flat fee must be non-negative and under 500,000 BDT';
    }
    if (rates.minOrderAmount <= 0 || rates.minOrderAmount > 500000) {
      return 'Minimum order amount must be greater than 0 and under 500,000 BDT';
    }
    if (rates.depositPercentage < 1 || rates.depositPercentage > 100) {
      return 'Deposit percentage must be between 1% and 100%';
    }
    return null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateInputs();
    if (validationError) {
      showToast('error', validationError);
      return;
    }

    setSaving(true);
    const payload = {
      materialRates: {
        PLA: Number(rates.materialRates.PLA),
        ABS: Number(rates.materialRates.ABS),
        TPU: Number(rates.materialRates.TPU),
      },
      materialRatePLA: Number(rates.materialRates.PLA),
      materialRateABS: Number(rates.materialRates.ABS),
      materialRateTPU: Number(rates.materialRates.TPU),
      machineRateHourly: Number(rates.machineRateHourly),
      electricityRateHourly: Number(rates.electricityRateHourly),
      laborRateHourly: Number(rates.laborRateHourly),
      postProcessingFlatFee: Number(rates.postProcessingFlatFee),
      minOrderAmount: Number(rates.minOrderAmount),
      depositPercentage: Number(rates.depositPercentage),
    };

    try {
      const res = await apiClient.put('/pricing-config', payload);
      if (res.data?.success || res.status === 200) {
        showToast('success', 'Custom print pricing unit rates calibrated and persisted to database!');
        saveCustomPricingConfig(rates as any);
      } else {
        throw new Error('Save response did not return success');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Failed to save pricing configuration';
      showToast('error', typeof msg === 'string' ? msg : 'Error saving pricing configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = async () => {
    if (!window.confirm('Reset all custom print rates to standard factory defaults?')) return;
    try {
      await apiClient.post('/pricing-config/reset', {});
      setRates({ ...DEFAULT_PRICING_CONFIG });
      saveCustomPricingConfig(DEFAULT_PRICING_CONFIG as any);
      showToast('success', 'Rates reset to factory defaults.');
    } catch {
      setRates({ ...DEFAULT_PRICING_CONFIG });
      saveCustomPricingConfig(DEFAULT_PRICING_CONFIG as any);
      showToast('success', 'Local rates reset to factory defaults.');
    }
  };

  // Live preview calculation using multi-factor dynamic formula
  const previewPrice = calculateDynamicQuotationPrice(
    {
      filamentWeightG: previewWeightG,
      printTimeSeconds: previewHours * 3600,
    },
    rates,
    {
      material: previewMaterial,
      laborMinutes: previewLaborMins,
    }
  );

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.3s_ease-out]">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-3 border-[var(--border-main)] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="pixel-badge pixel-badge-orange uppercase text-[10px]">
              ADMINISTRATION DESK
            </span>
            <span className="text-[10px] font-mono text-[#2EE6A6] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> FORMULA CALIBRATION & 25% DEPOSIT ENGINE
            </span>
          </div>
          <h1 className="font-pixel font-bold text-2xl text-[var(--text-primary)] uppercase tracking-tight mt-1">
            Custom Print Pricing Configuration
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-sans mt-0.5">
            Configure unit costs for raw materials (PLA, ABS, TPU), machine hourly depreciation, electricity, labor rates, and confirmation token money percentages.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="pixel-btn-outline text-xs font-bold py-2 px-3 flex items-center gap-2 cursor-pointer bg-[var(--bg-surface)] hover:text-red-500"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-3.5 border-2 text-xs font-mono font-bold flex items-center gap-2.5 shadow-sm ${
              toast.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                : 'bg-red-500/10 border-red-500/40 text-red-600 dark:text-red-400'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid: Form Left, Live Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form: Unit Rates Calibration */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
          {/* Section 1: Raw Material Unit Rates (BDT/g) */}
          <div className="pixel-box p-5 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] space-y-4">
            <h3 className="font-pixel text-sm font-bold text-[var(--text-primary)] uppercase flex items-center gap-2 border-b-2 border-[var(--border-main)] pb-2.5">
              <Layers className="w-4 h-4 text-[#FF7A3D]" />
              <span>Material Unit Costs (BDT per Gram)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1">
                  PLA Filament Rate
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="500000"
                    value={rates.materialRates.PLA}
                    onChange={(e) => handleRateChange('PLA', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 4.00 BDT/g</span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1">
                  ABS Filament Rate
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="500000"
                    value={rates.materialRates.ABS}
                    onChange={(e) => handleRateChange('ABS', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 5.50 BDT/g</span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1">
                  TPU Flexible Rate
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="500000"
                    value={rates.materialRates.TPU}
                    onChange={(e) => handleRateChange('TPU', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 8.00 BDT/g</span>
              </div>
            </div>
          </div>

          {/* Section 2: Operational & Hourly Rates (BDT/hr) */}
          <div className="pixel-box p-5 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] space-y-4">
            <h3 className="font-pixel text-sm font-bold text-[var(--text-primary)] uppercase flex items-center gap-2 border-b-2 border-[var(--border-main)] pb-2.5">
              <Clock className="w-4 h-4 text-[#FF7A3D]" />
              <span>Operational & Hourly Unit Rates (BDT per Hour)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1 flex items-center gap-1">
                  <Sliders className="w-3 h-3 text-[#FF7A3D]" /> Machine Hourly
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0.1"
                    max="500000"
                    value={rates.machineRateHourly}
                    onChange={(e) => handleRateChange('machineRateHourly', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 80.00 BDT/hr</span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-500" /> Electricity Hourly
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0.1"
                    max="500000"
                    value={rates.electricityRateHourly}
                    onChange={(e) => handleRateChange('electricityRateHourly', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 15.00 BDT/hr</span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1 flex items-center gap-1">
                  <Wrench className="w-3 h-3 text-blue-500" /> Labor Hourly
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0.1"
                    max="500000"
                    value={rates.laborRateHourly}
                    onChange={(e) => handleRateChange('laborRateHourly', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 120.00 BDT/hr</span>
              </div>
            </div>
          </div>

          {/* Section 3: Fees, Floor & Confirmation Deposit */}
          <div className="pixel-box p-5 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] space-y-4">
            <h3 className="font-pixel text-sm font-bold text-[var(--text-primary)] uppercase flex items-center gap-2 border-b-2 border-[var(--border-main)] pb-2.5">
              <Zap className="w-4 h-4 text-emerald-500" />
              <span>Fees, Minimum Floors & Token Deposit</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1">
                  Post-Processing Flat Fee
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="500000"
                    value={rates.postProcessingFlatFee}
                    onChange={(e) => handleRateChange('postProcessingFlatFee', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 100.00 BDT</span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-[var(--text-secondary)] mb-1">
                  Minimum Order Floor
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="1"
                    max="500000"
                    value={rates.minOrderAmount}
                    onChange={(e) => handleRateChange('minOrderAmount', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pl-7"
                    required
                  />
                  <span className="absolute left-2.5 top-2.5 text-xs font-bold text-gray-400">৳</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 150.00 BDT</span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                  Token Deposit Percentage
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="1"
                    max="100"
                    value={rates.depositPercentage}
                    onChange={(e) => handleRateChange('depositPercentage', Number(e.target.value))}
                    className="pixel-input w-full font-mono font-bold text-xs pr-7 border-emerald-400 focus:border-emerald-600"
                    required
                  />
                  <span className="absolute right-2.5 top-2.5 text-xs font-bold text-emerald-600">%</span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] mt-1 block">Default: 25% (Token Money)</span>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="pixel-btn text-xs py-3 px-6 font-bold flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Calibrating Engine...' : 'Persist Active Rates'}</span>
            </button>
          </div>
        </form>

        {/* Right Column: Live Formula Preview Calculator */}
        <div className="lg:col-span-5 space-y-6 sticky top-20">
          <div className="pixel-box p-5 bg-[var(--bg-surface)] border-3 border-[var(--border-main)] space-y-4">
            <h3 className="font-pixel text-sm font-bold text-[var(--text-primary)] uppercase flex items-center gap-2 border-b-2 border-[var(--border-main)] pb-2.5">
              <Calculator className="w-4 h-4 text-[#FF7A3D]" />
              <span>Live Formula Verification Simulator</span>
            </h3>

            <p className="text-2xs text-[var(--text-muted)] font-sans">
              Test how the multi-factor pricing formula and 25% confirmation token deposit evaluate with active rates.
            </p>

            <div className="grid grid-cols-2 gap-3 p-3 bg-[var(--bg-surface-warm)] border border-[var(--border-main)] text-xs font-mono">
              <div>
                <label className="text-[10px] font-bold text-gray-500 block uppercase mb-1">Material</label>
                <select
                  value={previewMaterial}
                  onChange={(e) => setPreviewMaterial(e.target.value as any)}
                  className="pixel-input w-full text-xs font-mono py-1"
                >
                  <option value="PLA">PLA (৳{rates.materialRates.PLA}/g)</option>
                  <option value="ABS">ABS (৳{rates.materialRates.ABS}/g)</option>
                  <option value="TPU">TPU (৳{rates.materialRates.TPU}/g)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 block uppercase mb-1">Filament Mass (g)</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={previewWeightG}
                  onChange={(e) => setPreviewWeightG(Number(e.target.value))}
                  className="pixel-input w-full text-xs font-mono py-1"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 block uppercase mb-1">Print Duration (hr)</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={previewHours}
                  onChange={(e) => setPreviewHours(Number(e.target.value))}
                  className="pixel-input w-full text-xs font-mono py-1"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 block uppercase mb-1">Technician Labor (min)</label>
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={previewLaborMins}
                  onChange={(e) => setPreviewLaborMins(Number(e.target.value))}
                  className="pixel-input w-full text-xs font-mono py-1"
                />
              </div>
            </div>

            {/* Computed Breakdown Table */}
            <div className="space-y-2 border-t-2 border-[var(--border-main)] pt-3 text-xs font-mono">
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-500">Material Cost ({previewWeightG}g × ৳{rates.materialRates[previewMaterial]}):</span>
                <span className="font-bold">৳{previewPrice.materialCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-500">Machine Time ({previewHours}h × ৳{rates.machineRateHourly}):</span>
                <span className="font-bold">৳{previewPrice.machineCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-500">Electricity Cost ({previewHours}h × ৳{rates.electricityRateHourly}):</span>
                <span className="font-bold">৳{previewPrice.electricityCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-500">Labor Prep Cost ({(previewLaborMins / 60).toFixed(2)}h × ৳{rates.laborRateHourly}):</span>
                <span className="font-bold">৳{previewPrice.laborCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-500">Post-Processing Flat Fee:</span>
                <span className="font-bold">৳{previewPrice.postProcessingCost.toFixed(2)}</span>
              </div>

              <div className="border-t-2 border-dashed border-[var(--border-main)] pt-2.5 flex justify-between font-bold text-sm text-[var(--accent-orange)]">
                <span>Total Estimated Price:</span>
                <span>৳{previewPrice.totalEstimatedPrice.toFixed(2)}</span>
              </div>

              {/* 25% Token vs 75% Balance Highlight */}
              <div className="p-3 bg-emerald-500/10 border-2 border-emerald-500/40 space-y-1.5 mt-3">
                <div className="flex justify-between font-bold text-emerald-700 dark:text-emerald-400">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> 25% Upfront Token Deposit:
                  </span>
                  <span>৳{previewPrice.depositRequiredAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-gray-500">
                  <span>75% Remaining Balance Due:</span>
                  <span className="font-bold text-[var(--text-secondary)]">৳{previewPrice.remainingBalanceAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-[var(--bg-surface-warm)] border-2 border-[var(--border-soft)] space-y-2 text-2xs text-[var(--text-muted)] font-sans">
            <div className="flex items-center gap-1.5 font-bold text-[var(--text-secondary)] uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Multi-Factor Pricing Invariant</span>
            </div>
            <p>
              Deposit and remaining balance are guaranteed to sum exactly to the total quotation price:
              <br />
              <code className="font-mono text-emerald-600 font-bold">
                ৳{previewPrice.depositRequiredAmount.toFixed(2)} + ৳{previewPrice.remainingBalanceAmount.toFixed(2)} = ৳{previewPrice.totalEstimatedPrice.toFixed(2)}
              </code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
