/**
 * Brand-specific accent theming for the Compare "versus" experience.
 *
 * Each competitor side is tinted with its brand identity (NVIDIA green, AMD red,
 * Intel blue) so the page reads as a battle between two cards. This is LOCAL to
 * the compare visuals on purpose — it is richer than the shared `getBrandDot`
 * (single dot colour) and must not be consolidated into hardware-utils, which is
 * deliberately minimal.
 *
 * Class strings are written as literals so Tailwind's JIT compiler can see them.
 */

export interface BrandAccent {
  /** text-* colour for headings/values on this side */
  text: string;
  /** solid bar / fill colour */
  bar: string;
  /** indicator dot */
  dot: string;
  /** soft tinted background */
  bgSoft: string;
  /** subtle border */
  border: string;
  /** stronger border (winner emphasis) */
  borderStrong: string;
  /** focus/selected ring */
  ring: string;
  /** gradient start (use with bg-gradient-to-br ... to-transparent) */
  gradientFrom: string;
  /** outer glow for the winning card */
  glow: string;
  /** small chip background */
  chip: string;
}

const ACCENTS: Record<string, BrandAccent> = {
  NVIDIA: {
    text: "text-emerald-400",
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
    bgSoft: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    borderStrong: "border-emerald-500/60",
    ring: "ring-emerald-500/40",
    gradientFrom: "from-emerald-500/20",
    glow: "shadow-[0_0_45px_-12px_rgba(16,185,129,0.65)]",
    chip: "bg-emerald-500/15 text-emerald-300",
  },
  AMD: {
    text: "text-red-400",
    bar: "bg-red-500",
    dot: "bg-red-500",
    bgSoft: "bg-red-500/10",
    border: "border-red-500/30",
    borderStrong: "border-red-500/60",
    ring: "ring-red-500/40",
    gradientFrom: "from-red-500/20",
    glow: "shadow-[0_0_45px_-12px_rgba(239,68,68,0.65)]",
    chip: "bg-red-500/15 text-red-300",
  },
  Intel: {
    text: "text-sky-400",
    bar: "bg-sky-500",
    dot: "bg-sky-500",
    bgSoft: "bg-sky-500/10",
    border: "border-sky-500/30",
    borderStrong: "border-sky-500/60",
    ring: "ring-sky-500/40",
    gradientFrom: "from-sky-500/20",
    glow: "shadow-[0_0_45px_-12px_rgba(14,165,233,0.65)]",
    chip: "bg-sky-500/15 text-sky-300",
  },
};

const FALLBACK: BrandAccent = {
  text: "text-slate-300",
  bar: "bg-slate-500",
  dot: "bg-slate-500",
  bgSoft: "bg-slate-500/10",
  border: "border-slate-500/30",
  borderStrong: "border-slate-500/60",
  ring: "ring-slate-500/40",
  gradientFrom: "from-slate-500/20",
  glow: "shadow-[0_0_45px_-12px_rgba(100,116,139,0.6)]",
  chip: "bg-slate-500/15 text-slate-300",
};

export function brandAccent(brand: string): BrandAccent {
  return ACCENTS[brand] ?? FALLBACK;
}
