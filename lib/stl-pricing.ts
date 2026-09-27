/**
 * BDFAB - 3D Printing Pricing Calculation Engine
 * 
 * Deterministic pricing computation for instant client estimates and quotes.
 * Supports material rates, resolution factors, priority multipliers, color surcharges,
 * setup fees, and quantity discounts.
 */

import { WeightEstimate } from './stl-parser';

export interface MaterialOption {
  id: string;
  code: string;
  name: string;
  rateBdtPerGram: number;
  densityGCm3: number;
  description: string;
  badge?: string;
  popular?: boolean;
}

export interface ResolutionOption {
  id: string;
  label: string;
  layerHeightMm: number;
  priceFactor: number;
  description: string;
  timingNote: string;
}

export interface PriorityOption {
  id: string;
  label: string;
  priceFactor: number;
  estimatedDays: number;
  description: string;
  badge?: string;
}

export interface ColorOption {
  name: string;
  hex: string;
  surchargeFlatBdt: number;
}

export interface PricingConfig {
  materialRateBdtPerGram: number;
  setupFeeBdt: number;
  resolutionMultiplier: number;
  priorityMultiplier: number;
  colorSurchargeBdt: number;
  finishSurchargeBdt: number;
  quantity: number;
  minOrderBdt: number;
}

export interface PriceEstimate {
  materialCostBdt: number;
  setupFeeBdt: number;
  colorSurchargeBdt: number;
  finishSurchargeBdt: number;
  resolutionMultiplier: number;
  priorityMultiplier: number;
  subtotalBdt: number;
  unitPriceBdt: number;
  totalPriceBdt: number;
  estimatedWeightG: number;
  estimatedDays: number;
  isEstimated: boolean; // Flag explicitly marking client estimate
  disclaimerText: string;
  breakdown: {
    baseMaterialCost: number;
    rawSubtotalBeforeMultipliers: number;
    resolutionAdjustment: number;
    priorityAdjustment: number;
    quantityTotal: number;
  };
}

export const MATERIAL_OPTIONS: MaterialOption[] = [
  {
    id: 'PLA',
    code: 'PLA',
    name: 'PLA (Polylactic Acid)',
    rateBdtPerGram: 4.0,
    densityGCm3: 1.24,
    description: 'Eco-friendly, odorless, high surface detail. Ideal for standard prototypes and decor.',
    popular: true,
  },
  {
    id: 'PETG',
    code: 'PETG',
    name: 'PETG (Polyester)',
    rateBdtPerGram: 8.0,
    densityGCm3: 1.27,
    description: 'High impact strength, temperature & water resistance. Great for functional mechanical brackets.',
  },
  {
    id: 'ABS',
    code: 'ABS',
    name: 'ABS (Thermoplastic)',
    rateBdtPerGram: 6.0,
    densityGCm3: 1.04,
    description: 'Heat resistant and post-processable (acetone smoothing). Used for automotive/enclosure parts.',
  },
  {
    id: 'TPU',
    code: 'TPU',
    name: 'TPU (Flexible 95A)',
    rateBdtPerGram: 10.0,
    densityGCm3: 1.21,
    description: 'Flexible rubber-like elastomer. Shock absorbing, wear resistant, ideal for gaskets & bumpers.',
  },
  {
    id: 'NYLON',
    code: 'NYLON',
    name: 'Nylon Carbon Fiber (PA-CF)',
    rateBdtPerGram: 15.0,
    densityGCm3: 1.52,
    description: 'Industrial ultra-rigid composite with high tensile strength and chemical resilience.',
    badge: 'Industrial',
  },
  {
    id: 'RESIN',
    code: 'RESIN',
    name: 'High-Detail SLA Resin',
    rateBdtPerGram: 12.0,
    densityGCm3: 1.18,
    description: 'Smooth injection-mold finish for miniature figurines and master jewelry patterns.',
    badge: 'Ultra-Fine',
  },
];

export const RESOLUTION_OPTIONS: ResolutionOption[] = [
  {
    id: 'DRAFT',
    label: 'Draft (0.28mm)',
    layerHeightMm: 0.28,
    priceFactor: 0.85,
    description: 'Visible layer lines, fastest turnaround. Best for dimensional testing.',
    timingNote: 'Fastest',
  },
  {
    id: 'STANDARD',
    label: 'Standard (0.20mm)',
    layerHeightMm: 0.20,
    priceFactor: 1.0,
    description: 'Balanced strength, print speed, and surface quality. Recommended.',
    timingNote: 'Standard',
  },
  {
    id: 'FINE',
    label: 'Fine (0.12mm)',
    layerHeightMm: 0.12,
    priceFactor: 1.35,
    description: 'Crisp perimeters and shallow stair-stepping on curves.',
    timingNote: 'Moderate speed',
  },
  {
    id: 'ULTRA_FINE',
    label: 'Ultra Fine (0.08mm)',
    layerHeightMm: 0.08,
    priceFactor: 1.7,
    description: 'Near injection-molded smoothness. Best for display pieces.',
    timingNote: 'Slowest',
  },
];

