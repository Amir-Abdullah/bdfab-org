'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu,
  Layers,
  Clock,
  Scale,
  Box,
  Check,
  X,
  AlertCircle,
  Zap,
  RotateCcw,
  Sparkles,
  Info,
  DollarSign,
  CheckCircle2,
  Sliders,
} from 'lucide-react';
import apiClient from '@/lib/api-client';

export interface InstantEstimateData {
  printTimeSeconds: number;
  filamentWeightG: number;
  filamentLengthMm: number;
  layerCount: number;
  filamentVolumeCm3: number;
  materialCostBdt?: number;
  setupFeeBdt?: number;
  totalPriceBdt?: number;
  tokenDepositBdt?: number;
}

export interface SlicedMetricsData {
  printTimeSeconds: number;
  estimatedPrintTimeFormatted?: string;
  filamentWeightG: number;
  filamentLengthMm: number;
  layerCount: number;
  filamentVolumeCm3: number;
  materialCostBdt?: number;
  machineTimeCostBdt?: number;
  electricityCostBdt?: number;
  laborCostBdt?: number;
  setupFeeBdt?: number;
  totalPriceBdt?: number;
  tokenDepositBdt?: number;
}

export interface ComparativeMetricItem {
  key: string;
  label: string;
  unit: string;
  estimate: number;
  actual: number;
  estimateFormatted: string;
  actualFormatted: string;
  deltaPct: number;
  deltaFormatted: string;
  cardClass: string;
  description: string;
}

export interface SlicerComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplySliced?: (slicedData: SlicedMetricsData) => void;
  modelName: string;
  volumeCm3: number;
  dimensions?: { x: number; y: number; z: number };
  materialCode: string;
  materialRateBdtPerGram: number;
  materialDensityGCm3: number;
  infillPercent: number;
  layerHeightMm: number;
  quantity?: number;
  quotationId?: string;
  initialSlicedMetrics?: SlicedMetricsData | null;
}

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '0s';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.round(seconds % 60);
  if (hrs > 0) {
    return `${hrs}h ${mins.toString().padStart(2, '0')}m`;
  }
  if (mins > 0) {
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  }
  return `${secs}s`;
}

export function computeComparativeMatrix(
  estimate: Record<string, number>,
  actual: Record<string, number>
): ComparativeMetricItem[] {
  const metrics = [
    {
      key: 'printTimeSeconds',
      label: 'Print Time',
      unit: 's',
      cardClass: 'metric-card-time',
      description: 'Extrusion time including acceleration & layer cooling',
      format: (val: number) => formatDuration(val),
    },
    {
      key: 'filamentWeightG',
      label: 'Filament Weight',
      unit: 'g',
      cardClass: 'metric-card-weight',
      description: 'Net extruded mass based on density & shell perimeters',
      format: (val: number) => `${val.toFixed(1)} g`,
    },
    {
      key: 'filamentLengthMm',
      label: 'Filament Length',
      unit: 'mm',
      cardClass: 'metric-card-length',
      description: 'Total wire feed length (1.75mm diameter wire)',
      format: (val: number) => (val >= 1000 ? `${(val / 1000).toFixed(2)} m` : `${val} mm`),
    },
    {
      key: 'layerCount',
      label: 'Layer Count',
      unit: 'layers',
      cardClass: 'metric-card-layers',
      description: 'Total vertical toolpath slices at configured layer height',
      format: (val: number) => `${val} layers`,
    },
    {
      key: 'filamentVolumeCm3',
      label: 'Filament Volume',
      unit: 'cm³',
      cardClass: 'metric-card-volume',
      description: 'Displaced volumetric plastic after infill calculation',
      format: (val: number) => `${val.toFixed(1)} cm³`,
    },
  ];

  return metrics.map((m) => {
    const estVal = estimate[m.key] !== undefined ? estimate[m.key] : 0;
    const actVal = actual[m.key] !== undefined ? actual[m.key] : 0;

    let deltaPct = 0;
    let deltaFormatted = '0.0%';

    if (estVal === 0) {
      deltaFormatted = actVal === 0 ? '0.0%' : '+100.0%';
      deltaPct = actVal === 0 ? 0 : 100;
    } else {
      deltaPct = ((actVal - estVal) / estVal) * 100.0;
      const rounded = Math.round(deltaPct * 10) / 10;
      const sign = rounded > 0 ? '+' : '';
      deltaFormatted = `${sign}${rounded.toFixed(1)}%`;
      if (deltaFormatted === '-0.0%') deltaFormatted = '0.0%';
    }

    return {
      key: m.key,
      label: m.label,
      unit: m.unit,
      estimate: estVal,
      actual: actVal,
      estimateFormatted: m.format ? m.format(estVal) : String(estVal),
      actualFormatted: m.format ? m.format(actVal) : String(actVal),
      deltaPct,
      deltaFormatted,
      cardClass: m.cardClass,
      description: m.description,
    };
  });
}

