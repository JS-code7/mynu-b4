/** UI FIXTURES ONLY — every number here is hand-written sample data, not restaurant analytics. */
import { demoMenu } from "@/lib/data/demo-data";
import { isLowStock, recommendedReplenishment } from "../stock";
import type {
  AdminNotification,
  AiRecommendation,
  CustomerRecord,
  DateRangeKey,
  DishTrend,
  ForecastPoint,
  InvoiceRecord,
  OverviewMetrics,
  PopularDish,
  SeriesPoint,
  StaffMember,
  WasteRecord,
} from "../types";
import { sampleIngredients } from "./ingredients";
import { SAMPLE_NOW, sampleOrders, sampleTables } from "./operations";

/* --------------------------------- Overview -------------------------------- */

export const DATE_RANGES: { key: DateRangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
];

const istHour = (iso: string) =>
  Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date(iso)));

function todaySeries() {
  const live = sampleOrders.filter((o) => o.status !== "cancelled");
  const hours = [10, 11, 12, 13];
  const revenue: SeriesPoint[] = hours.map((h) => ({
    label: `${h}:00`,
    value: live.filter((o) => istHour(o.createdAt) === h).reduce((s, o) => s + o.total, 0),
  }));
  const orders: SeriesPoint[] = hours.map((h) => ({
    label: `${h}:00`,
    value: live.filter((o) => istHour(o.createdAt) === h).length,
  }));
  return { revenue, orders };
}

const rupees = (n: number) => n * 100;
const series = (labels: string[], values: number[]): SeriesPoint[] => labels.map((label, i) => ({ label, value: values[i] }));

const dayLabels = ["23 Dec", "24 Dec", "25 Dec", "26 Dec", "27 Dec", "28 Dec", "29 Dec"];
const hourLabels = ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
const binLabels = ["1 Dec", "4 Dec", "7 Dec", "10 Dec", "13 Dec", "16 Dec", "19 Dec", "22 Dec", "25 Dec", "28 Dec"];

export interface OverviewData {
  metrics: OverviewMetrics;
  revenue: SeriesPoint[];
  orders: SeriesPoint[];
  popularDishes: PopularDish[];
  /** Whether the pending/table/stock cards reflect “right now” rather than the selected range. */
  rangeLabel: string;
}

function popular(list: [string, number][]): PopularDish[] {
  return list.map(([dishId, orders]) => {
    const dish = demoMenu.dishes.find((d) => d.id === dishId)!;
    return { dishId, name: dish.name, orders, revenue: orders * dish.price, imageUrl: dish.imageUrl };
  });
}

function todayPopular(): PopularDish[] {
  const counts = new Map<string, number>();
  for (const o of sampleOrders.filter((x) => x.status !== "cancelled")) {
    for (const l of o.lines) counts.set(l.dishId, (counts.get(l.dishId) ?? 0) + l.quantity);
  }
  return popular([...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5));
}

export function getOverview(range: DateRangeKey): OverviewData {
  const live = sampleOrders.filter((o) => o.status !== "cancelled");
  const pending = sampleOrders.filter((o) => ["new", "accepted", "preparing", "ready"].includes(o.status)).length;
  const base = {
    pendingOrders: pending,
    availableTables: sampleTables.filter((t) => t.status === "available").length,
    occupiedTables: sampleTables.filter((t) => t.status === "occupied").length,
    lowStockItems: sampleIngredients.filter(isLowStock).length,
  };

  switch (range) {
    case "today": {
      const s = todaySeries();
      return {
        rangeLabel: "Today so far",
        metrics: {
          ...base,
          revenue: live.reduce((sum, o) => sum + o.total, 0),
          revenueChangePercent: 0,
          totalOrders: live.length,
          completedOrders: sampleOrders.filter((o) => o.status === "completed").length,
        },
        ...s,
        popularDishes: todayPopular(),
      };
    }
    case "yesterday":
      return {
        rangeLabel: "Yesterday",
        metrics: { ...base, revenue: rupees(62480), revenueChangePercent: 4.2, totalOrders: 74, completedOrders: 72 },
        revenue: series(hourLabels, [1200, 3800, 6900, 4200, 2100, 2600, 4800, 7400, 9600, 10200, 7100, 2580].map(rupees)),
        orders: series(hourLabels, [2, 6, 11, 7, 3, 4, 7, 10, 12, 8, 3, 1]),
        popularDishes: popular([["butter-chicken", 18], ["lamb-biryani", 14], ["paneer-tikka", 12], ["masala-chai", 22], ["tiramisu", 9]]),
      };
    case "7d":
      return {
        rangeLabel: "Last 7 days",
        metrics: { ...base, revenue: rupees(418300), revenueChangePercent: 6.8, totalOrders: 512, completedOrders: 503 },
        revenue: series(dayLabels, [51200, 47600, 38900, 55400, 68200, 62480, 14000].map(rupees)),
        orders: series(dayLabels, [63, 58, 49, 66, 83, 74, 19]),
        popularDishes: popular([["masala-chai", 148], ["butter-chicken", 121], ["lamb-biryani", 96], ["paneer-tikka", 88], ["dal-makhani", 71]]),
      };
    case "30d":
      return {
        rangeLabel: "Last 30 days",
        metrics: { ...base, revenue: rupees(1684200), revenueChangePercent: -1.9, totalOrders: 2086, completedOrders: 2041 },
        revenue: series(binLabels, [152000, 161000, 148000, 170000, 183000, 166000, 172000, 189000, 175000, 168200].map(rupees)),
        orders: series(binLabels, [188, 199, 181, 207, 226, 204, 213, 232, 214, 222]),
        popularDishes: popular([["masala-chai", 612], ["butter-chicken", 488], ["lamb-biryani", 401], ["paneer-tikka", 366], ["tiramisu", 244]]),
      };
  }
}

