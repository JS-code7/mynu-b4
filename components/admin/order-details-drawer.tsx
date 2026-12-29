"use client";

import Link from "next/link";
import { Check, CircleAlert, Printer, XCircle } from "lucide-react";
import { useState } from "react";
import { ORDER_STATUS, ORDER_STATUS_FLOW, PAYMENT_METHOD_LABEL, PAYMENT_STATUS, formatDateTime } from "@/lib/admin/format";
import type { AdminOrder, AdminOrderStatus } from "@/lib/admin/types";
import { cn, formatMoney } from "@/lib/utils";
import { Button, buttonClasses } from "./button";
import { inputClass } from "./fields";
import { Drawer } from "./modal";
import { StatusBadge } from "./status-badge";

interface OrderDetailsDrawerProps {
  order: AdminOrder | null;
  onClose: () => void;
  onAdvance: (order: AdminOrder, next: AdminOrderStatus) => void;
  onCancel: (order: AdminOrder, reason: string) => void;
  onPrintKot: (order: AdminOrder) => void;
}

const NEXT: Partial<Record<AdminOrderStatus, { status: AdminOrderStatus; label: string }>> = {
  new: { status: "accepted", label: "Accept order" },
  accepted: { status: "preparing", label: "Start preparing" },
  preparing: { status: "ready", label: "Mark ready" },
  ready: { status: "served", label: "Mark served" },
  served: { status: "completed", label: "Mark completed" },
};

export function OrderDetailsDrawer({ order, onClose, onAdvance, onCancel, onPrintKot }: OrderDetailsDrawerProps) {
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");

  const close = () => {
    setCancelling(false);
    setReason("");
    onClose();
  };

  const next = order ? NEXT[order.status] : undefined;
  const canCancel = order && !["completed", "cancelled", "served"].includes(order.status);

  return (
    <Drawer
      open={Boolean(order)}
      onClose={close}
      title={order ? order.orderNumber : "Order"}
      description={order ? `Table ${order.tableLabel} · ${order.kotNumber} · ${formatDateTime(order.createdAt)}` : undefined}
      footer={
        order ? (
          <>
            <Button onClick={() => onPrintKot(order)}>
              <Printer className="size-4" aria-hidden /> Print KOT
            </Button>
            {order.paymentStatus !== "paid" && order.status !== "cancelled" ? (
              <Link href="/admin/billing" className={buttonClasses("secondary")}>
                Go to billing
              </Link>
            ) : null}
            {next ? (
              <Button variant="primary" onClick={() => onAdvance(order, next.status)}>
                {next.label}
              </Button>
            ) : null}
          </>
        ) : null
      }
    >
      {order ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2">
            <StatusBadge size="md" tone={ORDER_STATUS[order.status].tone}>
              {ORDER_STATUS[order.status].label}
            </StatusBadge>
            <StatusBadge size="md" tone={PAYMENT_STATUS[order.paymentStatus].tone}>
              {PAYMENT_STATUS[order.paymentStatus].label}
            </StatusBadge>
          </div>

          {order.note ? (
            <p className="flex items-start gap-2 rounded-lg bg-honey/15 px-3 py-2 text-sm text-honey-ink">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {order.note}
            </p>
          ) : null}

          {order.status !== "cancelled" ? <Progress status={order.status} /> : null}

          <section aria-labelledby="od-items">
            <h3 id="od-items" className="mb-2 text-sm font-medium">
              Items
            </h3>
            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
              {order.lines.map((l) => (
                <li key={l.id} className="flex items-start gap-3 px-4 py-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-semibold tabular-nums">{l.quantity}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{l.name}</p>
                    {l.modifiers.length > 0 ? <p className="text-xs text-muted-foreground">{l.modifiers.join(" · ")}</p> : null}
                    {l.instructions ? <p className="mt-1 text-xs font-medium text-terracotta-ink">Note: {l.instructions}</p> : null}
                  </div>
                  <span className="text-sm tabular-nums">{formatMoney(l.unitPrice * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 flex flex-col gap-1.5 text-sm">
              <Row label="Subtotal" value={formatMoney(order.subtotal)} />
              {order.taxes.map((t) => (
                <Row key={t.id} label={t.label} value={formatMoney(t.amount)} />
              ))}
              <div className="mt-1 flex items-baseline justify-between border-t border-border pt-2">
                <dt className="font-serif text-lg">Total</dt>
                <dd className="font-serif text-xl tabular-nums">{formatMoney(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="od-customer" className="grid grid-cols-2 gap-3 text-sm">
            <h3 id="od-customer" className="sr-only">
              Customer and payment
            </h3>
            <Info label="Customer" value={order.customerName ?? "Not provided"} />
            <Info label="Payment method" value={order.paymentMethod ? PAYMENT_METHOD_LABEL[order.paymentMethod] : "Not selected"} />
          </section>

          <section aria-labelledby="od-history">
            <h3 id="od-history" className="mb-2 text-sm font-medium">
              Timeline
            </h3>
            <ol className="flex flex-col gap-2 border-l-2 border-border pl-4">
              {order.history.map((h, i) => (
                <li key={`${h.status}-${i}`} className="relative text-sm">
                  <span className="absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full bg-cocoa" aria-hidden />
                  <span className="font-medium">{ORDER_STATUS[h.status].label}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · {formatDateTime(h.at)}
                    {h.by ? ` · ${h.by}` : ""}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {canCancel ? (
            <section aria-label="Cancel order" className="rounded-lg border border-terracotta/40 p-4">
              {cancelling ? (
                <div className="flex flex-col gap-2">
                  <label htmlFor="cancel-reason" className="text-sm font-medium">
                    Reason for cancelling
                  </label>
                  <input id="cancel-reason" value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} placeholder="e.g. Guest changed their mind" />
                  <div className="flex gap-2">
                    <Button onClick={() => setCancelling(false)}>Keep order</Button>
                    <Button
                      variant="danger"
                      disabled={reason.trim().length < 3}
                      onClick={() => {
                        onCancel(order, reason.trim());
                        close();
                      }}
                    >
                      Cancel order
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="danger" onClick={() => setCancelling(true)}>
                  <XCircle className="size-4" aria-hidden /> Cancel this order
                </Button>
              )}
            </section>
          ) : null}
        </div>
      ) : null}
    </Drawer>
  );
}

function Progress({ status }: { status: AdminOrderStatus }) {
  const current = ORDER_STATUS_FLOW.indexOf(status);
  return (
    <ol aria-label="Order progress" className="flex items-center">
      {ORDER_STATUS_FLOW.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center gap-1 text-center last:flex-none">
          <div className="flex w-full items-center">
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                i < current && "bg-sage-ink text-soft-white",
                i === current && "bg-honey text-ink",
                i > current && "bg-muted text-muted-foreground",
              )}
              aria-current={i === current ? "step" : undefined}
            >
              {i < current ? <Check className="size-3.5" aria-hidden /> : i + 1}
            </span>
            {i < ORDER_STATUS_FLOW.length - 1 ? <span aria-hidden className={cn("h-0.5 flex-1", i < current ? "bg-sage-ink" : "bg-border")} /> : null}
          </div>
          <span className={cn("hidden text-[11px] sm:block", i === current ? "font-semibold" : "text-muted-foreground")}>{ORDER_STATUS[s].label}</span>
        </li>
      ))}
    </ol>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
