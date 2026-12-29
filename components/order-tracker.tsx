"use client";

import { BellRing, ChefHat, CircleCheck, HandPlatter, ReceiptText } from "lucide-react";
import { useOrderUpdates } from "@/hooks/use-order-updates";
import type { Order, OrderStatus } from "@/lib/types";
import { cn, formatTime } from "@/lib/utils";

const STEPS: { status: OrderStatus; label: string; hint: string; icon: typeof ReceiptText }[] = [
  { status: "received", label: "Order received", hint: "Your order reached the restaurant.", icon: ReceiptText },
  { status: "accepted", label: "Accepted", hint: "The kitchen has confirmed it.", icon: CircleCheck },
  { status: "preparing", label: "Preparing", hint: "Your food is being cooked.", icon: ChefHat },
  { status: "ready", label: "Ready", hint: "Plated and on its way.", icon: BellRing },
  { status: "served", label: "Served", hint: "Enjoy your meal.", icon: HandPlatter },
];

export function OrderTracker({ initialOrder, locale }: { initialOrder: Order; locale: string }) {
  const order = useOrderUpdates(initialOrder);
  const currentIndex = STEPS.findIndex((s) => s.status === order.status);

  return (
    <section aria-labelledby="tracker-heading" className="flex flex-col gap-5">
      <h2 id="tracker-heading" className="font-serif text-2xl text-foreground">
        Where&apos;s my food?
      </h2>
      <ol className="flex flex-col">
        {STEPS.map((step, i) => {
          const done = i < currentIndex;
          const current = i === currentIndex;
          const event = order.history.find((h) => h.status === step.status);
          const Icon = step.icon;
          return (
            <li key={step.status} aria-current={current ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={cn("absolute left-5 top-11 h-[calc(100%-2.75rem)] w-0.5 -translate-x-1/2", done ? "bg-cocoa" : "bg-border")}
                />
              )}
              <span
                className={cn(
                  "relative flex size-10 shrink-0 items-center justify-center rounded-full ring-1 transition",
                  done && "bg-cocoa text-soft-white ring-cocoa",
                  current && "bg-honey text-ink ring-honey shadow-plate",
                  !done && !current && "bg-soft-white text-muted-foreground ring-border",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {current && <span className="absolute inset-0 animate-ping rounded-full bg-honey/40 [animation-duration:2.4s]" />}
              </span>
              <div className="flex flex-1 flex-col pt-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className={cn("font-medium", !done && !current ? "text-muted-foreground" : "text-foreground")}>
                    {step.label}
                    <span className="sr-only">{done ? " (complete)" : current ? " (current)" : " (upcoming)"}</span>
                  </span>
                  {event && <time className="text-sm tabular-nums text-muted-foreground" dateTime={event.at}>{formatTime(event.at, locale)}</time>}
                </div>
                {(current || done) && <span className="text-sm leading-relaxed text-muted-foreground">{step.hint}</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
