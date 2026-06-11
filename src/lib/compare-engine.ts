/**
 * Compare engine — pure, display-only derivations for the GPU "versus" page.
 *
 * IMPORTANT: this module only READS existing GPU fields and derives presentation
 * metrics (efficiency, future-proofing, buyer fit, upgrade verdict). It never
 * mutates stored scores, prices, rankings, or calibration. All currency values
 * are returned as raw numbers tagged with a base currency so the UI can format
 * them at display time.
 */

import type { GPU } from "@/data/gpus";
import { BASE_MARKET, type CurrencyCode } from "@/lib/currency";

export type Side = "a" | "b" | "tie";

// ─── Derived metric helpers ─────────────────────────────────────────────────

export function parseVramGB(vram: string): number {
  const m = vram.match(/(\d+)\s*GB/i);
  return m ? parseInt(m[1], 10) : 0;
}

/** Average of the three resolution scores (1080p / 1440p / 4K). */
export const avgScore = (g: GPU): number =>
  (g.score1080p + g.score1440p + g.score4K) / 3;

/** Performance per 100W — readable efficiency figure. Higher is better. */
export const perfPerWatt = (g: GPU): number =>
  g.tdpWatts > 0 ? (avgScore(g) / g.tdpWatts) * 100 : 0;

/**
 * Future-proofing index (~0..100): weights 4K capability, VRAM headroom, and
 * how recent the card is. Display-only composite — not a stored value.
 */
export function futureProofIndex(g: GPU): number {
  const vram = parseVramGB(g.vram);
  const vramScore = Math.min(vram / 24, 1) * 100; // 24GB+ saturates
  const recency = Math.max(0, Math.min((g.releaseYear - 2016) / 9, 1)) * 100;
  return g.score4K * 0.45 + vramScore * 0.35 + recency * 0.2;
}

function decide(
  va: number,
  vb: number,
  higherIsBetter: boolean,
  epsilon = 0,
): Side {
  if (Math.abs(va - vb) <= epsilon) return "tie";
  return (higherIsBetter ? va > vb : va < vb) ? "a" : "b";
}

/** Value winner: higher valueScore, tiebreak on cheaper used price. */
export function valueWinner(a: GPU, b: GPU): Side {
  if (a.valueScore !== b.valueScore) return a.valueScore > b.valueScore ? "a" : "b";
  if (a.avgUsedUK !== b.avgUsedUK) return a.avgUsedUK < b.avgUsedUK ? "a" : "b";
  return "tie";
}

// ─── Category battles ───────────────────────────────────────────────────────

export type CategoryKey =
  | "performance"
  | "value"
  | "vram"
  | "efficiency"
  | "futureproof"
  | "affordability";

export interface BattleSide {
  /** Pre-formatted display string (non-currency categories). */
  display: string;
  /** Raw currency amount (currency categories only — UI formats it). */
  amount?: number;
  /** Currency base for `amount`. */
  base?: CurrencyCode;
  /** Bar fill 0..1 for the relative battle bar. */
  fill: number;
}

export interface CategoryStat {
  key: CategoryKey;
  winner: Side;
  a: BattleSide;
  b: BattleSide;
}

function ratio(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0.06, Math.min(value / max, 1));
}

// ─── Buyer recommendations ──────────────────────────────────────────────────

export type BuyerKey =
  | "budget"
  | "1080p"
  | "1440p"
  | "4k"
  | "competitive"
  | "longterm";

export interface BuyerRec {
  key: BuyerKey;
  pick: Side;
  reason: string;
}

// ─── Upgrade verdict ────────────────────────────────────────────────────────

export type UpgradeTier = "sidegrade" | "marginal" | "worthwhile" | "strong";

export interface UpgradeInfo {
  base: GPU; // slower card (upgrade from)
  target: GPU; // faster card (upgrade to)
  isSidegrade: boolean;
  upliftPct: number;
  /** target.avgUsedUK - base.avgUsedUK, in GBP (BASE_MARKET). May be negative. */
  pricePremium: number;
  vramJump: number;
  tier: UpgradeTier;
}

// ─── Full comparison ────────────────────────────────────────────────────────

export interface Comparison {
  perf: Side;
  value: Side;
  vram: Side;
  efficiency: Side;
  futureproof: Side;
  affordability: Side;
  overall: Side;
  /** Performance uplift of the faster card over the slower one (%). */
  perfUpliftPct: number;
  categories: CategoryStat[];
  buyers: BuyerRec[];
  upgrade: UpgradeInfo;
}

