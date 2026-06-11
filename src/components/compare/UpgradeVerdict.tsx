import { ArrowRight, TrendingUp } from "lucide-react";
import type { GPU } from "@/data/gpus";
import { useCurrency } from "@/contexts/CurrencyContext";
import { BASE_MARKET } from "@/lib/currency";
import { brandAccent } from "@/lib/brand-accent";
import type { Comparison, UpgradeTier } from "@/lib/compare-engine";

const TIER: Record<UpgradeTier, { label: string; cls: string }> = {
  sidegrade: {
    label: "Sidegrade",
    cls: "text-slate-300 bg-slate-500/15 border-slate-500/30",
  },
  marginal: {
    label: "Marginal Upgrade",
    cls: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  },
  worthwhile: {
    label: "Worthwhile Upgrade",
    cls: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  },
  strong: {
    label: "Major Upgrade",
    cls: "text-primary bg-primary/10 border-primary/30",
  },
};

export function UpgradeVerdict({ comparison }: { comparison: Comparison }) {
  const { format } = useCurrency();
  const { upgrade } = comparison;
  const { base, target, tier, upliftPct, pricePremium, vramJump, isSidegrade } =
    upgrade;
  const baseAccent = brandAccent(base.brand);
  const targetAccent = brandAccent(target.brand);
  const tierMeta = TIER[tier];

  const premiumPhrase =
    pricePremium > 0
      ? `for ${format(pricePremium, BASE_MARKET)} more`
      : pricePremium < 0
        ? `and it's ${format(-pricePremium, BASE_MARKET)} cheaper`
        : "at the same used price";

  const uplift = Math.round(upliftPct);

  let sentence: string;
  if (isSidegrade) {
    sentence = `${base.name} and ${target.name} trade blows — moving between them is a sidegrade, not an upgrade. Only switch for a specific feature (more VRAM or better efficiency) you actually need.`;
  } else if (tier === "marginal") {
    sentence = `Going from the ${base.name} to the ${target.name} nets roughly ${uplift}% more performance ${premiumPhrase}. It's a small step up — only worth it if you find the ${target.name} at a strong price.`;
  } else if (tier === "worthwhile") {
    sentence = `Upgrading from the ${base.name} to the ${target.name} delivers about ${uplift}% more performance ${premiumPhrase}${
      vramJump > 0 ? `, plus ${vramJump}GB more VRAM` : ""
    } — a worthwhile jump, especially if you game at higher resolutions.`;
  } else {
    sentence = `The ${target.name} is a major leap over the ${base.name}: around ${uplift}% more performance ${premiumPhrase}${
      vramJump > 0 ? ` and ${vramJump}GB more VRAM` : ""
    }. If you're on a ${base.name}, this is a clear upgrade.`;
  }

  return (
    <section className="mb-8">
      <h2 className="text-lg sm:text-xl font-black tracking-tight mb-4">
        Upgrade <span className="text-primary">Verdict</span>
      </h2>
      <div className="rounded-2xl border border-white/10 bg-secondary/30 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          {/* Upgrade path */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span
              className={`font-black font-mono text-sm sm:text-base truncate ${baseAccent.text}`}
            >
              {base.name}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
            <span
              className={`font-black font-mono text-sm sm:text-base truncate ${targetAccent.text}`}
            >
              {target.name}
            </span>
          </div>
          {/* Tier pill */}
          <span
            className={`self-start sm:self-auto shrink-0 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest border rounded-full px-3 py-1.5 ${tierMeta.cls}`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            {tierMeta.label}
          </span>
        </div>

        {/* Stat chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {!isSidegrade && (
            <span className="text-xs font-bold tabular-nums rounded-md bg-background/60 border border-white/5 px-2.5 py-1">
              +{uplift}% performance
            </span>
          )}
          <span className="text-xs font-bold tabular-nums rounded-md bg-background/60 border border-white/5 px-2.5 py-1">
            {pricePremium > 0
              ? `+${format(pricePremium, BASE_MARKET)} used`
              : pricePremium < 0
                ? `${format(-pricePremium, BASE_MARKET)} cheaper`
                : "Same used price"}
          </span>
          {vramJump > 0 && (
            <span className="text-xs font-bold tabular-nums rounded-md bg-background/60 border border-white/5 px-2.5 py-1">
              +{vramJump}GB VRAM
            </span>
          )}
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">{sentence}</p>
      </div>
    </section>
  );
}
