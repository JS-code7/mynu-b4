import { ORDER_STATUS, PAYMENT_STATUS, formatDateTime } from "@/lib/admin/format";
import type { AdminOrder } from "@/lib/admin/types";
import { cn, formatMoney } from "@/lib/utils";
import { EmptyRow } from "./page-header";
import { StatusBadge } from "./status-badge";

interface OrderTableProps {
  orders: AdminOrder[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function itemsSummary(order: AdminOrder) {
  const first = order.lines[0];
  const rest = order.lines.reduce((s, l) => s + l.quantity, 0) - first.quantity;
  return `${first.quantity}× ${first.name}${rest > 0 ? ` +${rest} more` : ""}`;
}

export function OrderTable({ orders, selectedId, onSelect }: OrderTableProps) {
  if (orders.length === 0) return <EmptyRow>No orders match these filters.</EmptyRow>;

  return (
    <>
      <div className="relative hidden overflow-x-auto md:block">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              {["Order", "KOT", "Table", "Items", "Total", "Placed", "Status", "Payment"].map((h) => (
                <th key={h} scope="col" className={cn("px-3 py-2.5 font-medium", h === "Total" && "text-right")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr
                key={o.id}
                className={cn("cursor-pointer border-b border-border last:border-0 hover:bg-muted/60", selectedId === o.id && "bg-muted")}
                onClick={() => onSelect(o.id)}
              >
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(o.id);
                    }}
                    className="font-medium text-cocoa underline-offset-2 hover:underline"
                  >
                    {o.orderNumber}
                  </button>
                </td>
                <td className="px-3 py-3 text-muted-foreground tabular-nums">{o.kotNumber}</td>
                <td className="px-3 py-3 font-medium">{o.tableLabel}</td>
                <td className="max-w-56 truncate px-3 py-3">{itemsSummary(o)}</td>
                <td className="px-3 py-3 text-right font-medium tabular-nums">{formatMoney(o.total)}</td>
                <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(o.createdAt)}</td>
                <td className="px-3 py-3">
                  <StatusBadge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</StatusBadge>
                </td>
                <td className="px-3 py-3">
                  <StatusBadge tone={PAYMENT_STATUS[o.paymentStatus].tone}>{PAYMENT_STATUS[o.paymentStatus].label}</StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {orders.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              onClick={() => onSelect(o.id)}
              className={cn("flex w-full flex-col gap-2 rounded-lg border border-border bg-card p-3 text-left", selectedId === o.id && "border-cocoa")}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-cocoa">{o.orderNumber}</span>
                <span className="font-medium tabular-nums">{formatMoney(o.total)}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Table {o.tableLabel} · {o.kotNumber} · {formatDateTime(o.createdAt)}
              </p>
              <p className="truncate text-sm">{itemsSummary(o)}</p>
              <div className="flex flex-wrap gap-2">
                <StatusBadge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</StatusBadge>
                <StatusBadge tone={PAYMENT_STATUS[o.paymentStatus].tone}>{PAYMENT_STATUS[o.paymentStatus].label}</StatusBadge>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
