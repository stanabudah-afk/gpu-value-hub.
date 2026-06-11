import { motion } from "framer-motion";
import {
  Gamepad2,
  Wallet,
  MemoryStick,
  Gauge,
  ShieldCheck,
  Coins,
  Trophy,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { GPU } from "@/data/gpus";
import { useCurrency } from "@/contexts/CurrencyContext";
import { brandAccent } from "@/lib/brand-accent";
import type { CategoryKey, BattleSide, CategoryStat, Comparison } from "@/lib/compare-engine";

const META: Record<
  CategoryKey,
  { title: string; subtitle: string; Icon: LucideIcon; unit: string }
> = {
  performance: {
    title: "Gaming Performance",
    subtitle: "Average across 1080p · 1440p · 4K",
    Icon: Gamepad2,
    unit: "/100",
  },
  value: {
    title: "Value For Money",
    subtitle: "GPUValue value score",
    Icon: Wallet,
    unit: "/100",
  },
  vram: {
    title: "VRAM",
    subtitle: "Video memory capacity",
    Icon: MemoryStick,
    unit: "",
  },
  efficiency: {
    title: "Power Efficiency",
    subtitle: "Performance per 100W",
    Icon: Gauge,
    unit: "",
  },
  futureproof: {
    title: "Future Proofing",
    subtitle: "VRAM · 4K · recency index",
    Icon: ShieldCheck,
    unit: "/100",
  },
  affordability: {
    title: "Used Market Value",
    subtitle: "Typical UK used price — lower is better",
    Icon: Coins,
    unit: "",
  },
};

function Bar({
  gpu,
  data,
  isWinner,
  unit,
}: {
  gpu: GPU;
  data: BattleSide;
  isWinner: boolean;
  unit: string;
}) {
  const { format } = useCurrency();
  const accent = brandAccent(gpu.brand);
  const value =
    data.amount != null && data.base
      ? format(data.amount, data.base)
      : `${data.display}${unit}`;
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span
          className={`text-xs font-medium truncate ${
            isWinner ? accent.text : "text-muted-foreground"
          }`}
        >
          {gpu.name}
        </span>
        <span
          className={`flex items-center gap-1 text-xs font-black tabular-nums shrink-0 ${
            isWinner ? accent.text : "text-muted-foreground"
          }`}
        >
          {value}
          {isWinner && <Trophy className="h-3 w-3" />}
        </span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${data.fill * 100}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={`h-full rounded-full ${accent.bar} ${isWinner ? "" : "opacity-40"}`}
        />
      </div>
    </div>
  );
}

function BattleCard({
  stat,
  gpuA,
  gpuB,
}: {
  stat: CategoryStat;
  gpuA: GPU;
  gpuB: GPU;
}) {
  const meta = META[stat.key];
  const { Icon } = meta;
  return (
    <div className="rounded-xl border border-white/10 bg-secondary/30 p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-0.5">
        <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
        <h3 className="font-bold text-sm">{meta.title}</h3>
      </div>
      <p className="text-[11px] text-muted-foreground mb-3.5">{meta.subtitle}</p>
      <div className="space-y-3">
        <Bar
          gpu={gpuA}
          data={stat.a}
          isWinner={stat.winner === "a"}
          unit={meta.unit}
        />
        <Bar
          gpu={gpuB}
          data={stat.b}
          isWinner={stat.winner === "b"}
          unit={meta.unit}
        />
      </div>
    </div>
  );
}

export function CategoryBattles({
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
      <h2 className="text-lg sm:text-xl font-black tracking-tight mb-4">
        Category <span className="text-primary">Battles</span>
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {comparison.categories.map((stat) => (
          <BattleCard key={stat.key} stat={stat} gpuA={gpuA} gpuB={gpuB} />
        ))}
      </div>
    </section>
  );
}
