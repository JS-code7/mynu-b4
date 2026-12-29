import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { Order, Restaurant } from "@/lib/types";
import { formatMoney, PAYMENT_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/utils";
import { SampleDataNotice } from "./states";

export function OrderConfirmation({ order, restaurant }: { order: Order; restaurant: Restaurant }) {
  const money = (n: number) => formatMoney(n, restaurant.currency, restaurant.locale);

  return (
    <div className="flex flex-col gap-8">
      {order.isSample && (
        <SampleDataNotice>This is a sample order for previewing the screen. It was not sent to any kitchen.</SampleDataNotice>
      )}

      <div className="flex flex-col items-center gap-5 text-center">
        <Image
          src="/images/order-confirmed.png"
          alt=""
          width={220}
          height={220}
          priority
          className="size-44 animate-rise rounded-full object-cover shadow-plate md:size-52"
        />
        <div className="flex flex-col gap-2 animate-rise [animation-delay:100ms]">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa">Order {order.orderNumber}</p>
          <h1 className="text-balance font-serif text-4xl leading-tight text-foreground md:text-5xl">
            Thank you, {order.customerName}.
          </h1>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            The kitchen has your order for Table {order.tableLabel}.
          </p>
        </div>
        {order.estimatedPrepMinutes && (
          <p className="inline-flex items-center gap-2 rounded-full bg-honey/25 px-4 py-2 font-medium text-foreground">
            <Clock className="size-4" aria-hidden />
            Ready in about {order.estimatedPrepMinutes} minutes
          </p>
        )}
      </div>

      <section aria-labelledby="summary-heading" className="flex flex-col gap-4 rounded-xl bg-card p-5 ring-1 ring-border">
        <h2 id="summary-heading" className="font-serif text-2xl">
          Your order
        </h2>
        <ul className="flex flex-col gap-3 text-sm">
          {order.lines.map((l, i) => (
            <li key={`${l.dishId}-${i}`} className="flex justify-between gap-3">
              <span>
                <span className="font-medium">
                  {l.quantity} × {l.name}
                </span>
                {l.selectionLabels.length > 0 && <span className="block text-muted-foreground">{l.selectionLabels.join(" · ")}</span>}
              </span>
              <span className="shrink-0 tabular-nums">{money(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="tabular-nums">{money(order.subtotal)}</dd>
          </div>
          {order.taxes.map((t) => (
            <div key={t.id} className="flex justify-between">
              <dt className="text-muted-foreground">{t.label}</dt>
              <dd className="tabular-nums">{money(t.amount)}</dd>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between">
            <dt className="font-serif text-lg">Total</dt>
            <dd className="font-serif text-2xl tabular-nums">{money(order.total)}</dd>
          </div>
          <div className="mt-2 flex justify-between border-t border-border pt-3">
            <dt className="text-muted-foreground">Payment</dt>
            <dd className="text-right">
              {PAYMENT_LABELS[order.paymentMethod]} · <span className="font-medium">{PAYMENT_STATUS_LABELS[order.paymentStatus]}</span>
            </dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/r/${restaurant.slug}/order/${order.id}/track`}
          className="inline-flex min-h-14 flex-1 items-center justify-center rounded-full bg-primary px-6 text-lg font-medium text-primary-foreground shadow-plate transition hover:bg-primary/90"
        >
          Track my order
        </Link>
        <Link
          href={`/r/${restaurant.slug}/menu`}
          className="inline-flex min-h-14 flex-1 items-center justify-center rounded-full bg-soft-white px-6 font-medium text-foreground ring-1 ring-border transition hover:bg-blush/40"
        >
          Order something else
        </Link>
      </div>
    </div>
  );
}
