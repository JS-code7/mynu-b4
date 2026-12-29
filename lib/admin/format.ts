import type {
  AdminOrderStatus,
  AdminPaymentMethod,
  AdminPaymentStatus,
  KotStatus,
  StatusTone,
  StockStatus,
  TableStatus,
} from "./types";

export const ADMIN_LOCALE = "en-IN";
export const ADMIN_TIMEZONE = "Asia/Kolkata";

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat(ADMIN_LOCALE, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: ADMIN_TIMEZONE,
  }).format(new Date(iso));
}

export function formatDate(isoOrDate: string) {
  const value = /^\d{4}-\d{2}-\d{2}$/.test(isoOrDate) ? `${isoOrDate}T00:00:00+05:30` : isoOrDate;
  return new Intl.DateTimeFormat(ADMIN_LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: ADMIN_TIMEZONE,
  }).format(new Date(value));
}

export function minutesBetween(fromIso: string, toIso: string) {
  return Math.max(0, Math.floor((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 60000));
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function formatCompactMoney(minor: number) {
  return new Intl.NumberFormat(ADMIN_LOCALE, {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(minor / 100);
}

export const TABLE_STATUS: Record<TableStatus, { label: string; tone: StatusTone }> = {
  available: { label: "Available", tone: "success" },
  occupied: { label: "Occupied", tone: "warning" },
  reserved: { label: "Reserved", tone: "info" },
  "needs-cleaning": { label: "Needs cleaning", tone: "danger" },
};

export const ORDER_STATUS: Record<AdminOrderStatus, { label: string; tone: StatusTone }> = {
  new: { label: "New", tone: "info" },
  accepted: { label: "Accepted", tone: "info" },
  preparing: { label: "Preparing", tone: "warning" },
  ready: { label: "Ready", tone: "success" },
  served: { label: "Served", tone: "neutral" },
  completed: { label: "Completed", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export const ORDER_STATUS_FLOW: AdminOrderStatus[] = ["new", "accepted", "preparing", "ready", "served", "completed"];

export const KOT_STATUS: Record<KotStatus, { label: string; tone: StatusTone }> = {
  new: { label: "New", tone: "info" },
  accepted: { label: "Accepted", tone: "info" },
  preparing: { label: "Preparing", tone: "warning" },
  ready: { label: "Ready", tone: "success" },
  served: { label: "Served", tone: "neutral" },
};

export const PAYMENT_STATUS: Record<AdminPaymentStatus, { label: string; tone: StatusTone }> = {
  unpaid: { label: "Unpaid", tone: "danger" },
  "pending-verification": { label: "Verify payment", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  refunded: { label: "Refunded", tone: "neutral" },
};

export const PAYMENT_METHOD_LABEL: Record<AdminPaymentMethod, string> = {
  cash: "Cash",
  upi: "UPI",
  card: "Card",
  "pay-at-counter": "Pay at counter",
  other: "Other",
};

export const STOCK_STATUS: Record<StockStatus, { label: string; tone: StatusTone }> = {
  "in-stock": { label: "In stock", tone: "success" },
  low: { label: "Low", tone: "warning" },
  critical: { label: "Critical", tone: "danger" },
  out: { label: "Out of stock", tone: "danger" },
  expiring: { label: "Expiring", tone: "warning" },
};
