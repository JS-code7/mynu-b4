"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTableSession } from "@/lib/cart-store";
import { computeTotals } from "@/lib/pricing";
import type { TaxRule } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { CartItem } from "./cart-item";
import { EmptyState } from "./states";

interface CartContentsProps {
  restaurantSlug: string;
  currency: string;
  locale: string;
  taxes: TaxRule[];
  className?: string;
}

/** The cart list, totals and checkout action. Used by the drawer and the cart page. */
export function CartContents({ restaurantSlug, currency, locale, taxes, className }: CartContentsProps) {
  const { lines, subtotal, itemCount } = useTableSession();
  const { taxLines, total } = computeTotals(subtotal, taxes);
  const money = (n: number) => formatMoney(n, currency, locale);

  if (lines.length === 0) {
    return (
      <EmptyState
        title="Your table is waiting"
        description="Nothing in your cart yet. Pick something from the menu and it will appear here."
        action={{ href: `/r/${restaurantSlug}/menu`, label: "Browse the menu" }}
        className={className}
      />
    );
  }

  return (
    <div className={cn("flex flex-col", className)}>
      <ul className="divide-y divide-border">
        {lines.map((line) => (
          <CartItem key={line.lineId} line={line} currency={currency} locale={locale} />
        ))}
      </ul>

      <dl className="mt-4 flex flex-col gap-2 rounded-lg bg-muted p-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">
            Subtotal · {itemCount} {itemCount === 1 ? "item" : "items"}
          </dt>
          <dd className="font-medium tabular-nums">{money(subtotal)}</dd>
        </div>
        {taxLines.map((t) => (
          <div key={t.id} className="flex justify-between">
            <dt className="text-muted-foreground">{t.label}</dt>
            <dd className="tabular-nums">{money(t.amount)}</dd>
          </div>
        ))}
        <div className="mt-2 flex items-baseline justify-between border-t border-border pt-3">
          <dt className="font-serif text-lg text-foreground">Total</dt>
          <dd className="font-serif text-2xl tabular-nums text-foreground">{money(total)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Prices are confirmed by the restaurant when you place your order.
      </p>

      <Link
        href={`/r/${restaurantSlug}/checkout`}
        className="group mt-5 inline-flex min-h-14 items-center justify-between rounded-full bg-primary pl-6 pr-2 text-lg font-medium text-primary-foreground shadow-plate transition hover:bg-primary/90"
      >
        Checkout
        <span className="flex items-center gap-3">
          <span className="tabular-nums">{money(total)}</span>
          <span className="flex size-10 items-center justify-center rounded-full bg-honey text-ink">
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </span>
      </Link>
    </div>
  );
}

interface CartDrawerProps extends CartContentsProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose, ...props }: CartDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="cart-drawer-title"
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-background p-0 text-foreground shadow-2xl open:animate-drawer"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id="cart-drawer-title" className="font-serif text-2xl">
            Your order
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="inline-flex size-11 items-center justify-center rounded-full bg-soft-white text-cocoa ring-1 ring-border transition hover:bg-blush/40"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <CartContents {...props} />
        </div>
      </div>
    </dialog>
  );
}
