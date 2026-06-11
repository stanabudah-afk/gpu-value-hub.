/**
 * Generic, category-agnostic currency conversion + formatting utility.
 *
 * Conversion happens at DISPLAY time only — stored prices keep their native base
 * currency (see BASE_MSRP / BASE_MARKET). Adding a new currency requires just one
 * entry in CURRENCIES, one entry in USD_RATES, and one entry in CURRENCY_ORDER.
 */

export type CurrencyCode = "GBP" | "USD" | "EUR";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

/** Metadata for each supported currency. */
export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  GBP: { code: "GBP", symbol: "£", label: "GBP" },
  USD: { code: "USD", symbol: "$", label: "USD" },
  EUR: { code: "EUR", symbol: "€", label: "EUR" },
};

/** Display order for the selector. GBP first — the site is UK-focused and GBP is the default. */
export const CURRENCY_ORDER: CurrencyCode[] = ["GBP", "USD", "EUR"];

/**
 * Static exchange rates expressed as: 1 USD = N <currency>.
 * Approximate — the app already states prices are indicative. To refresh rates,
 * edit this table; no other code changes are needed.
 */
export const USD_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
};

/** Base currency each stored price field is denominated in. */
export const BASE_MSRP: CurrencyCode = "USD"; // gpu.msrp
export const BASE_MARKET: CurrencyCode = "GBP"; // gpu.avgUsedUK, gpu.cexPrice

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return value === "GBP" || value === "USD" || value === "EUR";
}

/** Convert an amount from one currency to another. Returns a raw (unrounded) number. */
export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
): number {
  if (from === to) return amount;
  const inUsd = amount / USD_RATES[from];
  return inUsd * USD_RATES[to];
}

/**
 * Format an amount that is already in `currency` as a rounded, symbol-prefixed
 * string with thousands separators (no decimals).
 */
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const rounded = Math.round(amount);
  return `${CURRENCIES[currency].symbol}${rounded.toLocaleString("en-US")}`;
}

/** Convert an amount from a source currency to a target currency, then format it. */
export function convertAndFormat(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
): string {
  return formatCurrency(convertCurrency(amount, from, to), to);
}
