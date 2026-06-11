import { useParams, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getGPUBySlug, type GPU } from "@/data/gpus";
import {
  getBrandDot,
  getScoreColor,
  getScoreBarColor,
  getScoreTextColor,
} from "@/lib/hardware-utils";
import { ArrowLeft, Zap, Calendar, HardDrive, Cpu, Gauge, Award, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";
import { useCurrency } from "@/contexts/CurrencyContext";
import { BASE_MSRP, BASE_MARKET } from "@/lib/currency";

function ScoreBar({ label, score }: { label: string; score: number }) {
  const color = getScoreBarColor(score);
  const textColor = getScoreTextColor(score);

  return (
    <div>
      <div className="flex justify-between mb-2 text-sm">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span className={`font-bold tabular-nums ${textColor}`}>{score}/100</span>
      </div>
      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-secondary/40 p-4 flex items-start gap-3">
      <div className="mt-0.5 text-primary shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">{label}</p>
        <p className="font-bold text-foreground break-words">{value}</p>
      </div>
    </div>
  );
}

function VerdictBanner({ verdict }: { verdict: GPU["verdict"] }) {
  const config: Record<GPU["verdict"], { bg: string; text: string; description: string }> = {
    Buy: {
      bg: "bg-green-500/10 border-green-500/30",
      text: "text-green-400",
      description: "This GPU offers strong value at its current price. We recommend it.",
    },
    Wait: {
      bg: "bg-yellow-500/10 border-yellow-500/30",
      text: "text-yellow-400",
      description: "Performance is solid but pricing makes it hard to fully recommend right now.",
    },
    Avoid: {
      bg: "bg-red-500/10 border-red-500/30",
      text: "text-red-400",
      description: "There are better options at this price point. We don't recommend buying this now.",
    },
  };
  const c = config[verdict];

  return (
    <div className={`rounded-xl border p-5 h-full ${c.bg}`}>
      <div className="flex items-center gap-3 mb-2">
        <Award className={`h-6 w-6 ${c.text}`} />
        <span className={`text-3xl font-black uppercase tracking-widest ${c.text}`}>
          {verdict}
        </span>
      </div>
      <p className="text-muted-foreground text-sm leading-relaxed">{c.description}</p>
    </div>
  );
}

function PriceCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-secondary/40 p-4 text-center">
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
      <p className="text-2xl font-black leading-none mb-1">{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

export default function GPUAnalysis() {
  const { slug } = useParams<{ slug: string }>();
  const { format } = useCurrency();
  const gpu = getGPUBySlug(slug ?? "");

  if (!gpu) {
    return (
      <div className="min-h-screen flex flex-col dark bg-background text-foreground">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <p className="text-5xl font-black text-muted-foreground/30 mb-4">404</p>
            <h1 className="text-2xl font-bold mb-3">GPU Not Found</h1>
            <p className="text-muted-foreground mb-6">We don't have data for that GPU yet.</p>
            <Link href="/gpus" className="inline-flex items-center gap-2 text-primary hover:underline underline-offset-4">
              <ArrowLeft className="h-4 w-4" /> Browse all GPUs
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col dark bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <Link
            href="/gpus"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to GPU Rankings
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${getBrandDot(gpu.brand)}`} />
                  <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                    {gpu.brand}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-mono tracking-tight mb-2 break-words">
                  {gpu.name}
                </h1>
                <p className="text-muted-foreground text-base sm:text-lg">{gpu.shortVerdict}</p>
              </div>

              <div className={`flex flex-row sm:flex-col items-center justify-center rounded-xl border px-5 py-3 sm:px-6 sm:py-4 shrink-0 gap-3 sm:gap-0 ${getScoreColor(gpu.valueScore)}`}>
                <span className="text-xs font-semibold uppercase tracking-widest opacity-70 sm:mb-1">Value Score</span>
                <span className="text-4xl sm:text-5xl font-black leading-none tabular-nums">{gpu.valueScore}</span>
                <span className="text-xs opacity-70 sm:mt-1">/ 100</span>
              </div>
            </div>

            {/* Verdict + Prices */}
            <div className="grid gap-4 md:grid-cols-2 mb-6">
              <VerdictBanner verdict={gpu.verdict} />
              <div className="grid grid-cols-3 gap-3">
                <PriceCard label="MSRP" value={format(gpu.msrp, BASE_MSRP)} sub="launch price" />
                <PriceCard label="Avg Used UK" value={format(gpu.avgUsedUK, BASE_MARKET)} sub="eBay / forums" />
                <PriceCard label="CEX Price" value={format(gpu.cexPrice, BASE_MARKET)} sub="typical CEX" />
              </div>
            </div>

            {/* Specs grid */}
            <div className="grid gap-3 grid-cols-2 md:grid-cols-3 mb-6">
              <StatCard icon={<HardDrive className="h-4 w-4" />} label="VRAM" value={gpu.vram} />
              <StatCard icon={<Calendar className="h-4 w-4" />} label="Release Year" value={String(gpu.releaseYear)} />
              <StatCard icon={<Zap className="h-4 w-4" />} label="Power Draw" value={`${gpu.tdpWatts}W TDP`} />
              <StatCard icon={<Cpu className="h-4 w-4" />} label="Rec. PSU" value={`${gpu.recommendedPSU}W`} />
              <StatCard icon={<Gauge className="h-4 w-4" />} label="Manufacturer" value={gpu.brand} />
              <StatCard icon={<Award className="h-4 w-4" />} label="Our Verdict" value={gpu.verdict} />
            </div>

            {/* Gaming Performance */}
            <div className="rounded-xl border border-white/5 bg-secondary/30 p-5 sm:p-6 mb-6">
              <h2 className="text-base font-bold mb-5">Gaming Performance Scores</h2>
              <div className="flex flex-col gap-5">
                <ScoreBar label="1080p Score" score={gpu.score1080p} />
                <ScoreBar label="1440p Score" score={gpu.score1440p} />
                <ScoreBar label="4K Score" score={gpu.score4K} />
              </div>
            </div>

            {/* Written verdict */}
            <div className="rounded-xl border border-white/5 bg-secondary/30 p-5 sm:p-6 mb-6">
              <h2 className="text-base font-bold mb-4">Analysis</h2>
              <ul className="flex flex-col gap-3">
                {gpu.summaryLines.map((line, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            {/* Deal checker CTA */}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-semibold mb-0.5">Buying a used {gpu.name}?</p>
                <p className="text-sm text-muted-foreground">
                  Check whether the asking price is a good deal before you commit.
                </p>
              </div>
              <Link href="/deal-checker" className="shrink-0">
                <button className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-semibold text-sm text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all whitespace-nowrap w-full sm:w-auto justify-center">
                  <ShoppingCart className="h-4 w-4" />
                  Used Deal Checker
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
