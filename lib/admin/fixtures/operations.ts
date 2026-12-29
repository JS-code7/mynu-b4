/**
 * UI FIXTURES ONLY — orders, tables and kitchen tickets.
 * Times are fixed relative to SAMPLE_NOW so the screens never change between renders.
 */
import { demoMenu, demoRestaurant } from "@/lib/data/demo-data";
import { computeTotals } from "@/lib/pricing";
import type {
  AdminOrder,
  AdminOrderLine,
  AdminOrderStatus,
  AdminPaymentMethod,
  AdminPaymentStatus,
  AdminTable,
  KotPriority,
  KotStatus,
  KotTicket,
} from "../types";

/** 29 Dec 2026, 13:10 IST */
export const SAMPLE_NOW = "2026-12-29T07:40:00.000Z";

const minutesAgo = (minutes: number) => new Date(new Date(SAMPLE_NOW).getTime() - minutes * 60000).toISOString();

function line(
  id: string,
  dishId: string,
  quantity: number,
  extra: { modifiers?: string[]; instructions?: string } = {},
): AdminOrderLine {
  const dish = demoMenu.dishes.find((d) => d.id === dishId);
  if (!dish) throw new Error(`Unknown fixture dish ${dishId}`);
  return {
    id,
    dishId,
    name: dish.name,
    quantity,
    unitPrice: dish.price,
    modifiers: extra.modifiers ?? [],
    instructions: extra.instructions,
  };
}

interface OrderSeed {
  n: number;
  table: string;
  customer?: string;
  ageMinutes: number;
  status: AdminOrderStatus;
  payment: AdminPaymentStatus;
  method?: AdminPaymentMethod;
  lines: AdminOrderLine[];
  note?: string;
}

const FLOW: AdminOrderStatus[] = ["new", "accepted", "preparing", "ready", "served", "completed"];

function buildOrder(seed: OrderSeed): AdminOrder {
  const subtotal = seed.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const { taxLines, total } = computeTotals(subtotal, demoRestaurant.taxes);
  const reached =
    seed.status === "cancelled" ? ["new", "cancelled"] : FLOW.slice(0, FLOW.indexOf(seed.status) + 1);
  const history = (reached as AdminOrderStatus[]).map((status, i) => ({
    status,
    at: minutesAgo(Math.max(0, seed.ageMinutes - i * 3)),
    by: status === "new" ? "Guest · QR order" : "Front desk",
  }));
  return {
    id: `ord_${seed.n}`,
    orderNumber: `ORD-${seed.n}`,
    kotNumber: `KOT-${String(seed.n - 817).padStart(4, "0")}`,
    tableLabel: seed.table,
    customerName: seed.customer,
    lines: seed.lines,
    subtotal,
    taxes: taxLines,
    total,
    status: seed.status,
    paymentStatus: seed.payment,
    paymentMethod: seed.method,
    createdAt: minutesAgo(seed.ageMinutes),
    history,
    note: seed.note,
  };
}

export const sampleOrders: AdminOrder[] = [
  buildOrder({
    n: 1048, table: "T-02", customer: "Rohan", ageMinutes: 2, status: "new", payment: "unpaid",
    lines: [line("l1", "paneer-tikka", 1, { modifiers: ["Portion: Regular"] }), line("l2", "butter-chicken", 1, { modifiers: ["Spice level: Medium", "Butter naan"] })],
  }),
  buildOrder({
    n: 1047, table: "T-04", customer: "Aanya", ageMinutes: 14, status: "preparing", payment: "unpaid",
    lines: [line("l1", "lamb-biryani", 2, { modifiers: ["Portion: Regular"] }), line("l2", "masala-chai", 2, { modifiers: ["Dairy milk"] })],
  }),
  buildOrder({
    n: 1046, table: "T-07", customer: "Imran", ageMinutes: 26, status: "preparing", payment: "unpaid",
    lines: [line("l1", "chilli-prawns", 1, { instructions: "Guest has a sesame allergy. Please confirm before plating." }), line("l2", "hakka-noodles", 2)],
    note: "Allergy flagged by guest",
  }),
  buildOrder({
    n: 1045, table: "T-04", customer: "Aanya", ageMinutes: 22, status: "ready", payment: "unpaid",
    lines: [line("l1", "dal-makhani", 1), line("l2", "tiramisu", 1)],
  }),
  buildOrder({
    n: 1044, table: "T-02", customer: "Rohan", ageMinutes: 41, status: "served", payment: "unpaid",
    lines: [line("l1", "avocado-chaat", 1), line("l2", "burrata", 1)],
  }),
  buildOrder({
    n: 1043, table: "T-07", customer: "Imran", ageMinutes: 7, status: "accepted", payment: "unpaid",
    lines: [line("l1", "mushroom-risotto", 1, { instructions: "Less salt" })],
  }),
  buildOrder({
    n: 1042, table: "T-01", customer: "Sana", ageMinutes: 95, status: "completed", payment: "paid", method: "cash",
    lines: [line("l1", "butter-chicken", 1), line("l2", "masala-chai", 1)],
  }),
  buildOrder({
    n: 1041, table: "T-06", customer: "Vikram", ageMinutes: 80, status: "completed", payment: "paid", method: "upi",
    lines: [line("l1", "lamb-biryani", 1), line("l2", "pistachio-kulfi", 2)],
  }),
  buildOrder({
    n: 1040, table: "T-05", ageMinutes: 60, status: "completed", payment: "paid", method: "card",
    lines: [line("l1", "paneer-tikka", 1), line("l2", "masala-chai", 2)],
  }),
  buildOrder({
    n: 1039, table: "T-08", ageMinutes: 110, status: "cancelled", payment: "unpaid",
    lines: [line("l1", "hakka-noodles", 1)],
    note: "Cancelled by guest before preparation",
  }),
  buildOrder({
    n: 1038, table: "T-03", customer: "Leela", ageMinutes: 130, status: "completed", payment: "paid", method: "upi",
    lines: [line("l1", "dal-makhani", 2), line("l2", "burrata", 1)],
  }),
  buildOrder({
    n: 1037, table: "T-01", customer: "Karan", ageMinutes: 150, status: "completed", payment: "paid", method: "cash",
    lines: [line("l1", "tiramisu", 2), line("l2", "masala-chai", 2)],
  }),
];