/* ----------------------------------- AI ------------------------------------ */

export const AI_HORIZON_LABEL = "Next 7 days";

/** Forecast ingredient demand (in the ingredient's unit) over the horizon. Estimates only. */
const forecastRequirement: Record<string, { value: number; confidence: AiRecommendation["confidence"]; reason: string; drivers: [string, number][] }> = {
  paneer: {
    value: 4.5, confidence: "high",
    reason: "Based on recent Paneer Tikka demand and historical ingredient consumption.",
    drivers: [["Paneer Tikka", 0.78], ["Dal Makhani garnish", 0.12], ["Staff meals", 0.1]],
  },
  lamb: {
    value: 7.0, confidence: "medium",
    reason: "Weekend biryani demand has run above the weekday baseline for the last three weeks.",
    drivers: [["Saffron Lamb Biryani", 1]],
  },
  prawns: {
    value: 4.2, confidence: "medium",
    reason: "Chilli Prawns orders rise on terrace tables; a 0.3 kg waste event last week is included.",
    drivers: [["Chilli Prawns", 1]],
  },
  cashew: {
    value: 1.4, confidence: "high",
    reason: "Butter Chicken gravy uses cashew paste in every batch; stock is already below the minimum.",
    drivers: [["Butter Chicken", 0.9], ["Kulfi toppings", 0.1]],
  },
  "mango-pulp": {
    value: 6.0, confidence: "low",
    reason: "Mango Lassi is paused. This assumes it returns to the menu — confirm before ordering.",
    drivers: [["Mango Lassi", 1]],
  },
  burrata: {
    value: 10, confidence: "medium",
    reason: "Burrata is perishable; the quantity covers expected demand only, not a safety buffer.",
    drivers: [["Burrata & Heirloom Tomato", 1]],
  },
};

export const sampleRecommendations: AiRecommendation[] = Object.entries(forecastRequirement).flatMap(([id, f]) => {
  const ing = sampleIngredients.find((i) => i.id === id);
  if (!ing) return [];
  return [
    {
      ingredientId: id,
      ingredientName: ing.name.toUpperCase(),
      unit: ing.unit,
      currentStock: ing.currentStock,
      reservedStock: ing.reservedStock,
      forecastRequirement: f.value,
      recommendedReplenishment: recommendedReplenishment(ing, f.value),
      horizonLabel: AI_HORIZON_LABEL,
      confidence: f.confidence,
      reason: f.reason,
      drivers: f.drivers.map(([label, share]) => ({ label, share })),
    },
  ];
});

const fcDays = ["23 Dec", "24 Dec", "25 Dec", "26 Dec", "27 Dec", "28 Dec", "29 Dec", "30 Dec", "31 Dec", "1 Jan", "2 Jan", "3 Jan", "4 Jan", "5 Jan"];
const fcActual = [63, 58, 49, 66, 83, 74, 62];
const fcForecast = [null, null, null, null, null, 71, 66, 61, 94, 58, 64, 79, 86, 72];

export const sampleDemandForecast: ForecastPoint[] = fcDays.map((label, i) => {
  const forecast = fcForecast[i];
  return {
    label,
    actual: i < 7 ? fcActual[i] : undefined,
    forecast: forecast ?? undefined,
    low: forecast ? Math.round(forecast * 0.88) : undefined,
    high: forecast ? Math.round(forecast * 1.12) : undefined,
  };
});

export const sampleConsumption = [
  { ingredientId: "chicken-thigh", last7: 21.4, next7: 23.0 },
  { ingredientId: "basmati", last7: 18.2, next7: 19.5 },
  { ingredientId: "lamb", last7: 6.4, next7: 7.0 },
  { ingredientId: "paneer", last7: 4.1, next7: 4.5 },
  { ingredientId: "prawns", last7: 3.6, next7: 4.2 },
  { ingredientId: "milk", last7: 52, next7: 55 },
].map((r) => {
  const ing = sampleIngredients.find((i) => i.id === r.ingredientId)!;
  return { ...r, name: ing.name, unit: ing.unit };
});

