import type { TaxRule } from "../types";
import type { AdminOrder, BillAdjustment } from "./types";

export interface BillLine {
  key: string;
  name: string;
  modifiers: string[];
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface BillTotals {
  subtotal: number;
  discount: number;
  charges: number;
  taxableAmount: number;
  taxes: { id: string; label: string; amount: number }[];
  total: number;
}

export function billLines(orders: AdminOrder[]): BillLine[] {
  return orders.flatMap((o) =>
    o.lines.map((l) => ({
      key: `${o.id}-${l.id}`,
      name: l.name,
      modifiers: l.modifiers,
      quantity: l.quantity,
      unitPrice: l.unitPrice,
      amount: l.unitPrice * l.quantity,
    })),
  );
}

/**
 * Totals shown in the UI. The authoritative bill must be recalculated on the server.
 * Discount and additional charges are applied before tax; tax is rounded per rule.
 */
export function computeBill(lines: BillLine[], taxRules: TaxRule[], discount: number, charges: BillAdjustment[]): BillTotals {
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const safeDiscount = Math.min(Math.max(0, discount), subtotal);
  const chargeTotal = charges.reduce((s, c) => s + Math.max(0, c.amount), 0);
  const taxableAmount = subtotal - safeDiscount + chargeTotal;
  const taxes = taxRules.map((t) => ({
    id: t.id,
    label: `${t.label} (${t.ratePercent}%)`,
    amount: Math.round((taxableAmount * t.ratePercent) / 100),
  }));
  const total = taxableAmount + taxes.reduce((s, t) => s + t.amount, 0);
  return { subtotal, discount: safeDiscount, charges: chargeTotal, taxableAmount, taxes, total };
}
