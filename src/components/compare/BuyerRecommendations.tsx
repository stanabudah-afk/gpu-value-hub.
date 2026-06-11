import { Wallet, Monitor, Tv, Target, Clock, Gamepad2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { GPU } from "@/data/gpus";
import { brandAccent } from "@/lib/brand-accent";
import type { BuyerKey, Comparison, Side } from "@/lib/compare-engine";

const META: Record<BuyerKey, { label: string; Icon: LucideIcon }> = {
  budget: { label: "Budget Gamers", Icon: Wallet },
  "1080p": { label: "1080p Gamers", Icon: Monitor },
  "1440p": { label: "1440p Gamers", Icon: Gamepad2 },
  "4k": { label: "4K Gamers", Icon: Tv },
  competitive: { label: "Competitive", Icon: Target },
  longterm: { label: "Long-Term Buyers", Icon: Clock },
};

function pickGpu(side: Side, a: GPU, b: GPU): GPU | null {
  return side === "a" ? a : side === "b" ? b : null;
}

export function BuyerRecommendations({
  gpuA,
  gpuB,
  comparison,
}: {
  gpuA: GPU;
  gpuB: GPU;
  comparison: Comparison;
}) {
  return (
    <section className="mb-8">
      <h2 className="text-lg sm:text-xl font-black tracking-tight mb-1">
        Buyer <span className="text-primary">Recommendations</span>
      </h2>
      <p className="text-sm text-muted-foreground mb-4">
        Which card fits your kind of gaming.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {comparison.buyers.map((rec) => {
          const meta = META[rec.key];
          const { Icon } = meta;
          const winner = pickGpu(rec.pick, gpuA, gpuB);
          const accent = winner ? brandAccent(winner.brand) : null;
          return (
            <div
              key={rec.key}
              className="rounded-xl border border-white/10 bg-secondary/30 p-4 flex flex-col gap-2"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-widest">
                  {meta.label}
                </span>
              </div>
              {winner && accent ? (
                <p
                  className={`font-black font-mono text-sm leading-tight break-words ${accent.text}`}
                >
                  {winner.name}
                </p>
              ) : (
                <p className="font-black font-mono text-sm">Either card</p>
              )}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {rec.reason}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
