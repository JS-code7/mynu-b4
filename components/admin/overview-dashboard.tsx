"use client";

import Image from "next/image";
import Link from "next/link";
import { Armchair, ArrowRight, Boxes, CheckCircle2, Clock3, IndianRupee, ReceiptText, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { DATE_RANGES, type OverviewData } from "@/lib/admin/fixtures/insights";
import { ORDER_STATUS, STOCK_STATUS, TABLE_STATUS, formatDateTime } from "@/lib/admin/format";
import { availableStock, formatQty, isExpiringSoon, stockLevel } from "@/lib/admin/stock";
import type { AdminOrder, AdminTable, DateRangeKey, Ingredient } from "@/lib/admin/types";
import { cn, formatMoney } from "@/lib/utils";
import { MetricCard } from "./metric-card";
import { OrderChart } from "./order-chart";
import { Card, EmptyRow } from "./page-header";
import { RevenueChart } from "./revenue-chart";
import { Segmented } from "./fields";
import { StatusBadge } from "./status-badge";

interface OverviewDashboardProps {
  overviews: Record<DateRangeKey, OverviewData>;
  recentOrders: AdminOrder[];
  tables: AdminTable[];
  alerts: Ingredient[];
  referenceNow: string;
}

export function OverviewDashboard({ overviews, recentOrders, tables, alerts, referenceNow }: OverviewDashboardProps) {
  const [range, setRange] = useState<DateRangeKey>("today");
  const data = overviews[range];
  const m = data.metrics;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Date range"
          value={range}
          onChange={setRange}
          options={DATE_RANGES.map((r) => ({ value: r.key, label: r.label }))}
          className="max-w-full overflow-x-auto no-scrollbar"
        />
        <p className="text-sm text-muted-foreground">
          Showing <strong className="font-medium text-foreground">{data.rangeLabel}</strong> · Tables, pending orders and stock are live status
        </p>
      </div>

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 md:grid-cols-4 2xl:grid-cols-7">
        <MetricCard label="Revenue" value={formatMoney(m.revenue)} icon={IndianRupee} tone="success" changePercent={m.revenueChangePercent} hint={m.revenueChangePercent ? "vs previous" : undefined} />
        <MetricCard label="Total orders" value={String(m.totalOrders)} icon={ShoppingBag} tone="info" />
        <MetricCard label="Pending orders" value={String(m.pendingOrders)} icon={Clock3} tone="warning" hint="Live" />
        <MetricCard label="Completed" value={String(m.completedOrders)} icon={CheckCircle2} tone="success" />
        <MetricCard label="Available tables" value={String(m.availableTables)} icon={Armchair} tone="success" hint="Live" />
        <MetricCard label="Occupied tables" value={String(m.occupiedTables)} icon={Armchair} tone="warning" hint="Live" />
        <MetricCard label="Low stock items" value={String(m.lowStockItems)} icon={Boxes} tone="danger" hint="Live" />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Revenue" description={data.rangeLabel} className="xl:col-span-2">
          <RevenueChart data={data.revenue} />
        </Card>
        <Card title="Order activity" description={data.rangeLabel}>
          <OrderChart data={data.orders} />
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Popular dishes" description={data.rangeLabel}>
          <ol className="flex flex-col gap-3">
            {data.popularDishes.map((d, i) => (
              <li key={d.dishId} className="flex items-center gap-3">
                <span className="w-4 text-sm text-muted-foreground tabular-nums">{i + 1}</span>
                <Image src={d.imageUrl} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{d.name}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">{formatMoney(d.revenue)}</p>
                </div>
                <p className="text-sm font-medium tabular-nums">{d.orders} sold</p>
              </li>
            ))}
          </ol>
        </Card>

        <Card
          title="Recent orders"
          description="Latest activity"
          actions={
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-medium text-cocoa hover:underline">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
          bodyClassName="p-0 sm:p-0"
        >
          <ul className="divide-y divide-border">
            {recentOrders.map((o) => (
              <li key={o.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-cocoa">{o.tableLabel}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{o.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(o.createdAt)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-medium tabular-nums">{formatMoney(o.total)}</span>
                  <StatusBadge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</StatusBadge>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex flex-col gap-6">
          <Card
            title="Table overview"
            actions={
              <Link href="/admin/tables" className="inline-flex items-center gap-1 text-sm font-medium text-cocoa hover:underline">
                Floor plan <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          >
            <ul className="grid grid-cols-4 gap-2">
              {tables.map((t) => {
                const s = TABLE_STATUS[t.status];
                return (
                  <li
                    key={t.id}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-center",
                      t.status === "available" && "border-sage/60 bg-sage/10",
                      t.status === "occupied" && "border-honey/70 bg-honey/15",
                      t.status === "reserved" && "border-cocoa/30 bg-cocoa/5",
                      t.status === "needs-cleaning" && "border-terracotta/60 bg-terracotta/10",
                    )}
                  >
                    <span className="text-sm font-semibold">{t.label}</span>
                    <span className="text-[11px] leading-tight text-muted-foreground">{s.label}</span>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card
            title="Inventory alerts"
            actions={
              <Link href="/admin/inventory" className="inline-flex items-center gap-1 text-sm font-medium text-cocoa hover:underline">
                Inventory <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          >
            {alerts.length === 0 ? (
              <EmptyRow>No stock alerts right now.</EmptyRow>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {alerts.slice(0, 5).map((i) => {
                  const expiring = isExpiringSoon(i, referenceNow);
                  const level = stockLevel(i);
                  const status = level === "in-stock" && expiring ? "expiring" : level;
                  return (
                    <li key={i.id} className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{i.name}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {formatQty(availableStock(i), i.unit)} available · min {formatQty(i.minThreshold, i.unit)}
                        </p>
                      </div>
                      <StatusBadge tone={STOCK_STATUS[status].tone}>{STOCK_STATUS[status].label}</StatusBadge>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <ReceiptText className="size-3.5" aria-hidden />
        &ldquo;Today&rdquo; figures are calculated from the sample orders in this view; other ranges are hand-written samples.
      </p>
    </div>
  );
}
