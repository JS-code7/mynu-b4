import Image from "next/image";
import type { BillLine, BillTotals } from "@/lib/admin/billing";
import { PAYMENT_METHOD_LABEL, formatDateTime } from "@/lib/admin/format";
import type { AdminPaymentMethod, BillAdjustment } from "@/lib/admin/types";
import { formatMoney } from "@/lib/utils";

interface InvoicePreviewProps {
  restaurant: { name: string; logoUrl: string; address: string; gstin: string };
  tableLabel: string;
  issuedAt: string;
  lines: BillLine[];
  totals: BillTotals;
  charges: BillAdjustment[];
  status: "draft" | "paid";
  paymentMethod?: AdminPaymentMethod;
}

/** Printable invoice. `#invoice-print` is the only element shown when printing. */
export function InvoicePreview({ restaurant, tableLabel, issuedAt, lines, totals, charges, status, paymentMethod }: InvoicePreviewProps) {
  return (
    <div id="invoice-print" className="mx-auto w-full max-w-md rounded-lg border border-border bg-soft-white p-5 text-ink">
      <header className="flex items-center gap-3 border-b border-dashed border-ink/30 pb-4">
        <Image src={restaurant.logoUrl} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
        <div className="min-w-0">
          <p className="font-serif text-xl leading-tight">{restaurant.name}</p>
          <p className="text-xs text-ink/70">{restaurant.address}</p>
          <p className="text-xs text-ink/70">GSTIN: {restaurant.gstin}</p>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-y-1 py-3 text-xs">
        <dt className="text-ink/70">Invoice</dt>
        <dd className="text-right font-medium">{status === "draft" ? "Draft — not yet issued" : "Issued"}</dd>
        <dt className="text-ink/70">Table</dt>
        <dd className="text-right font-medium">{tableLabel}</dd>
        <dt className="text-ink/70">Date</dt>
        <dd className="text-right font-medium">{formatDateTime(issuedAt)}</dd>
        {paymentMethod ? (
          <>
            <dt className="text-ink/70">Paid by</dt>
            <dd className="text-right font-medium">{PAYMENT_METHOD_LABEL[paymentMethod]}</dd>
          </>
        ) : null}
      </dl>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-y border-ink/20 text-left text-xs text-ink/70">
            <th scope="col" className="py-1.5 font-medium">
              Item
            </th>
            <th scope="col" className="py-1.5 text-right font-medium">
              Qty
            </th>
            <th scope="col" className="py-1.5 text-right font-medium">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.key} className="align-top">
              <td className="py-1.5 pr-2">
                {l.name}
                {l.modifiers.length ? <span className="block text-xs text-ink/70">{l.modifiers.join(", ")}</span> : null}
              </td>
              <td className="py-1.5 text-right tabular-nums">{l.quantity}</td>
              <td className="py-1.5 text-right tabular-nums">{formatMoney(l.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-3 flex flex-col gap-1 border-t border-dashed border-ink/30 pt-3 text-sm">
        <Line label="Subtotal" value={formatMoney(totals.subtotal)} />
        {totals.discount > 0 ? <Line label="Discount" value={`− ${formatMoney(totals.discount)}`} /> : null}
        {charges.map((c) => (
          <Line key={c.id} label={c.label} value={formatMoney(c.amount)} />
        ))}
        {totals.taxes.map((t) => (
          <Line key={t.id} label={t.label} value={formatMoney(t.amount)} />
        ))}
        <div className="mt-1 flex items-baseline justify-between border-t border-ink/30 pt-2">
          <dt className="font-serif text-lg">Total</dt>
          <dd className="font-serif text-xl tabular-nums">{formatMoney(totals.total)}</dd>
        </div>
      </dl>

      <p className="mt-4 text-center text-xs text-ink/70">
        {status === "draft" ? "Payment has not been recorded." : "Thank you for dining with us."}
      </p>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-ink/70">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
