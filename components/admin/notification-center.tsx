"use client";

import Link from "next/link";
import { Bell, Boxes, ChefHat, CreditCard, ReceiptText, Armchair } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatDateTime } from "@/lib/admin/format";
import type { AdminNotification } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

const ICONS = { order: ReceiptText, kitchen: ChefHat, stock: Boxes, payment: CreditCard, table: Armchair } as const;

interface NotificationCenterProps {
  notifications: AdminNotification[];
  onMarkAllRead?: () => void;
}

export function NotificationCenter({ notifications: initial, onMarkAllRead }: NotificationCenterProps) {
  const [items, setItems] = useState(initial);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        className="relative flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-muted"
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-terracotta-ink text-[11px] font-semibold text-soft-white">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-lg border border-border bg-card shadow-plate animate-rise"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-serif text-lg">Notifications</h2>
            <button
              type="button"
              disabled={unread === 0}
              onClick={() => {
                setItems((list) => list.map((n) => ({ ...n, read: true })));
                onMarkAllRead?.();
              }}
              className="text-sm font-medium text-cocoa underline-offset-2 hover:underline disabled:text-muted-foreground disabled:no-underline"
            >
              Mark all read
            </button>
          </div>
          <ul className="max-h-96 divide-y divide-border overflow-y-auto">
            {items.length === 0 ? (
              <li className="px-4 py-8 text-center text-sm text-muted-foreground">You&apos;re all caught up.</li>
            ) : (
              items.map((n) => {
                const Icon = ICONS[n.kind];
                const content = (
                  <>
                    <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", n.read ? "bg-muted text-muted-foreground" : "bg-honey/25 text-honey-ink")}>
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-sm", n.read ? "text-foreground" : "font-semibold text-foreground")}>{n.title}</span>
                      <span className="block text-sm text-muted-foreground">{n.body}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{formatDateTime(n.at)}</span>
                    </span>
                  </>
                );
                return (
                  <li key={n.id}>
                    {n.href ? (
                      <Link href={n.href} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-3 hover:bg-muted">
                        {content}
                      </Link>
                    ) : (
                      <div className="flex gap-3 px-4 py-3">{content}</div>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
