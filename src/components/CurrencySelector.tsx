import { useCurrency } from "@/contexts/CurrencyContext";
import { CURRENCIES, CURRENCY_ORDER } from "@/lib/currency";

/**
 * Segmented control for picking the display currency. Switching is instant —
 * it updates the shared CurrencyContext, which re-renders every price on screen.
 *
 * @param showLabels - show the currency code beside each symbol (used in the
 *                     mobile menu where there is room). Defaults to symbol-only.
 */
export function CurrencySelector({
  showLabels = false,
  className = "",
}: {
  showLabels?: boolean;
  className?: string;
}) {
  const { currency, setCurrency } = useCurrency();

  return (
    <div
      role="group"
      aria-label="Display currency"
      className={`inline-flex items-center rounded-lg border border-white/10 bg-secondary/40 p-0.5 ${className}`}
    >
      {CURRENCY_ORDER.map((code) => {
        const meta = CURRENCIES[code];
        const active = code === currency;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setCurrency(code)}
            aria-pressed={active}
            aria-label={`Show prices in ${meta.label}`}
            className={`flex items-center justify-center gap-1 rounded-md px-2.5 py-1 text-sm font-semibold transition-colors ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>{meta.symbol}</span>
            {showLabels && <span className="text-xs">{meta.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
