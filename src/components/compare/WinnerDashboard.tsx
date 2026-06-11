import { Zap, Wallet, MemoryStick, Gauge, Crown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { GPU } from "@/data/gpus";
import { brandAccent } from "@/lib/brand-accent";
import {
  avgScore,
  perfPerWatt,
  parseVramGB,
  type Comparison,
  type Side,
} from "@/lib/compare-engine";

function sides(side: Side, a: GPU, b: GPU): { winner: GPU; loser: GPU } | null {
  if (side === "a") return { winner: a, loser: b };
  if (side === "b") return { winner: b, loser: a };
  return null;
}

function Tile({
  label,
  Icon,
  side,
  winner,
  stat,
}: {
  label: string;
  Icon: LucideIcon;
  side: Side;
  winner: GPU | null;
  stat: string;
}) {
  const accent = winner ? brandAccent(winner.brand) : null;
  return (
    <div
      className={`rounded-xl border p-4 ${
        accent ? `${accent.border} ${accent.bgSoft}` : "border-white/10 bg-secondary/30"
      }`}
    >
      <div className="flex items-center gap-1.5 mb-2 text-muted-foreground">
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="text-[10px] font-bold uppercase tracking-widest">
          {label}
        </span>
      </div>
      {winner && accent ? (
        <p
          className={`font-black font-mono text-sm sm:text-base leading-tight break-words ${accent.text}`}
        >
          {winner.name}
        </p>
      ) : (
        <p className="font-black font-mono text-sm sm:text-base">Tie</p>
      )}
      <p className="text-[11px] text-muted-foreground mt-1 leading-tight">{stat}</p>
    </div>
  );
}

export function WinnerDashboard({
  gpuA,
  gpuB,
  comparison: c,
  summary,
}: {
  gpuA: GPU;
  gpuB: GPU;
  comparison: Comparison;
  summary: string;
}) {
  const perf = sides(c.perf, gpuA, gpuB);
  const value = sides(c.value, gpuA, gpuB);
  const vram = sides(c.vram, gpuA, gpuB);
  const eff = sides(c.efficiency, gpuA, gpuB);
  const overall = sides(c.overall, gpuA, gpuB);
  const overallAccent = overall ? brandAccent(overall.winner.brand) : null;

  const perfStat =
    c.perf === "tie"
      ? "Matched on average"
      : `${Math.round(c.perfUpliftPct)}% faster on average`;
  const valueStat = value
    ? `Value ${value.winner.valueScore} vs ${value.loser.valueScore}`
    : "Equal value score";
  const vramStat = vram
    ? `${parseVramGB(vram.winner.vram)}GB vs ${parseVramGB(vram.loser.vram)}GB`
    : `${parseVramGB(gpuA.vram)}GB each`;
  const effStat = eff
    ? `${Math.round(perfPerWatt(eff.winner))} vs ${Math.round(
        perfPerWatt(eff.loser),
      )} per 100W`
    : "Matched efficiency";

  return (
    <section className="mb-8">
      <h2 className="text-lg sm:text-xl font-black tracking-tight mb-4">
        Winner <span className="text-primary">Dashboard</span>
      </h2>

      {/* Overall recommendation */}
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:p-6 mb-3">
        <div className="flex items-center gap-2 mb-2">
          <Crown className="h-4 w-4 text-primary shrink-0" />
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Overall Recommendation
          </span>
        </div>
        {overall && overallAccent ? (
          <p className="font-black font-mono text-2xl sm:text-3xl mb-2 break-words">
            <span className={overallAccent.text}>{overall.winner.name}</span>
          </p>
        ) : (
          <p className="font-black font-mono text-2xl sm:text-3xl mb-2">
            Too close to call
          </p>
        )}
        <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
      </div>

      {/* Category winner tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Tile
          label="Performance"
          Icon={Zap}
          side={c.perf}
          winner={perf?.winner ?? null}
          stat={perfStat}
        />
        <Tile
          label="Value"
          Icon={Wallet}
          side={c.value}
          winner={value?.winner ?? null}
          stat={valueStat}
        />
        <Tile
          label="VRAM"
          Icon={MemoryStick}
          side={c.vram}
          winner={vram?.winner ?? null}
          stat={vramStat}
        />
        <Tile
          label="Efficiency"
          Icon={Gauge}
          side={c.efficiency}
          winner={eff?.winner ?? null}
          stat={effStat}
        />
      </div>
    </section>
  );
}
