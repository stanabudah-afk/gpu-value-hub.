import { useState, useEffect, useMemo } from "react";
import { useSearch, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ALL_GPUS, type GPU } from "@/data/gpus";
import { getBrandDot, getVerdictBadge } from "@/lib/hardware-utils";
import { useCurrency } from "@/contexts/CurrencyContext";
import { BASE_MARKET } from "@/lib/currency";
import { buildComparison, type Side } from "@/lib/compare-engine";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Cpu } from "lucide-react";
import { GpuCombobox } from "@/components/compare/GpuCombobox";
import { pushRecentCompare } from "@/lib/recent-compare";
import { BattleHero } from "@/components/compare/BattleHero";
import { WinnerDashboard } from "@/components/compare/WinnerDashboard";
import { CategoryBattles } from "@/components/compare/CategoryBattles";
import { BuyerRecommendations } from "@/components/compare/BuyerRecommendations";
import { UpgradeVerdict } from "@/components/compare/UpgradeVerdict";
import { FullSpecTable } from "@/components/compare/FullSpecTable";

// ─── GPU Selector ─────────────────────────────────────────────────────────────

function GPUSelector({
  label,
  value,
  onChange,
  excludeSlug,
}: {
  label: string;
  value: GPU | null;
  onChange: (gpu: GPU | null) => void;
  excludeSlug?: string;
}) {
  const { format } = useCurrency();
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <GpuCombobox
        value={value}
        onChange={onChange}
        excludeSlug={excludeSlug}
        ariaLabel={label}
      />

      <AnimatePresence mode="wait">
        {value ? (
          <motion.div
            key={value.slug}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="rounded-lg border border-white/10 bg-secondary/40 p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`h-2 w-2 rounded-full shrink-0 ${getBrandDot(value.brand)}`} />
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {value.brand}
              </span>
            </div>
            <p className="font-black font-mono text-lg leading-tight mb-2 break-words">
              {value.name}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-bold border rounded px-2 py-0.5 ${getVerdictBadge(value.verdict)}`}
              >
                {value.verdict}
              </span>
              <span className="text-xs text-muted-foreground">{value.vram}</span>
              <span className="text-xs text-muted-foreground">
                Avg UK: {format(value.avgUsedUK, BASE_MARKET)}
              </span>
            </div>
          </motion.div>
        ) : (
          <div
            key="empty"
            className="h-[104px] rounded-lg border border-dashed border-white/10 flex items-center justify-center"
          >
            <span className="text-xs text-muted-foreground/40">No GPU selected</span>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Overall recommendation copy ────────────────────────────────────────────

function overallText(
  gpuA: GPU,
  gpuB: GPU,
  valuePick: Side,
  perfPick: Side,
): string {
  if (valuePick === "tie" && perfPick === "tie") {
    return `${gpuA.name} and ${gpuB.name} are extremely close on every metric. Check live prices on eBay UK, Facebook Marketplace, and CEX — whichever you can source cheaper is the smarter buy.`;
  }
  if (valuePick !== "tie" && perfPick !== "tie" && valuePick === perfPick) {
    const winner = valuePick === "a" ? gpuA : gpuB;
    const other = valuePick === "a" ? gpuB : gpuA;
    return `The ${winner.name} is the clear winner — it's faster and offers better value for money at UK used prices. We'd recommend it over the ${other.name} unless you find a significantly cheaper deal on the ${other.name}.`;
  }
  if (valuePick !== "tie" && perfPick !== "tie" && valuePick !== perfPick) {
    const valueWinner = valuePick === "a" ? gpuA : gpuB;
    const perfWinner = perfPick === "a" ? gpuA : gpuB;
    return `It's a split. The ${perfWinner.name} is faster outright, but the ${valueWinner.name} offers better value for money. Budget-conscious? Go with the ${valueWinner.name}. Want every frame you can get? Pick the ${perfWinner.name}.`;
  }
  if (valuePick !== "tie" && perfPick === "tie") {
    const winner = valuePick === "a" ? gpuA : gpuB;
    const other = valuePick === "a" ? gpuB : gpuA;
    return `Both GPUs perform about the same in-game, but the ${winner.name} offers better value for money. Unless you get a great deal on the ${other.name}, the ${winner.name} is the smarter pick.`;
  }
  if (perfPick !== "tie" && valuePick === "tie") {
    const winner = perfPick === "a" ? gpuA : gpuB;
    return `Both are similarly priced on the UK used market, but the ${winner.name} is meaningfully faster. At similar prices, the extra performance makes it the better buy.`;
  }
  return `Check live prices on eBay UK and CEX for the best deal between the ${gpuA.name} and ${gpuB.name}.`;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ComparePage() {
  const searchString = useSearch();

  const [gpuA, setGpuA] = useState<GPU | null>(null);
  const [gpuB, setGpuB] = useState<GPU | null>(null);

  // Initialise from URL params
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const slugA = params.get("a");
    const slugB = params.get("b");
    if (slugA) {
      const g = ALL_GPUS.find((g) => g.slug === slugA);
      if (g) setGpuA(g);
    }
    if (slugB) {
      const g = ALL_GPUS.find((g) => g.slug === slugB);
      if (g) setGpuB(g);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync URL params on change (no page navigation)
  useEffect(() => {
    const params = new URLSearchParams();
    if (gpuA) params.set("a", gpuA.slug);
    if (gpuB) params.set("b", gpuB.slug);
    const qs = params.toString();
    const newUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  }, [gpuA, gpuB]);

  // Record completed pairs so the selectors can surface them on focus.
  useEffect(() => {
    if (gpuA && gpuB) pushRecentCompare([gpuA.slug, gpuB.slug]);
  }, [gpuA, gpuB]);

  const both = gpuA !== null && gpuB !== null;

  const comparison = useMemo(
    () => (gpuA && gpuB ? buildComparison(gpuA, gpuB) : null),
    [gpuA, gpuB],
  );

  return (
    <div className="min-h-screen flex flex-col dark bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          {/* ── Page header ── */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">
              GPU <span className="text-primary">Face-Off</span>
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Pick any two GPUs for a head-to-head battle — winners, buyer
              recommendations, and an upgrade verdict, all backed by UK used
              market data.
            </p>
          </div>

          {/* ── GPU selectors ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            <GPUSelector
              label="Contender A"
              value={gpuA}
              onChange={setGpuA}
              excludeSlug={gpuB?.slug}
            />
            <GPUSelector
              label="Contender B"
              value={gpuB}
              onChange={setGpuB}
              excludeSlug={gpuA?.slug}
            />
          </div>

          {/* ── Empty state ── */}
          {!both && (
            <div className="rounded-xl border border-dashed border-white/10 bg-secondary/10 p-10 sm:p-14 text-center">
              <Cpu className="h-10 w-10 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground/50 font-medium text-sm">
                {gpuA ?? gpuB
                  ? "Now pick a second GPU to start the battle."
                  : "Select two GPUs above to start the face-off."}
              </p>
            </div>
          )}

          {/* ── Comparison ── */}
          <AnimatePresence>
            {both && comparison && (
              <motion.div
                key="comparison"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <BattleHero gpuA={gpuA!} gpuB={gpuB!} comparison={comparison} />

                <WinnerDashboard
                  gpuA={gpuA!}
                  gpuB={gpuB!}
                  comparison={comparison}
                  summary={overallText(
                    gpuA!,
                    gpuB!,
                    comparison.value,
                    comparison.perf,
                  )}
                />

                <CategoryBattles
                  gpuA={gpuA!}
                  gpuB={gpuB!}
                  comparison={comparison}
                />

                <BuyerRecommendations
                  gpuA={gpuA!}
                  gpuB={gpuB!}
                  comparison={comparison}
                />

                <UpgradeVerdict comparison={comparison} />

                <FullSpecTable gpuA={gpuA!} gpuB={gpuB!} />

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/deal-checker" className="flex-1">
                    <button className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-sm text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all">
                      Check a Used Deal
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </Link>
                  <Link href="/gpus" className="flex-1">
                    <button className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-secondary/40 px-5 py-3 font-semibold text-sm hover:bg-secondary/60 active:scale-[0.98] transition-all">
                      Browse All GPUs
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
}
