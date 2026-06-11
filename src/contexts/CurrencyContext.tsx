import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type CurrencyCode,
  CURRENCIES,
  convertCurrency,
  formatCurrency,
  isCurrencyCode,
} from "@/lib/currency";

const STORAGE_KEY = "gpuvalue:currency";
const DEFAULT_CURRENCY: CurrencyCode = "GBP";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  /** Symbol of the active display currency. */
  symbol: string;
  /** Convert `amount` from its `base` currency into the active currency and format it. */
  format: (amount: number, base: CurrencyCode) => string;
  /** Convert `amount` from its `base` currency into the active currency (rounded number). */
  convert: (amount: number, base: CurrencyCode) => number;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function readStoredCurrency(): CurrencyCode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isCurrencyCode(stored)) return stored;
  } catch {
    // localStorage may be unavailable (e.g. private mode) — fall back to default.
  }
  return DEFAULT_CURRENCY;
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(readStoredCurrency);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {
      // Ignore write failures (private mode / quota exceeded).
    }
  }, []);

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      symbol: CURRENCIES[currency].symbol,
      format: (amount, base) =>
        formatCurrency(convertCurrency(amount, base, currency), currency),
      convert: (amount, base) =>
        Math.round(convertCurrency(amount, base, currency)),
    }),
    [currency, setCurrency],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}
