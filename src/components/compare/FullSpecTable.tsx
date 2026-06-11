import { useState } from "react";
import { Trophy, ChevronDown } from "lucide-react";
import type { GPU } from "@/data/gpus";
import { useCurrency } from "@/contexts/CurrencyContext";
import { BASE_MSRP, BASE_MARKET, type CurrencyCode } from "@/lib/currency";
import { parseVramGB } from "@/lib/compare-engine";

/** Converts an amount from its base currency into the active display currency. */
type PriceFormatter = (amount: number, base: CurrencyCode) => string;

interface RowDef {
  label: string;
  format: (g: GPU, fmt: PriceFormatter) => string;
  numeric: (g: GPU) => number;
  higherIsBetter: boolean;
  section: "price" | "specs" | "performance";
}

const ROW_DEFS: RowDef[] = [
  { label: "Avg Used UK",    format: (g, f) => f(g.avgUsedUK, BASE_MARKET), numeric: (g) => g.avgUsedUK,        higherIsBetter: false, section: "price" },
  { label: "CEX Price",      format: (g, f) => f(g.cexPrice, BASE_MARKET),  numeric: (g) => g.cexPrice,         higherIsBetter: false, section: "price" },
  { label: "MSRP at Launch", format: (g, f) => f(g.msrp, BASE_MSRP),        numeric: (g) => g.msrp,             higherIsBetter: false, section: "price" },
  { label: "VRAM",           format: (g) => g.vram,                          numeric: (g) => parseVramGB(g.vram), higherIsBetter: true,  section: "specs" },
  { label: "Release Year",   format: (g) => String(g.releaseYear),           numeric: (g) => g.releaseYear,      higherIsBetter: true,  section: "specs" },
  { label: "Power Draw",     format: (g) => `${g.tdpWatts}W`,                 numeric: (g) => g.tdpWatts,         higherIsBetter: false, section: "specs" },
  { label: "Rec. PSU",       format: (g) => `${g.recommendedPSU}W`,           numeric: (g) => g.recommendedPSU,   higherIsBetter: false, section: "specs" },
  { label: "1080p Score",    format: (g) => `${g.score1080p}/100`,            numeric: (g) => g.score1080p,       higherIsBetter: true,  section: "performance" },
  { label: "1440p Score",    format: (g) => `${g.score1440p}/100`,            numeric: (g) => g.score1440p,       higherIsBetter: true,  section: "performance" },
  { label: "4K Score",       format: (g) => `${g.score4K}/100`,               numeric: (g) => g.score4K,          higherIsBetter: true,  section: "performance" },
  { label: "Value Score",    format: (g) => `${g.valueScore}/100`,            numeric: (g) => g.valueScore,       higherIsBetter: true,  section: "performance" },
];

type Side = "a" | "b" | "tie";

function rowWinner(row: RowDef, a: GPU, b: GPU): Side {
  const va = row.numeric(a);
  const vb = row.numeric(b);
  if (va === vb) return "tie";
  return (row.higherIsBetter ? va > vb : va < vb) ? "a" : "b";
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 pt-4 pb-1 first:pt-0">
      {children}
    </p>
  );
}

function CompareRow({
  row,
  gpuA,
  gpuB,
  fmt,
}: {
  row: RowDef;
  gpuA: GPU;
  gpuB: GPU;
  fmt: PriceFormatter;
}) {
  const winner = rowWinner(row, gpuA, gpuB);
  const cellClass = (side: "a" | "b") => {
    if (winner === "tie") return "text-foreground font-semibold tabular-nums";
    if (winner === side) return "text-primary font-bold tabular-nums";
    return "text-muted-foreground font-medium tabular-nums";
  };

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 sm:gap-x-4 py-3 border-b border-white/5 last:border-0">
      <div className="flex items-center justify-end gap-1.5">
        <Trophy
          className={`h-3 w-3 shrink-0 transition-colors ${
            winner === "a" ? "text-primary" : "text-transparent"
          }`}
        />
        <span className={`text-sm ${cellClass("a")}`}>{row.format(gpuA, fmt)}</span>
      </div>

      <div className="flex flex-col items-center px-1 sm:px-3 min-w-[80px] sm:min-w-[120px]">
        <span className="text-[10px] sm:text-xs text-muted-foreground/60 font-medium text-center leading-tight whitespace-nowrap">
          {row.label}
        </span>
        {winner === "tie" && (
          <span className="text-[9px] text-muted-foreground/30 mt-0.5">TIE</span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <span className={`text-sm ${cellClass("b")}`}>{row.format(gpuB, fmt)}</span>
        <Trophy
          className={`h-3 w-3 shrink-0 transition-colors ${
            winner === "b" ? "text-primary" : "text-transparent"
          }`}
        />
      </div>
    </div>
  );
}

const SECTIONS: { title: string; key: RowDef["section"] }[] = [
  { title: "Pricing", key: "price" },
  { title: "Specifications", key: "specs" },
  { title: "Performance", key: "performance" },
];

export function FullSpecTable({ gpuA, gpuB }: { gpuA: GPU; gpuB: GPU }) {
  const { format } = useCurrency();
  const [open, setOpen] = useState(false);

  return (
    <section className="mb-8">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-secondary/30 px-5 py-4 hover:bg-secondary/50 transition-colors"
      >
        <span className="font-bold text-sm">Full technical spec sheet</span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {open ? "Hide" : "Show all specs"}
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {open && (
        <div className="mt-3 rounded-xl border border-white/5 bg-secondary/30 px-4 sm:px-6 py-2">
          {SECTIONS.map((section) => (
            <div key={section.key}>
              <SectionHeader>{section.title}</SectionHeader>
              {ROW_DEFS.filter((r) => r.section === section.key).map((row) => (
                <CompareRow
                  key={row.label}
                  row={row}
                  gpuA={gpuA}
                  gpuB={gpuB}
                  fmt={format}
                />
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
