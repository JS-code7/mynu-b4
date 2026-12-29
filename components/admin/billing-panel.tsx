"use client";

import { Banknote, CircleAlert, CreditCard, Download, FileText, Landmark, Plus, Printer, Smartphone, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { billLines, computeBill } from "@/lib/admin/billing";
import { SAMPLE_NOW } from "@/lib/admin/fixtures/operations";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS, formatDateTime } from "@/lib/admin/format";
import type { BillingActions } from "@/lib/admin/handlers";
import type { AdminOrder, AdminPaymentMethod, AdminTable, BillAdjustment, InvoiceRecord } from "@/lib/admin/types";
import type { TaxRule } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { Button } from "./button";
import { Field, Segmented, inputClass } from "./fields";
import { InvoicePreview } from "./invoice-preview";
import { Modal } from "./modal";
import { Card, EmptyRow } from "./page-header";
import { StatusBadge } from "./status-badge";
import { useToast } from "./toast";

interface BillingPanelProps {
  tables: AdminTable[];
  orders: AdminOrder[];
  invoices: InvoiceRecord[];
  taxes: TaxRule[];
  restaurant: { name: string; logoUrl: string; address: string; gstin: string };
  enabledMethods: AdminPaymentMethod[];
  now?: string;
  actions?: BillingActions;
}

const METHOD_ICON: Record<AdminPaymentMethod, typeof Banknote> = {
  cash: Banknote,
  upi: Smartphone,
  card: CreditCard,
  "pay-at-counter": Landmark,
  other: FileText,
};

const REFERENCE_REQUIRED: AdminPaymentMethod[] = ["upi", "card"];

