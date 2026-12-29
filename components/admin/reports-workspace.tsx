"use client";

import { BadgePercent, Boxes, Download, Receipt, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PAYMENT_METHOD_LABEL } from "@/lib/admin/format";
import type { AdminOrder, Ingredient } from "@/lib/admin/types";
import { Button } from "./button";
import { Card } from "./page-header";
import { useToast } from "./toast";

interface ReportsWorkspaceProps {
  orders: AdminOrder[];
  ingredients: Ingredient[];
}

type Row = (string | number)[];

function toCsv(header: string[], rows: Row[]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
}

function download(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsWorkspace({ orders, ingredients }: ReportsWorkspaceProps) {
  const { notify } = useToast();
  const live = orders.filter((o) => o.status !== "cancelled");
  const rupees = (minor: number) => (minor / 100).toFixed(2);

  const reports: { id: string; title: string; description: string; icon: LucideIcon; build: () => { header: string[]; rows: Row[] } }[] = [
    {
      id: "sales",
      title: "Sales by order",
      description: "Every non-cancelled order with subtotal, tax and total.",
      icon: Receipt,
      build: () => ({
        header: ["Order", "Table", "Status", "Payment", "Subtotal", "Tax", "Total"],
        rows: live.map((o) => [o.orderNumber, o.tableLabel, o.status, o.paymentStatus, rupees(o.subtotal), rupees(o.taxes.reduce((s, t) => s + t.amount, 0)), rupees(o.total)]),
      }),
    },
    {
      id: "items",
      title: "Item sales",
      description: "Quantity and revenue per dish.",
      icon: UtensilsCrossed,
      build: () => {
        const map = new Map<string, { qty: number; revenue: number }>();
        for (const o of live) for (const l of o.lines) map.set(l.name, { qty: (map.get(l.name)?.qty ?? 0) + l.quantity, revenue: (map.get(l.name)?.revenue ?? 0) + l.quantity * l.unitPrice });
        return { header: ["Dish", "Quantity", "Revenue"], rows: [...map.entries()].sort((a, b) => b[1].revenue - a[1].revenue).map(([n, v]) => [n, v.qty, rupees(v.revenue)]) };
      },
    },
    {
      id: "tax",
      title: "Tax summary",
      description: "Tax collected per rule, for filing.",
      icon: BadgePercent,
      build: () => {
        const map = new Map<string, number>();
        for (const o of live) for (const t of o.taxes) map.set(t.label, (map.get(t.label) ?? 0) + t.amount);
        return { header: ["Tax", "Collected"], rows: [...map.entries()].map(([l, a]) => [l, rupees(a)]) };
      },
    },
    {
      id: "payments",
      title: "Payments by method",
      description: "Recorded payments split by method.",
      icon: Receipt,
      build: () => {
        const map = new Map<string, number>();
        for (const o of live.filter((x) => x.paymentStatus === "paid" && x.paymentMethod)) map.set(PAYMENT_METHOD_LABEL[o.paymentMethod!], (map.get(PAYMENT_METHOD_LABEL[o.paymentMethod!]) ?? 0) + o.total);
        return { header: ["Method", "Total"], rows: [...map.entries()].map(([m, a]) => [m, rupees(a)]) };
      },
    },
    {
      id: "inventory",
      title: "Inventory valuation",
      description: "Stock on hand valued at purchase cost.",
      icon: Boxes,
      build: () => ({
        header: ["Ingredient", "Unit", "Stock", "Unit cost", "Value"],
        rows: ingredients.map((i) => [i.name, i.unit, i.currentStock, rupees(i.unitCost), rupees(Math.round(i.unitCost * i.currentStock))]),
      }),
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {reports.map((r) => (
        <Card key={r.id}>
          <div className="flex h-full flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-honey/25 text-honey-ink">
                <r.icon className="size-5" aria-hidden />
              </span>
              <div>
                <h2 className="font-serif text-lg">{r.title}</h2>
                <p className="text-sm text-muted-foreground">{r.description}</p>
              </div>
            </div>
            <Button
              className="mt-auto self-start"
              onClick={() => {
                const { header, rows } = r.build();
                download(`${r.id}-sample.csv`, toCsv(header, rows));
                notify("Downloaded from sample data. Real exports need your reporting service.");
              }}
            >
              <Download className="size-4" aria-hidden /> Download CSV
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