export const sampleWaste: WasteRecord[] = [
  { ingredientId: "paneer", name: "Paneer", unit: "kg", quantity: 0.4, cost: 15200, reason: "Expired batch" },
  { ingredientId: "prawns", name: "Tiger prawns", unit: "kg", quantity: 0.3, cost: 36000, reason: "Quality check failed" },
  { ingredientId: "avocado", name: "Avocado", unit: "pcs", quantity: 3, cost: 33000, reason: "Over-ripe" },
  { ingredientId: "tomato", name: "Tomato", unit: "kg", quantity: 0.8, cost: 4000, reason: "Spoilage" },
];

export const sampleDishTrends: DishTrend[] = [
  { dishId: "paneer-tikka", name: "Paneer Tikka", orders: 88, changePercent: 14 },
  { dishId: "lamb-biryani", name: "Saffron Lamb Biryani", orders: 96, changePercent: 9 },
  { dishId: "tiramisu", name: "Tiramisu", orders: 52, changePercent: 6 },
  { dishId: "butter-chicken", name: "Butter Chicken", orders: 121, changePercent: -3 },
  { dishId: "hakka-noodles", name: "Hakka Noodles", orders: 34, changePercent: -12 },
];

/* ------------------------------ Support records ----------------------------- */

export const sampleNotifications: AdminNotification[] = [
  { id: "n1", kind: "order", title: "New order ORD-1048", body: "Table T-02 · 2 items", at: "2026-12-29T07:38:00.000Z", read: false, href: "/admin/orders" },
  { id: "n2", kind: "kitchen", title: "KOT-0229 is running late", body: "T-07 has waited 26 min against a 20 min target", at: "2026-12-29T07:36:00.000Z", read: false, href: "/admin/kitchen" },
  { id: "n3", kind: "stock", title: "Cashew is critically low", body: "0.5 kg available, minimum is 1 kg", at: "2026-12-29T07:10:00.000Z", read: false, href: "/admin/inventory" },
  { id: "n4", kind: "table", title: "T-05 needs cleaning", body: "Guests left 12 minutes ago", at: "2026-12-29T07:28:00.000Z", read: true, href: "/admin/tables" },
  { id: "n5", kind: "payment", title: "UPI payment awaiting confirmation", body: "ORD-1041 · confirm against your bank statement", at: "2026-12-29T06:40:00.000Z", read: true, href: "/admin/billing" },
];

export const sampleCustomers: CustomerRecord[] = [
  { id: "c1", name: "Aanya Rao", phone: "+91 99•••• 8841", visits: 14, totalSpend: 1842000, lastVisit: "2026-12-29", favouriteDish: "Butter Chicken", tag: "vip" },
  { id: "c2", name: "Rohan Shah", phone: "+91 98•••• 1204", visits: 6, totalSpend: 612000, lastVisit: "2026-12-29", favouriteDish: "Paneer Tikka", tag: "regular" },
  { id: "c3", name: "Imran Qureshi", phone: "+91 97•••• 5530", visits: 1, totalSpend: 96000, lastVisit: "2026-12-29", favouriteDish: "Chilli Prawns", tag: "new" },
  { id: "c4", name: "Leela Menon", phone: "+91 96•••• 7712", visits: 9, totalSpend: 1104000, lastVisit: "2026-12-22", favouriteDish: "Dal Makhani", tag: "regular" },
  { id: "c5", name: "Vikram Bedi", phone: "+91 95•••• 3098", visits: 3, totalSpend: 288000, lastVisit: "2026-12-18", favouriteDish: "Saffron Lamb Biryani" },
];

export const sampleStaff: StaffMember[] = [
  { id: "s1", name: "Meera Kapoor", email: "meera@example.com", role: "owner", status: "active" },
  { id: "s2", name: "Dev Malhotra", email: "dev@example.com", role: "manager", status: "active" },
  { id: "s3", name: "Asha Iyer", email: "asha@example.com", role: "cashier", status: "active" },
  { id: "s4", name: "Tomas D'Souza", email: "tomas@example.com", role: "kitchen", status: "active" },
  { id: "s5", name: "Nikhil Verma", email: "nikhil@example.com", role: "waiter", status: "invited" },
];

export const sampleInvoices: InvoiceRecord[] = [
  { id: "inv1", invoiceNumber: "INV-2026-0412", tableLabel: "T-01", issuedAt: "2026-12-29T06:05:00.000Z", total: 0, paymentMethod: "cash", status: "paid" },
  { id: "inv2", invoiceNumber: "INV-2026-0413", tableLabel: "T-06", issuedAt: "2026-12-29T06:20:00.000Z", total: 0, paymentMethod: "upi", status: "paid" },
  { id: "inv3", invoiceNumber: "INV-2026-0414", tableLabel: "T-05", issuedAt: "2026-12-29T06:40:00.000Z", total: 0, paymentMethod: "card", status: "paid" },
  { id: "inv4", invoiceNumber: "INV-2026-0411", tableLabel: "T-03", issuedAt: "2026-12-29T05:30:00.000Z", total: 0, paymentMethod: "upi", status: "paid" },
].map((inv) => {
  const order = sampleOrders.find((o) => o.tableLabel === inv.tableLabel && o.paymentStatus === "paid");
  return { ...inv, total: order?.total ?? 0 } as InvoiceRecord;
});

export { SAMPLE_NOW };
