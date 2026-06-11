import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { USED_GPUS, checkDeal, type GPU, type DealResult, type DealVerdict } from "@/data/gpus";
import { getBrandDot } from "@/lib/hardware-utils";
import { useCurrency } from "@/contexts/CurrencyContext";
import { convertCurrency, BASE_MARKET } from "@/lib/currency";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingDown, TrendingUp, Minus, ShoppingBag, AlertTriangle, CheckCircle2, Info } from "lucide-react";

function VerdictIcon({ verdict }: { verdict: DealVerdict }) {
  if (verdict === "Excellent Deal" || verdict === "Good Deal") {
    return <CheckCircle2 className="h-6 w-6 text-green-400 shrink-0" />;
  }
  if (verdict === "Fair Price") {
    return <Minus className="h-6 w-6 text-yellow-400 shrink-0" />;
  }
  return <AlertTriangle className="h-6 w-6 text-red-400 shrink-0" />;
}

function verdictStyle(verdict: DealVerdict): string {
  switch (verdict) {
    case "Excellent Deal":
      return "border-green-500/40 bg-green-500/10 text-green-400";
    case "Good Deal":
      return "border-green-500/30 bg-green-500/10 text-green-400";
    case "Fair Price":
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
    case "Slightly Overpriced":
      return "border-orange-500/30 bg-orange-500/10 text-orange-400";
    case "Avoid":
      return "border-red-500/40 bg-red-500/10 text-red-400";
  }
}

function formatDifference(diff: number, symbol: string): string {
  if (diff === 0) return `${symbol}0`;
  const abs = Math.abs(diff).toLocaleString("en-US");
  return diff > 0 ? `+${symbol}${abs}` : `-${symbol}${abs}`;
}

function DiffIndicator({ diff, pct, symbol }: { diff: number; pct: number; symbol: string }) {
  const absPct = Math.abs(pct);
  const absVal = Math.abs(diff).toLocaleString("en-US");

  if (absPct <= 2) {
    return (
      <span className="inline-flex items-center gap-1.5 text-yellow-400 font-semibold">
        <Minus className="h-4 w-4 shrink-0" />
        At market value ({pct.toFixed(1)}%)
      </span>
    );
  }
  if (diff < 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-green-400 font-semibold">
        <TrendingDown className="h-4 w-4 shrink-0" />
        {symbol}{absVal} below market average ({absPct.toFixed(1)}% under)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-red-400 font-semibold">
      <TrendingUp className="h-4 w-4 shrink-0" />
      {symbol}{absVal} above market average ({absPct.toFixed(1)}% over)
    </span>
  );
}

