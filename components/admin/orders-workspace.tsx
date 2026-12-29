"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ORDER_STATUS } from "@/lib/admin/format";
import type { OrderActions } from "@/lib/admin/handlers";
import type { AdminOrder, AdminOrderStatus } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { OrderDetailsDrawer } from "./order-details-drawer";
import { OrderTable } from "./order-table";
import { Card } from "./page-header";
import { UNSAVED_NOTICE, useToast } from "./toast";

type Filter = "all" | AdminOrderStatus;
const FILTERS: Filter[] = ["all", "new", "accepted", "preparing", "ready", "served", "completed", "cancelled"];

interface OrdersWorkspaceProps {
  initialOrders: AdminOrder[];
  initialTable?: string;
  initialOrderId?: string;
  actions?: OrderActions;
}

export function OrdersWorkspace({ initialOrders, initialTable, initialOrderId, actions = {} }: OrdersWorkspaceProps) {
  const { notify } = useToast();
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState(initialTable ?? "");
  const [selectedId, setSelectedId] = useState<string | null>(initialOrderId ?? null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => filter === "all" || o.status === filter)
      .filter(
        (o) =>
          !q ||
          o.orderNumber.toLowerCase().includes(q) ||
          o.kotNumber.toLowerCase().includes(q) ||
          o.tableLabel.toLowerCase().includes(q) ||
          o.lines.some((l) => l.name.toLowerCase().includes(q)),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [orders, filter, query]);

  const selected = orders.find((o) => o.id === selectedId) ?? null;

  const setStatus = (order: AdminOrder, status: AdminOrderStatus) => {
    setOrders((list) =>
      list.map((o) => (o.id === order.id ? { ...o, status, history: [...o.history, { status, at: new Date().toISOString(), by: "You" }] } : o)),
    );
    void actions.updateStatus?.(order.id, status);
    notify(UNSAVED_NOTICE);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filter by order status" className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 lg:mx-0 lg:px-0">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition",
                filter === f ? "border-cocoa bg-cocoa text-primary-foreground" : "border-border bg-card hover:bg-muted",
              )}
            >
              {f === "all" ? "All" : ORDER_STATUS[f].label}
              <span className={cn("rounded-full px-1.5 text-xs tabular-nums", filter === f ? "bg-soft-white/20" : "bg-muted text-muted-foreground")}>{counts[f] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id="order-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order, KOT, table or dish"
            className="min-h-10 w-full rounded-full border border-border bg-card pr-9 pl-9 text-sm"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full hover:bg-muted">
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      <Card bodyClassName="p-3 sm:p-3">
        <OrderTable orders={visible} selectedId={selectedId} onSelect={setSelectedId} />
      </Card>

      <OrderDetailsDrawer
        order={selected}
        onClose={() => setSelectedId(null)}
        onAdvance={setStatus}
        onCancel={(order, reason) => {
          setStatus(order, "cancelled");
          void actions.cancelOrder?.(order.id, reason);
        }}
        onPrintKot={(order) => {
          void actions.printKot?.(order.id);
          if (!actions.printKot) notify("KOT printing isn't connected yet. Supply a printKot handler.");
        }}
      />
    </div>
  );
}