export function buildComparison(a: GPU, b: GPU): Comparison {
  const aAvg = avgScore(a);
  const bAvg = avgScore(b);
  const aVram = parseVramGB(a.vram);
  const bVram = parseVramGB(b.vram);
  const aPpw = perfPerWatt(a);
  const bPpw = perfPerWatt(b);
  const aFp = futureProofIndex(a);
  const bFp = futureProofIndex(b);

  const perf = decide(aAvg, bAvg, true, 1);
  const value = valueWinner(a, b);
  const vram = decide(aVram, bVram, true, 0);
  const efficiency = decide(aPpw, bPpw, true, 1);
  const futureproof = decide(aFp, bFp, true, 2);
  const affordability = decide(a.avgUsedUK, b.avgUsedUK, false, 0); // cheaper wins

  // Weighted overall — performance and value dominate.
  let sa = 0;
  let sb = 0;
  const tally = (side: Side, w: number) => {
    if (side === "a") sa += w;
    else if (side === "b") sb += w;
  };
  tally(perf, 3);
  tally(value, 3);
  tally(futureproof, 1.5);
  tally(vram, 1);
  tally(efficiency, 1);
  tally(affordability, 1);
  const overall: Side =
    Math.abs(sa - sb) < 0.5 ? "tie" : sa > sb ? "a" : "b";

  // Reuse the same performance decision (and epsilon) so the Upgrade Verdict and
  // Winner Dashboard never disagree on whether one card is actually faster.
  const faster = perf;
  const slowerAvg = Math.min(aAvg, bAvg);
  const perfUpliftPct =
    slowerAvg > 0 ? (Math.abs(aAvg - bAvg) / slowerAvg) * 100 : 0;

  // Category battle bars (relative within the pair where appropriate).
  const maxVram = Math.max(aVram, bVram);
  const maxPpw = Math.max(aPpw, bPpw);
  const minPrice = Math.min(a.avgUsedUK, b.avgUsedUK);

  const categories: CategoryStat[] = [
    {
      key: "performance",
      winner: perf,
      a: { display: `${Math.round(aAvg)}`, fill: ratio(aAvg, 100) },
      b: { display: `${Math.round(bAvg)}`, fill: ratio(bAvg, 100) },
    },
    {
      key: "value",
      winner: value,
      a: { display: `${a.valueScore}`, fill: ratio(a.valueScore, 100) },
      b: { display: `${b.valueScore}`, fill: ratio(b.valueScore, 100) },
    },
    {
      key: "vram",
      winner: vram,
      a: { display: `${aVram}GB`, fill: ratio(aVram, maxVram) },
      b: { display: `${bVram}GB`, fill: ratio(bVram, maxVram) },
    },
    {
      key: "efficiency",
      winner: efficiency,
      a: { display: `${Math.round(aPpw)}`, fill: ratio(aPpw, maxPpw) },
      b: { display: `${Math.round(bPpw)}`, fill: ratio(bPpw, maxPpw) },
    },
    {
      key: "futureproof",
      winner: futureproof,
      a: { display: `${Math.round(aFp)}`, fill: ratio(aFp, 100) },
      b: { display: `${Math.round(bFp)}`, fill: ratio(bFp, 100) },
    },
    {
      key: "affordability",
      winner: affordability,
      a: {
        display: "",
        amount: a.avgUsedUK,
        base: BASE_MARKET,
        fill: ratio(minPrice, a.avgUsedUK),
      },
      b: {
        display: "",
        amount: b.avgUsedUK,
        base: BASE_MARKET,
        fill: ratio(minPrice, b.avgUsedUK),
      },
    },
  ];

  const buyers = buildBuyers(a, b);
  const upgrade = buildUpgrade(a, b, faster);

  return {
    perf,
    value,
    vram,
    efficiency,
    futureproof,
    affordability,
    overall,
    perfUpliftPct,
    categories,
    buyers,
    upgrade,
  };
}