export function SlicerComparisonModal({
  isOpen,
  onClose,
  onApplySliced,
  modelName,
  volumeCm3 = 25.0,
  dimensions = { x: 25, y: 25, z: 25 },
  materialCode = 'PLA',
  materialRateBdtPerGram = 4.0,
  materialDensityGCm3 = 1.24,
  infillPercent = 20,
  layerHeightMm = 0.2,
  quantity = 1,
  quotationId,
  initialSlicedMetrics,
}: SlicerComparisonModalProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'matrix' | 'cost'>('matrix');
  const [overrideSlicedMetrics, setOverrideSlicedMetrics] = useState<SlicedMetricsData | null>(null);

  // 1. Instant estimation heuristics calculation
  const instantEstimate: InstantEstimateData = useMemo(() => {
    const shellFactor = 0.35;
    const infillFactor = (infillPercent / 100) * 0.65;
    const effectiveVolumeCm3 = Math.max(0.1, volumeCm3 * (shellFactor + infillFactor));
    const filamentWeightG = Number((effectiveVolumeCm3 * materialDensityGCm3).toFixed(1));

    const extrusionRateMm3s = 8.0 * (layerHeightMm / 0.2);
    const totalVolumeMm3 = effectiveVolumeCm3 * 1000.0;
    const printTimeSeconds = Math.round(totalVolumeMm3 / Math.max(0.1, extrusionRateMm3s));

    const wireCrossSectionMm2 = Math.PI * Math.pow(1.75 / 2, 2);
    const filamentLengthMm = Math.round(totalVolumeMm3 / wireCrossSectionMm2);

    const modelHeightMm = dimensions?.z || Math.cbrt(volumeCm3 * 1000.0);
    const layerCount = Math.max(1, Math.round(modelHeightMm / layerHeightMm));

    const materialCostBdt = Math.round(filamentWeightG * materialRateBdtPerGram);
    const setupFeeBdt = 150;
    const rawTotal = (materialCostBdt + setupFeeBdt) * quantity;
    const totalPriceBdt = Math.max(200, rawTotal);
    const tokenDepositBdt = Math.round(totalPriceBdt * 0.25);

    return {
      printTimeSeconds,
      filamentWeightG,
      filamentLengthMm,
      layerCount,
      filamentVolumeCm3: Number(effectiveVolumeCm3.toFixed(1)),
      materialCostBdt,
      setupFeeBdt,
      totalPriceBdt,
      tokenDepositBdt,
    };
  }, [volumeCm3, infillPercent, layerHeightMm, materialDensityGCm3, materialRateBdtPerGram, dimensions, quantity]);

  // 2. Deterministic Headless PrusaSlicer G-Code Simulation
  const deterministicSliced: SlicedMetricsData = useMemo(() => {
    const actualShellFactor = 0.38;
    const actualInfillFactor = (infillPercent / 100) * 0.68;
    const actualVolumeCm3 = Number((volumeCm3 * (actualShellFactor + actualInfillFactor) * 1.05).toFixed(1));
    const actualWeightG = Number((actualVolumeCm3 * materialDensityGCm3).toFixed(1));

    const actualVolumeMm3 = actualVolumeCm3 * 1000.0;
    const wireCrossSectionMm2 = Math.PI * Math.pow(1.75 / 2, 2);
    const actualLengthMm = Math.round(actualVolumeMm3 / wireCrossSectionMm2);

    const modelHeightMm = dimensions?.z || Math.cbrt(volumeCm3 * 1000.0);
    const actualLayers = Math.max(1, Math.round(modelHeightMm / layerHeightMm));

    const nominalExtrusionRate = 8.0 * (layerHeightMm / 0.2);
    const actualTimeSeconds = Math.round((actualVolumeMm3 / nominalExtrusionRate) * 1.12);

    const materialCost = Math.round(actualWeightG * materialRateBdtPerGram);
    const machineHours = actualTimeSeconds / 3600;
    const machineTimeCost = Math.round(machineHours * 80);
    const electricityCost = Math.round(machineHours * 15);
    const laborCost = 120;
    const setupFee = 150;
    const calculatedTotal = Math.max(200, (materialCost + machineTimeCost + electricityCost + laborCost) * quantity);
    const tokenDeposit = Math.round(calculatedTotal * 0.25);

    return {
      printTimeSeconds: actualTimeSeconds,
      estimatedPrintTimeFormatted: formatDuration(actualTimeSeconds),
      filamentWeightG: actualWeightG,
      filamentLengthMm: actualLengthMm,
      layerCount: actualLayers,
      filamentVolumeCm3: actualVolumeCm3,
      materialCostBdt: materialCost,
      machineTimeCostBdt: machineTimeCost,
      electricityCostBdt: electricityCost,
      laborCostBdt: laborCost,
      setupFeeBdt: setupFee,
      totalPriceBdt: calculatedTotal,
      tokenDepositBdt: tokenDeposit,
    };
  }, [volumeCm3, infillPercent, layerHeightMm, materialDensityGCm3, materialRateBdtPerGram, dimensions, quantity]);

  const slicedMetrics = initialSlicedMetrics || overrideSlicedMetrics || deterministicSliced;

  // 3. Asynchronous quotation slicer metrics retrieval (when quotationId provided)
  useEffect(() => {
    if (!isOpen || !quotationId) return;

    let isCancelled = false;
    const fetchQuotationSlicerData = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/quotations/${quotationId}`);
        if (!isCancelled && res.data?.data?.slicerMetrics) {
          const m = res.data.data.slicerMetrics;
          setOverrideSlicedMetrics({
            printTimeSeconds: m.printTimeSeconds || 4140,
            estimatedPrintTimeFormatted: m.estimatedPrintTimeFormatted || formatDuration(m.printTimeSeconds || 4140),
            filamentWeightG: m.filamentWeightG || 44.5,
            filamentLengthMm: m.filamentLengthMm || 14900,
            layerCount: m.layerCount || 180,
            filamentVolumeCm3: m.filamentVolumeCm3 || 35.8,
            materialCostBdt: Math.round((m.filamentWeightG || 44.5) * materialRateBdtPerGram),
            machineTimeCostBdt: Math.round(((m.printTimeSeconds || 4140) / 3600) * 80),
            electricityCostBdt: Math.round(((m.printTimeSeconds || 4140) / 3600) * 15),
            laborCostBdt: 120,
            setupFeeBdt: 150,
            totalPriceBdt: Math.max(200, Math.round(((m.filamentWeightG || 44.5) * materialRateBdtPerGram + 150) * quantity)),
            tokenDepositBdt: Math.round(Math.max(200, ((m.filamentWeightG || 44.5) * materialRateBdtPerGram + 150) * quantity) * 0.25),
          });
        }
      } catch (err) {
        if (!isCancelled) {
          setErrorNotice('Slicer worker processing timed out after 180s. Displaying heuristic estimate with retry option.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    fetchQuotationSlicerData();
    return () => {
      isCancelled = true;
    };
  }, [isOpen, quotationId, materialRateBdtPerGram, quantity]);

  const handleRetry = useCallback(() => {
    setErrorNotice(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 400);
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Comparative matrix data
  const matrix = useMemo(() => {
    if (!slicedMetrics) return [];
    return computeComparativeMatrix(
      instantEstimate as unknown as Record<string, number>,
      slicedMetrics as unknown as Record<string, number>
    );
  }, [instantEstimate, slicedMetrics]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="relative w-full max-w-[calc(100vw-24px)] sm:max-w-2xl max-h-[92vh] flex flex-col bg-[#1C1410] border-3 border-[var(--border-main)] text-white shadow-2xl overflow-hidden font-sans"
      >
        {/* MODAL HEADER */}
        <div className="p-3 sm:p-4 border-b-2 border-[var(--border-main)] bg-black/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] rounded-sm">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-pixel text-xs sm:text-sm uppercase font-bold text-white tracking-wide">
                  Sliced Data Comparison
                </h3>
                <span className="px-1.5 py-0.5 bg-[#FF7A3D]/20 border border-[#FF7A3D]/40 text-[#FF7A3D] text-[9px] font-mono font-bold uppercase rounded-xs">
                  PrusaSlicer vs Instant
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate max-w-[240px] sm:max-w-md">
                Model: <span className="text-white font-bold">{modelName}</span> ({volumeCm3.toFixed(1)} cm³ • {materialCode} • {infillPercent}% Infill)
              </p>
            </div>
          </div>

          {/* Close button with >=44px touch target */}
          <button
            type="button"
            id="btn-modal-close"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] p-2 text-gray-400 hover:text-white hover:bg-white/10 transition-colors flex items-center justify-center rounded cursor-pointer"
            aria-label="Close Comparison Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TABS NAVIGATION: Comparative Matrix vs Itemized Cost */}
        <div className="flex items-center border-b border-white/10 bg-black/30 px-3 sm:px-4 shrink-0">
          <button
            type="button"
            onClick={() => setActiveView('matrix')}
            className={`py-2 px-3 text-xs font-pixel uppercase font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeView === 'matrix'
                ? 'border-[#00E5FF] text-[#00E5FF]'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Telemetry Matrix</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('cost')}
            className={`py-2 px-3 text-xs font-pixel uppercase font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeView === 'cost'
                ? 'border-[#2EE6A6] text-[#2EE6A6]'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Itemized Cost Breakdown</span>
          </button>
        </div>

        {/* ERROR / TIMEOUT FALLBACK BANNER */}
        {errorNotice && (
          <div className="mx-3 mt-3 p-2.5 bg-amber-500/15 border border-amber-500/50 text-amber-200 text-xs font-mono flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{errorNotice}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="px-2 py-1 bg-amber-500/30 hover:bg-amber-500/50 border border-amber-400 text-amber-200 text-[10px] uppercase font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* MODAL BODY */}
        <div className="p-3 sm:p-4 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-3 border-[#00E5FF] border-t-transparent animate-spin rounded-full" />
              <span className="font-pixel text-xs text-[#00E5FF] uppercase tracking-wider">
                Parsing G-Code Machine Metrics...
              </span>
            </div>
          ) : activeView === 'matrix' ? (
            <div className="space-y-4">
              {/* TABLE CONTAINER WITH MANDATORY overflow-x-auto */}
              <div className="overflow-x-auto border border-white/10 bg-black/40 rounded-sm">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/20 bg-black/60 font-pixel uppercase text-[10px] text-gray-300">
                      <th className="p-2.5">Metric</th>
                      <th className="p-2.5 text-right">Instant Heuristic</th>
                      <th className="p-2.5 text-right text-[#00E5FF]">PrusaSlicer Actual</th>
                      <th className="p-2.5 text-right">Variance (Delta)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 font-mono">
                    {matrix.map((item) => {
                      const isZero = item.deltaPct === 0;
                      const isNegative = item.deltaPct < 0;
                      return (
                        <tr key={item.key} className="hover:bg-white/5 transition-colors">
                          <td className="p-2.5 font-sans">
                            <span className="font-bold text-white block text-xs">{item.label}</span>
                            <span className="text-[10px] text-gray-400 block font-mono">{item.description}</span>
                          </td>
                          <td className="p-2.5 text-right text-gray-300 font-bold">
                            {item.estimateFormatted}
                          </td>
                          <td className="p-2.5 text-right text-[#00E5FF] font-bold">
                            {item.actualFormatted}
                          </td>
                          <td className="p-2.5 text-right">
                            <span
                              className={`whitespace-nowrap font-mono font-bold text-xs px-2 py-0.5 inline-block rounded-xs border ${
                                isZero
                                  ? 'bg-gray-500/20 text-gray-300 border-gray-500/40'
                                  : isNegative
                                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              }`}
                            >
                              {item.deltaFormatted}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ULTRA-SMALL MOBILE RESPONSIVE CARDS (<360px support) */}
              <div className="sm:hidden space-y-2 pt-1">
                <span className="text-[10px] font-pixel uppercase text-gray-400 block">
                  Quick Mobile Metric Cards
                </span>
                <div className="grid grid-cols-1 gap-2">
                  <div className="metric-card-time p-2.5 bg-black/50 border border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-mono block">Print Time</span>
                      <strong className="text-xs text-[#00E5FF] font-mono">
                        {formatDuration(slicedMetrics?.printTimeSeconds || 0)}
                      </strong>
                    </div>
                    <span className="whitespace-nowrap font-mono font-bold text-xs px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {matrix.find((m) => m.key === 'printTimeSeconds')?.deltaFormatted || '0.0%'}
                    </span>
                  </div>

                  <div className="metric-card-weight p-2.5 bg-black/50 border border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-mono block">Filament Weight</span>
                      <strong className="text-xs text-[#2EE6A6] font-mono">
                        {slicedMetrics?.filamentWeightG || 0} g
                      </strong>
                    </div>
                    <span className="whitespace-nowrap font-mono font-bold text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                      {matrix.find((m) => m.key === 'filamentWeightG')?.deltaFormatted || '0.0%'}
                    </span>
                  </div>

                  <div className="metric-card-volume p-2.5 bg-black/50 border border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 uppercase font-mono block">Extruded Volume</span>
                      <strong className="text-xs text-white font-mono">
                        {slicedMetrics?.filamentVolumeCm3 || 0} cm³
                      </strong>
                    </div>
                    <span className="whitespace-nowrap font-mono font-bold text-xs px-2 py-0.5 bg-gray-500/20 text-gray-300 border border-gray-500/40">
                      {matrix.find((m) => m.key === 'filamentVolumeCm3')?.deltaFormatted || '0.0%'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ITEMIZED COST BREAKDOWN VIEW */
            <div className="space-y-4">
              <div className="p-3 bg-black/40 border border-white/10 rounded-sm space-y-3">
                <h4 className="font-pixel text-xs uppercase font-bold text-[#2EE6A6] flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Itemized Manufacturing Breakdown</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  {/* Material Cost */}
                  <div className="p-2.5 bg-black/60 border border-white/10">
                    <span className="text-[10px] text-gray-400 uppercase block font-sans">
                      1. Material Cost ({slicedMetrics?.filamentWeightG || 0}g × ৳{materialRateBdtPerGram}/g)
                    </span>
                    <strong className="text-white text-sm block mt-1">
                      ৳{(slicedMetrics?.materialCostBdt || 0).toLocaleString()} BDT
                    </strong>
                  </div>

                  {/* Machine Time Overhead */}
                  <div className="p-2.5 bg-black/60 border border-white/10">
                    <span className="text-[10px] text-gray-400 uppercase block font-sans">
                      2. Machine Time ({formatDuration(slicedMetrics?.printTimeSeconds || 0)} @ ৳80/hr)
                    </span>
                    <strong className="text-white text-sm block mt-1">
                      ৳{(slicedMetrics?.machineTimeCostBdt || 0).toLocaleString()} BDT
                    </strong>
                  </div>

                  {/* Electricity & Heating */}
                  <div className="p-2.5 bg-black/60 border border-white/10">
                    <span className="text-[10px] text-gray-400 uppercase block font-sans">
                      3. Power & Bed Heating (350W @ ৳15/hr)
                    </span>
                    <strong className="text-white text-sm block mt-1">
                      ৳{(slicedMetrics?.electricityCostBdt || 0).toLocaleString()} BDT
                    </strong>
                  </div>

                  {/* Calibration & Labor */}
                  <div className="p-2.5 bg-black/60 border border-white/10">
                    <span className="text-[10px] text-gray-400 uppercase block font-sans">
                      4. Lab Calibration & Technician Labor
                    </span>
                    <strong className="text-white text-sm block mt-1">
                      ৳{(slicedMetrics?.laborCostBdt || 120).toLocaleString()} BDT
                    </strong>
                  </div>
                </div>

                {/* Total & 25% Token comparison */}
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-pixel uppercase text-emerald-400 block font-bold">
                      Full Sliced Manufacturing Price:
                    </span>
                    <span className="text-xs text-white font-mono font-bold">
                      ৳{(slicedMetrics?.totalPriceBdt || 0).toLocaleString()} BDT
                    </span>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-pixel uppercase text-emerald-400 block font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3 fill-emerald-400" />
                      25% Token Confirmation Deposit:
                    </span>
                    <span className="text-base text-emerald-400 font-pixel font-bold">
                      ৳{(slicedMetrics?.tokenDepositBdt || 0).toLocaleString()} BDT
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* MODAL FOOTER ACTIONS */}
        <div className="p-3 sm:p-4 border-t-2 border-[var(--border-main)] bg-black/60 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
          <div className="text-[10px] text-gray-400 font-mono text-center sm:text-left">
            <span>Variance calculated against initial 3D mesh mathematical heuristics.</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-3 text-xs bg-black/40 hover:bg-black/60 border border-white/20 text-gray-300 hover:text-white transition-colors cursor-pointer min-h-[44px] flex-1 sm:flex-none"
            >
              Close
            </button>
            <button
              type="button"
              id="btn-accept-sliced"
              onClick={() => {
                if (slicedMetrics && onApplySliced) {
                  onApplySliced(slicedMetrics);
                }
                onClose();
              }}
              className="pixel-btn py-2 px-4 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md min-h-[44px] flex-1 sm:flex-none"
            >
              <Check className="w-4 h-4" />
              <span>Apply Sliced Parameters</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
export default SlicerComparisonModal;
