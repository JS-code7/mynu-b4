import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(minor: number, currency = "INR", locale = "en-IN") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

export function formatTime(iso: string, locale = "en-IN") {
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export const PAYMENT_LABELS = {
  "pay-at-counter": "Pay at counter",
  cash: "Cash",
  upi: "UPI",
} as const;

export const PAYMENT_STATUS_LABELS = {
  unpaid: "Not paid yet",
  "pending-verification": "Awaiting staff confirmation",
  paid: "Paid",
} as const;
