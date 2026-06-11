/**
 * Generic pricing / deal-check system.
 * Reusable for any hardware category — GPU today, CPU/RAM/MB in future.
 */

import type { DealVerdict, DealResult } from "@/types/hardware";

export type { DealVerdict, DealResult };

/**
 * Checks whether an asking price is a good deal against a hardware item's
 * average UK used market price.
 *
 * @param item        - Any object with { name, avgUsedUK, valueScore }
 * @param askingPrice - The price being evaluated (GBP)
 */
export function checkDeal(
  item: { name: string; avgUsedUK: number; valueScore: number },
  askingPrice: number,
  noun: string = "item",
  formatPrice: (gbpAmount: number) => string = (n) => `£${n}`,
): DealResult {
  const avg = item.avgUsedUK;
  const difference = askingPrice - avg;
  const percentageDiff = ((askingPrice - avg) / avg) * 100;

  let verdict: DealVerdict;
  let recommendation: string;

  if (percentageDiff <= -15) {
    verdict = "Excellent Deal";
    recommendation = `This is well below the average UK used price of ${formatPrice(avg)}. Snap it up — just make sure to test it thoroughly before completing the sale.`;
  } else if (percentageDiff <= -5) {
    verdict = "Good Deal";
    recommendation = `Priced below market average. A solid buy if the ${noun} is in good condition. Check for any warranty remaining or original packaging.`;
  } else if (percentageDiff <= 5) {
    verdict = "Fair Price";
    recommendation = `This is in line with what the ${item.name} typically sells for on the UK used market. Negotiate if you can, but it's not unreasonable.`;
  } else if (percentageDiff <= 20) {
    verdict = "Slightly Overpriced";
    recommendation = `The seller is asking more than the going rate. Try negotiating to around ${formatPrice(avg)} or look for better-priced listings on eBay UK and Facebook Marketplace.`;
  } else {
    verdict = "Avoid";
    recommendation = `Significantly overpriced. The average UK used price is ${formatPrice(avg)}. Walk away and wait for a better deal — they come up regularly on Gumtree, eBay UK, and Facebook Marketplace.`;
  }

  return {
    verdict,
    avgMarketValue: avg,
    difference,
    percentageDiff,
    valueScore: item.valueScore,
    recommendation,
  };
}