function buildBuyers(a: GPU, b: GPU): BuyerRec[] {
  const cheaper = decide(a.avgUsedUK, b.avgUsedUK, false, 0);
  const aAvg = avgScore(a);
  const bAvg = avgScore(b);
  const closePerf = Math.abs(aAvg - bAvg) / Math.min(aAvg, bAvg) < 0.1;

  const d1080 = a.score1080p - b.score1080p;
  const d1440 = a.score1440p - b.score1440p;
  const d4k = a.score4K - b.score4K;
  const close = (d: number, t = 3) => Math.abs(d) < t;

  const recs: BuyerRec[] = [];

  // Budget gamers
  recs.push({
    key: "budget",
    pick: cheaper,
    reason:
      cheaper === "tie"
        ? "Priced the same on the used market — grab whichever you find a deal on first."
        : closePerf
          ? "Lowest entry price with no meaningful drop in performance."
          : "The cheapest way in — you trade some performance for the lower price.",
  });

  // 1080p gamers
  recs.push({
    key: "1080p",
    pick: close(d1080) ? cheaper : d1080 > 0 ? "a" : "b",
    reason: close(d1080)
      ? "Both comfortably max out 1080p, so the better-priced card wins."
      : "Noticeably higher 1080p frame rates.",
  });

  // 1440p gamers
  recs.push({
    key: "1440p",
    pick: close(d1440) ? cheaper : d1440 > 0 ? "a" : "b",
    reason: close(d1440)
      ? "Near-identical at 1440p — let price decide."
      : "Stronger 1440p performance for high-refresh play.",
  });

  // 4K gamers
  const pick4k: Side = close(d4k, 2) ? cheaper : d4k > 0 ? "a" : "b";
  const w4k = pick4k === "a" ? a : pick4k === "b" ? b : null;
  recs.push({
    key: "4k",
    pick: pick4k,
    reason: close(d4k, 2)
      ? "Effectively matched at 4K — the cheaper card makes more sense."
      : w4k && w4k.score4K < 45
        ? "Stronger at 4K, though neither is a true 4K powerhouse."
        : "Clearly the better 4K performer.",
  });

  // Competitive gamers (max 1080p frames; efficiency tiebreak)
  const pickComp: Side = close(d1080, 1)
    ? decide(perfPerWatt(a), perfPerWatt(b), true, 1)
    : d1080 > 0
      ? "a"
      : "b";
  recs.push({
    key: "competitive",
    pick: pickComp === "tie" ? cheaper : pickComp,
    reason: close(d1080, 1)
      ? "Matched on 1080p frames — the cooler, more efficient card edges it for long sessions."
      : "Highest 1080p frame rates for high-refresh competitive play.",
  });

  // Long-term buyers (future-proofing)
  const fp = decide(futureProofIndex(a), futureProofIndex(b), true, 2);
  const wfp = fp === "a" ? a : fp === "b" ? b : null;
  recs.push({
    key: "longterm",
    pick: fp,
    reason:
      fp === "tie" || !wfp
        ? "Equally future-proof on VRAM and 4K headroom."
        : `${parseVramGB(wfp.vram)}GB of VRAM and stronger 4K headroom make it the safer long-term buy.`,
  });

  return recs;
}

function buildUpgrade(a: GPU, b: GPU, faster: Side): UpgradeInfo {
  if (faster === "tie") {
    return {
      base: a,
      target: b,
      isSidegrade: true,
      upliftPct: 0,
      pricePremium: b.avgUsedUK - a.avgUsedUK,
      vramJump: parseVramGB(b.vram) - parseVramGB(a.vram),
      tier: "sidegrade",
    };
  }

  const target = faster === "a" ? a : b;
  const base = faster === "a" ? b : a;
  const baseAvg = avgScore(base);
  const upliftPct = baseAvg > 0 ? ((avgScore(target) - baseAvg) / baseAvg) * 100 : 0;
  const pricePremium = target.avgUsedUK - base.avgUsedUK;
  const vramJump = parseVramGB(target.vram) - parseVramGB(base.vram);

  let tier: UpgradeTier;
  if (upliftPct < 12) tier = "marginal";
  else if (upliftPct < 28) tier = "worthwhile";
  else tier = "strong";

  // If the faster card is also same-price or cheaper used, it's a clearer win.
  if (pricePremium <= 0) {
    if (tier === "marginal") tier = "worthwhile";
    else if (tier === "worthwhile") tier = "strong";
  }

  return {
    base,
    target,
    isSidegrade: false,
    upliftPct,
    pricePremium,
    vramJump,
    tier,
  };
}