export default function DealChecker() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const preselectedSlug = params.get("gpu") ?? "";

  const { currency, symbol, format, convert } = useCurrency();

  const [selectedGPU, setSelectedGPU] = useState<GPU | null>(null);
  const [priceInput, setPriceInput] = useState("");
  const [result, setResult] = useState<DealResult | null>(null);
  const [inputError, setInputError] = useState("");

  useEffect(() => {
    if (preselectedSlug) {
      const gpu = USED_GPUS.find((g) => g.slug === preselectedSlug) ?? null;
      setSelectedGPU(gpu);
    }
  }, [preselectedSlug]);

  // Clear a stale verdict when the display currency changes — the entered price
  // is interpreted in the active currency, so a previous result no longer applies.
  useEffect(() => {
    setResult(null);
  }, [currency]);

  const handleGPUChange = (slug: string) => {
    const gpu = USED_GPUS.find((g) => g.slug === slug) ?? null;
    setSelectedGPU(gpu);
    setResult(null);
    setInputError("");
  };

  const handleCheck = () => {
    setInputError("");
    if (!selectedGPU) {
      setInputError("Please select a GPU first.");
      return;
    }
    if (!priceInput.trim()) {
      setInputError("Please enter an asking price.");
      return;
    }
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
      setInputError(`Enter a valid price greater than ${symbol}0.`);
      return;
    }
    // The input is in the active display currency; convert to GBP (the base the
    // deal engine and market data use) for the verdict and the sanity cap.
    const priceGbp = convertCurrency(price, currency, BASE_MARKET);
    if (priceGbp > 5000) {
      setInputError("Price seems unusually high. Please double-check.");
      return;
    }
    setResult(checkDeal(selectedGPU, priceGbp, (n) => format(n, BASE_MARKET)));
  };

  const handleReset = () => {
    setSelectedGPU(null);
    setPriceInput("");
    setResult(null);
    setInputError("");
  };

  // Display values for the price breakdown — computed in the active currency so
  // the three figures (paid / market / difference) stay arithmetically consistent.
  const paidDisplay = priceInput ? Math.round(parseFloat(priceInput)) : 0;
  const marketDisplay = selectedGPU ? convert(selectedGPU.avgUsedUK, BASE_MARKET) : 0;
  const diffDisplay = paidDisplay - marketDisplay;

  return (
    <div className="min-h-screen flex flex-col dark bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <section className="py-12 border-b border-white/5">
          <div className="container mx-auto px-4 max-w-2xl">
            <div className="flex items-start gap-3 mb-3">
              <ShoppingBag className="h-8 w-8 text-primary shrink-0 mt-1" />
              <div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight">Used GPU Deal Checker</h1>
                <p className="text-muted-foreground mt-2">
                  Seen a second-hand GPU listed? Enter the asking price and get an instant verdict based on real UK used market data.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-10">
          <div className="container mx-auto px-4 max-w-2xl">

            <div className="rounded-xl border border-white/10 bg-secondary/20 p-5 md:p-7 mb-6">
              <div className="flex flex-col gap-5">

                <div>
                  <label htmlFor="gpu-select" className="block text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-widest">
                    Step 1 — Select a GPU
                  </label>
                  <select
                    id="gpu-select"
                    value={selectedGPU?.slug ?? ""}
                    onChange={(e) => handleGPUChange(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                  >
                    <option value="" disabled>Choose a GPU...</option>
                    {(["AMD", "Intel", "NVIDIA"] as const).map((brand) => {
                      const gpus = USED_GPUS.filter((g) => g.brand === brand);
                      if (gpus.length === 0) return null;
                      return (
                        <optgroup key={brand} label={brand}>
                          {gpus.map((gpu) => (
                            <option key={gpu.slug} value={gpu.slug}>
                              {gpu.name} — {gpu.vram}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                </div>

                <AnimatePresence>
                  {selectedGPU && (
                    <motion.div
                      key={selectedGPU.slug}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-lg border border-white/8 bg-background/40 px-4 py-3 flex items-center gap-3"
                    >
                      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${getBrandDot(selectedGPU.brand)}`} />
                      <div className="flex-1 min-w-0">
                        <span className="font-bold font-mono text-foreground">{selectedGPU.name}</span>
                        <span className="text-muted-foreground text-sm ml-2">{selectedGPU.vram}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-muted-foreground leading-none mb-0.5">Avg used UK</p>
                        <p className="font-bold text-primary">{format(selectedGPU.avgUsedUK, BASE_MARKET)}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label htmlFor="price-input" className="block text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-widest">
                    Step 2 — Enter asking price ({symbol})
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold select-none">{symbol}</span>
                    <input
                      id="price-input"
                      type="number"
                      value={priceInput}
                      onChange={(e) => {
                        setPriceInput(e.target.value);
                        setResult(null);
                        setInputError("");
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                      placeholder="e.g. 185"
                      min={1}
                      max={8000}
                      step={1}
                      className="w-full rounded-lg border border-white/10 bg-background pl-8 pr-4 py-3.5 text-foreground text-lg font-bold focus:outline-none focus:ring-2 focus:ring-primary transition-colors [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </div>
                  {inputError && (
                    <p className="mt-2 text-sm text-red-400 flex items-center gap-1.5">
                      <Info className="h-3.5 w-3.5 shrink-0" />
                      {inputError}
                    </p>
                  )}
                </div>

                <button
                  onClick={handleCheck}
                  className="w-full rounded-lg bg-primary py-3.5 font-bold text-primary-foreground hover:bg-primary/90 active:scale-[0.99] transition-all"
                >
                  Check This Deal
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {result && selectedGPU && (
                <motion.div
                  key={result.verdict + selectedGPU.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className={`rounded-xl border p-5 mb-5 ${verdictStyle(result.verdict)}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <VerdictIcon verdict={result.verdict} />
                      <span className="text-2xl font-black tracking-tight">{result.verdict}</span>
                    </div>
                    <p className="text-sm leading-relaxed opacity-80">{result.recommendation}</p>
                  </div>

                  <div className="rounded-xl border border-white/8 bg-secondary/20 p-5">
                    <h3 className="font-bold text-base mb-4">Price Breakdown</h3>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="rounded-lg bg-background/50 border border-white/5 p-4">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">You're Paying</p>
                        <p className="text-2xl font-black">{format(parseFloat(priceInput), currency)}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">asking price</p>
                      </div>
                      <div className="rounded-lg bg-background/50 border border-white/5 p-4">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Market Average</p>
                        <p className="text-2xl font-black">{format(result.avgMarketValue, BASE_MARKET)}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">UK used market</p>
                      </div>
                      <div className="rounded-lg bg-background/50 border border-white/5 p-4">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">CEX Trade-In</p>
                        <p className="text-2xl font-black">{format(selectedGPU.cexPrice, BASE_MARKET)}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">typical CEX price</p>
                      </div>
                      <div className="rounded-lg bg-background/50 border border-white/5 p-4">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Value Score</p>
                        <p className="text-2xl font-black">{result.valueScore}<span className="text-sm font-normal text-muted-foreground">/100</span></p>
                        <p className="text-xs text-muted-foreground mt-0.5">for {selectedGPU.name}</p>
                      </div>
                    </div>

                    <div className="rounded-lg bg-background/40 border border-white/5 p-3.5 mb-4">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5">vs Market Average</p>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <DiffIndicator diff={diffDisplay} pct={result.percentageDiff} symbol={symbol} />
                        <span className="text-sm font-bold tabular-nums text-muted-foreground">
                          {formatDifference(diffDisplay, symbol)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleReset}
                      className="w-full rounded-lg border border-white/10 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:border-white/20 transition-colors"
                    >
                      Check another GPU
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!result && (
              <div className="rounded-xl border border-white/5 bg-secondary/10 p-5">
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">Supported GPUs</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {USED_GPUS.map((gpu) => (
                    <button
                      key={gpu.slug}
                      onClick={() => {
                        setSelectedGPU(gpu);
                        setResult(null);
                        setInputError("");
                      }}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors text-left ${
                        selectedGPU?.slug === gpu.slug
                          ? "bg-primary/20 text-primary border border-primary/30"
                          : "bg-background/30 text-muted-foreground hover:text-foreground hover:bg-background/60 border border-white/5"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${getBrandDot(gpu.brand)}`} />
                      <span className="font-mono font-medium truncate">{gpu.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