const ordersFor = (label: string) => sampleOrders.filter((o) => o.tableLabel === label && o.status !== "cancelled");
const openBill = (label: string) =>
  ordersFor(label)
    .filter((o) => o.paymentStatus !== "paid")
    .reduce((sum, o) => sum + o.total, 0);

export const sampleTables: AdminTable[] = [
  { id: "tbl_01", label: "T-01", capacity: 2, zone: "Window", shape: "round", status: "available", position: { x: 12, y: 24 }, qrToken: "demo-table-01", qrStatus: "active" },
  {
    id: "tbl_02", label: "T-02", capacity: 4, zone: "Window", shape: "square", status: "occupied", position: { x: 33, y: 24 }, qrToken: "demo-table-02", qrStatus: "active",
    session: { startedAt: minutesAgo(52), guests: 3, customerName: "Rohan", customerPhone: "+91 98•••• 1204", orderIds: ["ord_1048", "ord_1044"], billAmount: openBill("T-02") },
  },
  {
    id: "tbl_03", label: "T-03", capacity: 6, zone: "Main hall", shape: "booth", status: "reserved", position: { x: 58, y: 24 }, qrToken: "demo-table-03", qrStatus: "active",
    reservation: { name: "Mehra family", at: minutesAgo(-50), guests: 5 },
  },
  {
    id: "tbl_04", label: "T-04", capacity: 4, zone: "Main hall", shape: "square", status: "occupied", position: { x: 12, y: 66 }, qrToken: "demo-table-4", qrStatus: "active",
    session: { startedAt: minutesAgo(31), guests: 2, customerName: "Aanya", customerPhone: "+91 99•••• 8841", orderIds: ["ord_1047", "ord_1045"], billAmount: openBill("T-04") },
  },
  { id: "tbl_05", label: "T-05", capacity: 2, zone: "Main hall", shape: "round", status: "needs-cleaning", position: { x: 33, y: 68 }, qrToken: "demo-table-05", qrStatus: "active" },
  { id: "tbl_06", label: "T-06", capacity: 4, zone: "Terrace", shape: "square", status: "available", position: { x: 58, y: 66 }, qrToken: null, qrStatus: "not-generated" },
  {
    id: "tbl_07", label: "T-07", capacity: 6, zone: "Terrace", shape: "booth", status: "occupied", position: { x: 86, y: 24 }, qrToken: "demo-table-07", qrStatus: "active",
    session: { startedAt: minutesAgo(36), guests: 4, customerName: "Imran", customerPhone: "+91 97•••• 5530", orderIds: ["ord_1046", "ord_1043"], billAmount: openBill("T-07") },
  },
  { id: "tbl_08", label: "T-08", capacity: 2, zone: "Terrace", shape: "round", status: "available", position: { x: 86, y: 70 }, qrToken: "demo-table-08", qrStatus: "revoked" },
];

/* ------------------------------ Kitchen tickets ------------------------------ */

const KOT_STATUS_FROM_ORDER: Partial<Record<AdminOrderStatus, KotStatus>> = {
  new: "new",
  accepted: "accepted",
  preparing: "preparing",
  ready: "ready",
};

const readyItems: Record<string, string[]> = {
  ord_1047: ["l2"],
  ord_1046: ["l2"],
  ord_1045: ["l1", "l2"],
};

const priorities: Record<string, KotPriority> = { ord_1046: "high", ord_1047: "normal", ord_1048: "normal" };

export const sampleKotTickets: KotTicket[] = sampleOrders
  .filter((o) => KOT_STATUS_FROM_ORDER[o.status])
  .map((o) => ({
    id: `kot_${o.id}`,
    kotNumber: o.kotNumber,
    orderNumber: o.orderNumber,
    tableLabel: o.tableLabel,
    createdAt: o.createdAt,
    status: KOT_STATUS_FROM_ORDER[o.status] as KotStatus,
    priority: priorities[o.id] ?? "normal",
    targetMinutes: 20,
    instructions: o.note,
    items: o.lines.map((l) => ({
      id: l.id,
      name: l.name,
      quantity: l.quantity,
      modifiers: l.modifiers,
      note: l.instructions,
      ready: (readyItems[o.id] ?? []).includes(l.id),
    })),
  }))
  .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
