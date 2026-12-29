import type { Ingredient, StockStatus } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

export function availableStock(ingredient: Pick<Ingredient, "currentStock" | "reservedStock">) {
  return Math.max(0, round(ingredient.currentStock - ingredient.reservedStock));
}

export function daysUntilExpiry(expiresOn: string | undefined, referenceNow: string) {
  if (!expiresOn) return null;
  const end = new Date(`${expiresOn}T23:59:59+05:30`).getTime();
  return Math.ceil((end - new Date(referenceNow).getTime()) / DAY_MS) - 1;
}

export function isExpiringSoon(ingredient: Ingredient, referenceNow: string, windowDays = 3) {
  const days = daysUntilExpiry(ingredient.expiresOn, referenceNow);
  return days !== null && days <= windowDays;
}

/** Stock level only. Expiry is reported separately so both signals stay visible. */
export function stockLevel(ingredient: Ingredient): Exclude<StockStatus, "expiring"> {
  if (ingredient.currentStock <= 0) return "out";
  const available = availableStock(ingredient);
  if (available <= ingredient.minThreshold * 0.5) return "critical";
  if (available <= ingredient.minThreshold) return "low";
  return "in-stock";
}

export function isLowStock(ingredient: Ingredient) {
  return stockLevel(ingredient) !== "in-stock";
}

/**
 * Replenishment needed to cover forecast demand and already-reserved stock.
 * This is an estimate; it does not account for supplier lead time or pack sizes.
 */
export function recommendedReplenishment(
  ingredient: Pick<Ingredient, "currentStock" | "reservedStock">,
  forecastRequirement: number,
) {
  return Math.max(0, round(forecastRequirement + ingredient.reservedStock - ingredient.currentStock));
}

export function round(value: number, digits = 2) {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

export function formatQty(value: number, unit: string) {
  const text = Number.isInteger(value) ? String(value) : value.toFixed(value < 10 ? 1 : 0);
  return `${text} ${unit}`;
}
