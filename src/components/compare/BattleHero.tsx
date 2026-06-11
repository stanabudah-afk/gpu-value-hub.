import { motion } from "framer-motion";
import { Cpu, Crown } from "lucide-react";
import type { GPU } from "@/data/gpus";
import { useCurrency } from "@/contexts/CurrencyContext";
import { BASE_MARKET } from "@/lib/currency";
import { getVerdictBadge } from "@/lib/hardware-utils";
import { brandAccent } from "@/lib/brand-accent";
import type { Comparison } from "@/lib/compare-engine";

function Panel({
  gpu,
  isWinner,
  delay,
}: {
  gpu: GPU;
  isWinner: boolean;
  delay: number;
}) {
  const { format } = useCurrency();
  const a = brandAccent(gpu.brand);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`relative overflow-hidden rounded-2xl border p-5 sm:p-6 bg-gradient-to-br ${a.gradientFrom} to-transparent ${
        isWinner ? `${a.borderStrong} ${a.glow}` : "border-white/10"
      }`}
    >
      {isWinner && (
        <div
          className={`absolute right-0 top-0 flex items-center gap-1 rounded-bl-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-widest ${a.chip}`}
        >
          <Crown className="h-3 w-3" />
          Our Pick
        </div>
      )}

      <div className="flex items-center gap-2 mb-3">
        <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} />
        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {gpu.brand}
        </span>
      </div>

      <div className="flex items-start justify-between gap-3 mb-5">
        <h3 className="font-black font-mono text-xl sm:text-2xl leading-tight break-words">
          {gpu.name}
        </h3>
        <div
          className={`shrink-0 flex h-10 w-10 items-center justify-center rounded-lg ${a.bgSoft}`}
        >
          <Cpu className={`h-5 w-5 ${a.text}`} />
        </div>
      </div>

      <div className="flex items-end gap-2.5 mb-4">
        <span className={`text-5xl font-black leading-none tabular-nums ${a.text}`}>
          {gpu.valueScore}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1 leading-tight">
          Value
          <br />
          Score
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`text-xs font-bold border rounded px-2 py-0.5 ${getVerdictBadge(gpu.verdict)}`}
        >
          {gpu.verdict}
        </span>
        <span className="text-xs text-muted-foreground">{gpu.vram}</span>
      </div>

      <div className="mt-5 pt-4 border-t border-white/5 flex items-baseline justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Used price
        </span>
        <span className="font-black font-mono text-lg">
          {format(gpu.avgUsedUK, BASE_MARKET)}
        </span>
      </div>
    </motion.div>
  );
}

export function BattleHero({
  gpuA,
  gpuB,
  comparison,
}: {
  gpuA: GPU;
  gpuB: GPU;
  comparison: Comparison;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 items-stretch mb-8">
      <Panel gpu={gpuA} isWinner={comparison.overall === "a"} delay={0} />

      <div className="self-center flex items-center justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-background text-xs font-black uppercase tracking-widest text-muted-foreground shadow-lg">
          VS
        </div>
      </div>

      <Panel gpu={gpuB} isWinner={comparison.overall === "b"} delay={0.08} />
    </div>
  );
}
