"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Loader2, QrCode, Store } from "lucide-react";
import { useActionState } from "react";
import { placeOrder } from "@/app/r/[restaurantSlug]/checkout/actions";
import { cartActions, useTableSession } from "@/lib/cart-store";
import { computeTotals } from "@/lib/pricing";
import type { PaymentMethod, PlaceOrderResult, Restaurant } from "@/lib/types";
import { cn, formatMoney, PAYMENT_LABELS } from "@/lib/utils";
import { EmptyState, ErrorState } from "./states";

const PAYMENT_ICONS = { "pay-at-counter": Store, cash: Banknote, upi: QrCode } as const;
const PAYMENT_HINTS: Record<PaymentMethod, string> = {
  "pay-at-counter": "Settle up at the counter when you leave.",
  cash: "Your server will bring the bill to your table.",
  upi: "Staff will confirm your UPI payment before it's marked paid.",
};

const field =
  "min-h-12 w-full rounded-lg bg-soft-white px-4 text-base ring-1 ring-border outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring";

export function CheckoutForm({ restaurant }: { restaurant: Restaurant }) {
  const router = useRouter();
  const { table, restaurantSlug, lines, subtotal, itemCount } = useTableSession();
  const { taxLines, total } = computeTotals(subtotal, restaurant.taxes);
  const money = (n: number) => formatMoney(n, restaurant.currency, restaurant.locale);

  const [result, formAction, pending] = useActionState<PlaceOrderResult | null, FormData>(async (_prev, fd) => {
    const res = await placeOrder({
      restaurantSlug: restaurant.slug,
      tableToken: table?.token ?? "",
      customerName: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? "") || undefined,
      notes: String(fd.get("notes") ?? "") || undefined,
      paymentMethod: String(fd.get("payment") ?? "") as PaymentMethod,
      lines: lines.map((l) => ({ dishId: l.dishId, quantity: l.quantity, selection: l.selection, instructions: l.instructions })),
    });
    if (res.ok) {
      cartActions.clear();
      router.push(`/r/${restaurant.slug}/order/${res.orderId}`);
    }
    return res;
  }, null);

  if (lines.length === 0 && !pending) {
    return (
      <EmptyState
        title="Nothing to check out yet"
        description="Add a few dishes from the menu first."
        action={{ href: `/r/${restaurant.slug}/menu`, label: "Back to the menu" }}
      />
    );
  }

  if (!table || restaurantSlug !== restaurant.slug) {
    return (
      <ErrorState
        title="We don't know your table yet"
        description="Scan the QR code on your table so the kitchen knows where to bring your food."
      />
    );
  }

  return (
    <form action={formAction} className="grid gap-8 md:grid-cols-[1fr_380px] md:items-start">
      <div className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 font-serif text-2xl text-foreground">Who&apos;s this for?</legend>
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-sm font-medium">
              Your name
            </label>
            <input id="name" name="name" required maxLength={60} autoComplete="given-name" placeholder="So we can call you" className={field} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email for a receipt <span className="text-muted-foreground">(optional)</span>
            </label>
            <input id="email" name="email" type="email" maxLength={120} autoComplete="email" inputMode="email" className={field} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="notes" className="text-sm font-medium">
              Anything else for the kitchen? <span className="text-muted-foreground">(optional)</span>
            </label>
            <textarea id="notes" name="notes" maxLength={280} rows={3} className={cn(field, "resize-none py-3 leading-relaxed")} />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-4 font-serif text-2xl text-foreground">How would you like to pay?</legend>
          {restaurant.acceptedPaymentMethods.map((method, i) => {
            const Icon = PAYMENT_ICONS[method];
            return (
              <label
                key={method}
                className="flex min-h-16 cursor-pointer items-center gap-4 rounded-lg bg-soft-white p-4 ring-1 ring-border transition has-[:checked]:ring-2 has-[:checked]:ring-primary has-[:focus-visible]:ring-ring"
              >
                <input type="radio" name="payment" value={method} defaultChecked={i === 0} required className="size-5 accent-[var(--cocoa)]" />
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blush/50 text-cocoa">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="flex flex-col">
                  <span className="font-medium text-foreground">{PAYMENT_LABELS[method]}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{PAYMENT_HINTS[method]}</span>
                </span>
              </label>
            );
          })}
          <p className="text-sm leading-relaxed text-muted-foreground">No payment is taken on this page.</p>
        </fieldset>
      </div>

      <aside className="flex flex-col gap-4 rounded-xl bg-card p-5 ring-1 ring-border md:sticky md:top-24">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl">Order summary</h2>
          <span className="text-sm text-muted-foreground">Table {table.label}</span>
        </div>
        <ul className="flex flex-col gap-3 text-sm">
          {lines.map((l) => (
            <li key={l.lineId} className="flex justify-between gap-3">
              <span className="min-w-0">
                <span className="font-medium">
                  {l.quantity} × {l.name}
                </span>
                {l.selectionLabels.length > 0 && (
                  <span className="block truncate text-muted-foreground">{l.selectionLabels.join(" · ")}</span>
                )}
              </span>
              <span className="shrink-0 tabular-nums">{money(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal · {itemCount} items</dt>
            <dd className="tabular-nums">{money(subtotal)}</dd>
          </div>
          {taxLines.map((t) => (
            <div key={t.id} className="flex justify-between">
              <dt className="text-muted-foreground">{t.label}</dt>
              <dd className="tabular-nums">{money(t.amount)}</dd>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between">
            <dt className="font-serif text-lg">Total</dt>
            <dd className="font-serif text-2xl tabular-nums">{money(total)}</dd>
          </div>
        </dl>

        {result && !result.ok && (
          <div
            role="alert"
            className={cn(
              "rounded-lg p-3 text-sm leading-relaxed",
              result.code === "ordering-unavailable" ? "bg-honey/20 text-foreground" : "bg-terracotta/15 text-foreground",
            )}
          >
            {result.message}
            {result.code === "ordering-unavailable" && (
              <Link href={`/r/${restaurant.slug}/order/sample`} className="mt-2 block font-medium text-cocoa underline underline-offset-4">
                Preview the order tracking screen
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-primary px-6 text-lg font-medium text-primary-foreground shadow-plate transition hover:bg-primary/90 disabled:opacity-70"
        >
          {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
          {pending ? "Sending to kitchen…" : `Place order · ${money(total)}`}
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">Final prices are confirmed by the restaurant.</p>
      </aside>
    </form>
  );
}