export function BillingPanel({ tables, orders: initialOrders, invoices, taxes, restaurant, enabledMethods, now = SAMPLE_NOW, actions = {} }: BillingPanelProps) {
  const { notify } = useToast();
  const [orders, setOrders] = useState(initialOrders);
  const billable = useMemo(
    () => tables.filter((t) => orders.some((o) => o.tableLabel === t.label && o.paymentStatus !== "paid" && o.status !== "cancelled")),
    [tables, orders],
  );
  const [tableId, setTableId] = useState(billable[0]?.id ?? "");
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [discountMode, setDiscountMode] = useState<"amount" | "percent">("amount");
  const [discountInput, setDiscountInput] = useState("");
  const [charges, setCharges] = useState<BillAdjustment[]>([]);
  const [method, setMethod] = useState<AdminPaymentMethod>(enabledMethods[0] ?? "cash");
  const [dialog, setDialog] = useState<"invoice" | "confirm" | null>(null);
  const [reference, setReference] = useState("");
  const [received, setReceived] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const table = tables.find((t) => t.id === tableId);
  const tableOrders = orders.filter((o) => table && o.tableLabel === table.label && o.paymentStatus !== "paid" && o.status !== "cancelled");
  const included = tableOrders.filter((o) => !excluded.has(o.id));
  const lines = billLines(included);
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const discountValue = Number(discountInput) || 0;
  const discountMinor = discountMode === "percent" ? Math.round((subtotal * Math.min(100, Math.max(0, discountValue))) / 100) : Math.round(Math.max(0, discountValue) * 100);
  const totals = computeBill(lines, taxes, discountMinor, charges);

  const selectTable = (id: string) => {
    setTableId(id);
    setExcluded(new Set());
    setDiscountInput("");
    setCharges([]);
  };

  const closeConfirm = () => {
    setDialog(null);
    setReceived(false);
    setReference("");
    setPaymentError(null);
  };

  const confirmPayment = async () => {
    if (!table) return;
    if (REFERENCE_REQUIRED.includes(method) && reference.trim().length < 4) {
      return setPaymentError(`Enter the ${PAYMENT_METHOD_LABEL[method]} transaction reference so the payment can be reconciled.`);
    }
    if (!actions.recordPayment) {
      return setPaymentError("Payment recording isn't connected to your payments service yet. Nothing was recorded and the bill is still unpaid.");
    }
    setSubmitting(true);
    try {
      await actions.recordPayment({
        tableId: table.id,
        orderIds: included.map((o) => o.id),
        method,
        amount: totals.total,
        reference: reference.trim() || undefined,
        discount: totals.discount,
        additionalCharges: charges,
      });
      setOrders((list) => list.map((o) => (included.some((i) => i.id === o.id) ? { ...o, paymentStatus: "paid", paymentMethod: method } : o)));
      closeConfirm();
      notify(`Payment of ${formatMoney(totals.total)} recorded for ${table.label}.`, "success");
      const next = billable.find((t) => t.id !== table.id);
      selectTable(next?.id ?? "");
    } catch {
      setPaymentError("The payment could not be recorded. Nothing was marked as paid. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const printInvoice = () => {
    if (actions.printReceipt && table) void actions.printReceipt(table.id);
    window.print();
  };

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Tables with open bills">
        {billable.length === 0 ? (
          <EmptyRow>No unpaid bills right now.</EmptyRow>
        ) : (
          <ul className="no-scrollbar -mx-3 flex gap-3 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0">
            {billable.map((t) => {
              const open = orders.filter((o) => o.tableLabel === t.label && o.paymentStatus !== "paid" && o.status !== "cancelled");
              const amount = open.reduce((s, o) => s + o.total, 0);
              return (
                <li key={t.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => selectTable(t.id)}
                    aria-pressed={t.id === tableId}
                    className={cn(
                      "flex min-w-44 items-center justify-between gap-4 rounded-lg border-2 bg-card px-4 py-2.5 text-left transition",
                      t.id === tableId ? "border-cocoa bg-cocoa/5" : "border-border hover:bg-muted",
                    )}
                  >
                    <span>
                      <span className="block font-serif text-xl leading-tight">{t.label}</span>
                      <span className="block text-xs text-muted-foreground">{open.length} open orders</span>
                    </span>
                    <span className="font-medium tabular-nums">{formatMoney(amount)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-6">
          {table ? (
            <>
              <Card title={`Active orders · ${table.label}`} description="Untick an order to bill it separately">
                <ul className="flex flex-col gap-2">
                  {tableOrders.map((o) => (
                    <li key={o.id}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2.5 has-[:checked]:border-cocoa has-[:checked]:bg-cocoa/5">
                        <input
                          type="checkbox"
                          checked={!excluded.has(o.id)}
                          onChange={() =>
                            setExcluded((s) => {
                              const next = new Set(s);
                              if (next.has(o.id)) next.delete(o.id);
                              else next.add(o.id);
                              return next;
                            })
                          }
                          className="size-4 accent-[var(--cocoa)]"
                        />
                        <span className="flex-1">
                          <span className="block text-sm font-medium">{o.orderNumber}</span>
                          <span className="block text-xs text-muted-foreground">
                            {o.lines.reduce((s, l) => s + l.quantity, 0)} items · {formatDateTime(o.createdAt)}
                          </span>
                        </span>
                        <StatusBadge tone={PAYMENT_STATUS[o.paymentStatus].tone}>{PAYMENT_STATUS[o.paymentStatus].label}</StatusBadge>
                        <span className="w-20 text-right text-sm font-medium tabular-nums">{formatMoney(o.total)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card title="Itemised bill" bodyClassName="p-0 sm:p-0">
                {lines.length === 0 ? (
                  <div className="p-4">
                    <EmptyRow>Select at least one order to bill.</EmptyRow>
                  </div>
                ) : (
                  <div className="relative overflow-x-auto">
                    <table className="w-full min-w-96 text-left text-sm">
                      <thead>
                        <tr className="border-b border-border text-xs text-muted-foreground">
                          <th scope="col" className="px-4 py-2.5 font-medium">Item</th>
                          <th scope="col" className="px-2 py-2.5 text-right font-medium">Qty</th>
                          <th scope="col" className="px-2 py-2.5 text-right font-medium">Price</th>
                          <th scope="col" className="px-4 py-2.5 text-right font-medium">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lines.map((l) => (
                          <tr key={l.key} className="border-b border-border last:border-0">
                            <td className="px-4 py-2.5">
                              {l.name}
                              {l.modifiers.length ? <span className="block text-xs text-muted-foreground">{l.modifiers.join(" · ")}</span> : null}
                            </td>
                            <td className="px-2 py-2.5 text-right tabular-nums">{l.quantity}</td>
                            <td className="px-2 py-2.5 text-right tabular-nums">{formatMoney(l.unitPrice)}</td>
                            <td className="px-4 py-2.5 text-right font-medium tabular-nums">{formatMoney(l.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </>
          ) : (
            <Card>
              <EmptyRow>Select a table to see its bill.</EmptyRow>
            </Card>
          )}
        </div>

        <Card title="Bill summary" className="self-start">
          <div className="flex flex-col gap-5">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">Discount</legend>
              <div className="flex gap-2">
                <Segmented
                  label="Discount type"
                  value={discountMode}
                  onChange={(v) => {
                    setDiscountMode(v);
                    setDiscountInput("");
                  }}
                  options={[
                    { value: "amount", label: "₹" },
                    { value: "percent", label: "%" },
                  ]}
                />
                <label htmlFor="bill-discount" className="sr-only">
                  Discount value
                </label>
                <input
                  id="bill-discount"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={discountMode === "percent" ? 100 : undefined}
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  placeholder="0"
                  className={inputClass}
                />
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">Additional charges</legend>
              {charges.map((c, i) => (
                <div key={c.id} className="flex gap-2">
                  <input
                    aria-label="Charge label"
                    value={c.label}
                    onChange={(e) => setCharges((list) => list.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))}
                    className={inputClass}
                  />
                  <input
                    aria-label={`${c.label || "Charge"} amount in rupees`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={c.amount / 100 || ""}
                    onChange={(e) => setCharges((list) => list.map((x, idx) => (idx === i ? { ...x, amount: Math.round(Number(e.target.value) * 100) } : x)))}
                    className={`${inputClass} w-28`}
                  />
                  <button type="button" aria-label={`Remove ${c.label || "charge"}`} onClick={() => setCharges((list) => list.filter((_, idx) => idx !== i))} className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-terracotta/15">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              ))}
              <Button size="sm" className="self-start" onClick={() => setCharges((list) => [...list, { id: `chg-${list.length + 1}-${list.length}`, label: "Service charge", amount: 0 }])}>
                <Plus className="size-4" aria-hidden /> Add charge
              </Button>
            </fieldset>

            <dl className="flex flex-col gap-2 rounded-lg bg-muted p-4 text-sm">
              <SummaryRow label="Subtotal" value={formatMoney(totals.subtotal)} />
              {totals.discount > 0 ? <SummaryRow label="Discount" value={`− ${formatMoney(totals.discount)}`} /> : null}
              {charges.filter((c) => c.amount > 0).map((c) => (
                <SummaryRow key={c.id} label={c.label || "Charge"} value={formatMoney(c.amount)} />
              ))}
              {totals.taxes.map((t) => (
                <SummaryRow key={t.id} label={t.label} value={formatMoney(t.amount)} />
              ))}
              <div className="mt-1 flex items-baseline justify-between border-t border-border pt-3">
                <dt className="font-serif text-lg">Total due</dt>
                <dd className="font-serif text-2xl tabular-nums">{formatMoney(totals.total)}</dd>
              </div>
            </dl>
            <p className="-mt-3 text-xs text-muted-foreground">Tax is calculated on the amount after discount and charges. The server recalculates the final bill.</p>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Payment method</legend>
              <div className="grid grid-cols-2 gap-2">
                {enabledMethods.map((m) => {
                  const Icon = METHOD_ICON[m];
                  return (
                    <label key={m} className="cursor-pointer">
                      <input type="radio" name="pay-method" value={m} checked={method === m} onChange={() => setMethod(m)} className="peer sr-only" />
                      <span className="flex min-h-11 items-center gap-2 rounded-lg border-2 border-border px-3 text-sm font-medium peer-checked:border-cocoa peer-checked:bg-cocoa/5 peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                        <Icon className="size-4" aria-hidden /> {PAYMENT_METHOD_LABEL[m]}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-2">
              <Button disabled={lines.length === 0} onClick={() => setDialog("invoice")}>
                <FileText className="size-4" aria-hidden /> Generate invoice
              </Button>
              <Button variant="primary" disabled={lines.length === 0 || totals.total <= 0} onClick={() => setDialog("confirm")}>
                Record payment
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Billing history" description="Issued invoices" bodyClassName="p-0 sm:p-0">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th scope="col" className="px-4 py-2.5 font-medium">Invoice</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Table</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Issued</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Method</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Total</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium">{inv.invoiceNumber}</td>
                  <td className="px-3 py-3">{inv.tableLabel}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(inv.issuedAt)}</td>
                  <td className="px-3 py-3">{PAYMENT_METHOD_LABEL[inv.paymentMethod]}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatMoney(inv.total)}</td>
                  <td className="px-3 py-3">
                    <StatusBadge tone={inv.status === "paid" ? "success" : inv.status === "void" ? "neutral" : "danger"}>{inv.status === "paid" ? "Paid" : inv.status === "void" ? "Void" : "Unpaid"}</StatusBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        if (actions.downloadInvoice) void actions.downloadInvoice(inv.id);
                        else notify("Invoice download isn't connected yet. Supply a downloadInvoice handler.");
                      }}
                      aria-label={`Download ${inv.invoiceNumber}`}
                    >
                      <Download className="size-4" aria-hidden />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={dialog === "invoice"}
        onClose={() => setDialog(null)}
        title="Invoice preview"
        description="Review before printing or saving as PDF."
        footer={
          <>
            <Button onClick={() => setDialog(null)}>Close</Button>
            <Button
              onClick={() => {
                if (actions.downloadInvoice) void actions.downloadInvoice("draft");
                else notify("In the print dialog, choose “Save as PDF” to download this invoice.");
                window.print();
              }}
            >
              <Download className="size-4" aria-hidden /> Download
            </Button>
            <Button variant="primary" onClick={printInvoice}>
              <Printer className="size-4" aria-hidden /> Print receipt
            </Button>
          </>
        }
      >
        {table ? (
          <InvoicePreview
            restaurant={restaurant}
            tableLabel={table.label}
            issuedAt={now}
            lines={lines}
            totals={totals}
            charges={charges.filter((c) => c.amount > 0)}
            status="draft"
          />
        ) : null}
      </Modal>

      <Modal
        open={dialog === "confirm"}
        onClose={closeConfirm}
        title="Confirm payment received"
        description="Only record a payment after the money has actually been received."
        footer={
          <>
            <Button onClick={closeConfirm}>Cancel</Button>
            <Button variant="primary" disabled={!received || submitting} onClick={() => void confirmPayment()}>
              {submitting ? "Recording…" : `Record ${formatMoney(totals.total)}`}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-muted px-3 py-2">
              <dt className="text-xs text-muted-foreground">Table</dt>
              <dd className="font-medium">{table?.label}</dd>
            </div>
            <div className="rounded-lg bg-muted px-3 py-2">
              <dt className="text-xs text-muted-foreground">Method</dt>
              <dd className="font-medium">{PAYMENT_METHOD_LABEL[method]}</dd>
            </div>
            <div className="col-span-2 rounded-lg bg-muted px-3 py-2">
              <dt className="text-xs text-muted-foreground">Amount to record</dt>
              <dd className="font-serif text-2xl tabular-nums">{formatMoney(totals.total)}</dd>
            </div>
          </dl>
          {REFERENCE_REQUIRED.includes(method) ? (
            <Field label={`${PAYMENT_METHOD_LABEL[method]} transaction reference`} htmlFor="pay-ref" hint="From the customer's receipt or your bank statement.">
              <input id="pay-ref" value={reference} onChange={(e) => setReference(e.target.value)} className={inputClass} />
            </Field>
          ) : null}
          <label className="flex items-start gap-3 rounded-lg border border-border px-3 py-3 text-sm">
            <input type="checkbox" checked={received} onChange={(e) => setReceived(e.target.checked)} className="mt-0.5 size-4 accent-[var(--cocoa)]" />
            <span>
              I confirm {formatMoney(totals.total)} was received via {PAYMENT_METHOD_LABEL[method]}.
            </span>
          </label>
          {paymentError ? (
            <p role="alert" className="flex items-start gap-2 rounded-lg bg-terracotta/15 px-3 py-2 text-sm text-terracotta-ink">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {paymentError}
            </p>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