export const PRIORITY_OPTIONS: PriorityOption[] = [
  {
    id: 'STANDARD',
    label: 'Standard Production',
    priceFactor: 1.0,
    estimatedDays: 4,
    description: 'Standard production queue with thorough quality checks.',
  },
  {
    id: 'EXPRESS',
    label: 'Express Priority',
    priceFactor: 1.3,
    estimatedDays: 2,
    description: 'Bumps model to the front of the active machine queue.',
    badge: 'Popular',
  },
  {
    id: 'RUSH',
    label: 'Emergency Rush (24h)',
    priceFactor: 1.6,
    estimatedDays: 1,
    description: 'Dedicated machine assignment with priority overnight packaging.',
    badge: 'Fastest',
  },
];

export const COLOR_OPTIONS: ColorOption[] = [
  { name: 'Cosmic Black', hex: '#1C1917', surchargeFlatBdt: 0 },
  { name: 'Snowflake White', hex: '#FAFAF9', surchargeFlatBdt: 0 },
  { name: 'Flare Orange', hex: '#FF7A3D', surchargeFlatBdt: 0 },
  { name: 'Forest Green', hex: '#166534', surchargeFlatBdt: 0 },
  { name: 'Ruby Red', hex: '#DC2626', surchargeFlatBdt: 0 },
  { name: 'Liquid Amber', hex: '#D97706', surchargeFlatBdt: 0 },
  { name: 'Silk Silver', hex: '#94A3B8', surchargeFlatBdt: 20 },
  { name: 'Gold Bronze', hex: '#CA8A04', surchargeFlatBdt: 30 },
];

export const DEFAULT_SETUP_FEE_BDT = 150;
export const DEFAULT_MIN_ORDER_BDT = 150;

/**
 * Calculates a complete price estimate for a 3D print job.
 */
export function calculatePrice(
  weightEstimate: WeightEstimate,
  config: Partial<PricingConfig> = {}
): PriceEstimate {
  const materialRate = config.materialRateBdtPerGram ?? 4.0;
  const setupFee = config.setupFeeBdt ?? DEFAULT_SETUP_FEE_BDT;
  const resFactor = config.resolutionMultiplier ?? 1.0;
  const priorityFactor = config.priorityMultiplier ?? 1.0;
  const colorSurcharge = config.colorSurchargeBdt ?? 0;
  const finishSurcharge = config.finishSurchargeBdt ?? 0;
  const quantity = Math.max(1, config.quantity ?? 1);
  const minOrder = config.minOrderBdt ?? DEFAULT_MIN_ORDER_BDT;

  // Material cost in BDT
  const materialCostBdt = Number((weightEstimate.estimatedWeightG * materialRate).toFixed(2));

  // Base sum before multipliers
  const baseCost = setupFee + materialCostBdt + colorSurcharge + finishSurcharge;

  // Apply multipliers
  const subtotalBdt = Number((baseCost * resFactor * priorityFactor).toFixed(2));
  const unitPriceBdt = Math.round(subtotalBdt);
  const rawTotalPrice = unitPriceBdt * quantity;
  const totalPriceBdt = Math.max(minOrder, rawTotalPrice);

  // Determine estimated turnaround time
  let estimatedDays = 4;
  if (priorityFactor >= 1.6) {
    estimatedDays = 1;
  } else if (priorityFactor >= 1.3) {
    estimatedDays = 2;
  }

  return {
    materialCostBdt,
    setupFeeBdt: setupFee,
    colorSurchargeBdt: colorSurcharge,
    finishSurchargeBdt: finishSurcharge,
    resolutionMultiplier: resFactor,
    priorityMultiplier: priorityFactor,
    subtotalBdt,
    unitPriceBdt,
    totalPriceBdt,
    estimatedWeightG: weightEstimate.estimatedWeightG,
    estimatedDays,
    isEstimated: true,
    disclaimerText: 'This is an instant algorithmic estimate based on 3D geometry. Exact filament usage and slicer duration are finalized upon machine queueing.',
    breakdown: {
      baseMaterialCost: materialCostBdt,
      rawSubtotalBeforeMultipliers: Number(baseCost.toFixed(2)),
      resolutionAdjustment: Number(((resFactor - 1) * baseCost).toFixed(2)),
      priorityAdjustment: Number(((priorityFactor - 1) * baseCost * resFactor).toFixed(2)),
      quantityTotal: rawTotalPrice,
    },
  };
}
