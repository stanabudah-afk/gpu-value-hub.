/**
 * Core hardware type foundation.
 * All hardware categories (GPU, CPU, RAM, Motherboard) extend BaseHardware.
 * Single source of truth for shared hardware types.
 *
 * Future expansion:
 *   interface CPU extends BaseHardware { category: "cpu"; cores: number; threads: number; socket: string; }
 *   interface RAM extends BaseHardware { category: "ram"; speedMHz: number; capacityGB: number; type: string; }
 *   interface Motherboard extends BaseHardware { category: "motherboard"; socket: string; formFactor: string; }
 */

export type HardwareCategory = "gpu" | "cpu" | "ram" | "motherboard";

export type Verdict = "Buy" | "Wait" | "Avoid";

export type DealVerdict =
  | "Excellent Deal"
  | "Good Deal"
  | "Fair Price"
  | "Slightly Overpriced"
  | "Avoid";

export interface HardwarePricing {
  msrp: number;
  avgUsedUK: number;
  cexPrice: number;
}

export interface BaseHardware extends HardwarePricing {
  category: HardwareCategory;
  slug: string;
  name: string;
  brand: string;
  releaseYear: number;
  tdpWatts: number;
  valueScore: number;
  verdict: Verdict;
  shortVerdict: string;
  summaryLines: string[];
  featured: boolean;
}

export interface DealResult {
  verdict: DealVerdict;
  avgMarketValue: number;
  difference: number;
  percentageDiff: number;
  valueScore: number;
  recommendation: string;
}

export type SearchResultType = "new" | "used";

export interface SearchResult {
  type: SearchResultType;
  slug: string;
  name: string;
  brand: string;
  category: HardwareCategory;
  valueScore: number;
  verdict?: Verdict;
  meta: string;
}
