"use client";

import { AlarmClock, Check, CheckCheck, CircleAlert, Flame, Play, Utensils } from "lucide-react";
import { formatDuration, minutesBetween } from "@/lib/admin/format";
import type { KotItem, KotTicket } from "@/lib/admin/types";
import { cn, formatTime } from "@/lib/utils";
import { Button } from "./button";
import { StatusBadge } from "./status-badge";

interface KotCardProps {
  ticket: KotTicket;
  now: string;
  onAccept: (ticket: KotTicket) => void;
  onStart: (ticket: KotTicket) => void;
  onToggleItem: (ticket: KotTicket, item: KotItem) => void;
  onMarkReady: (ticket: KotTicket) => void;
  onServed: (ticket: KotTicket) => void;
}

export function getTimerState(ticket: KotTicket, now: string) {
  const elapsed = minutesBetween(ticket.createdAt, now);
  const over = elapsed - ticket.targetMinutes;
  const state = ticket.status === "ready" ? "done" : over > 0 ? "late" : elapsed >= ticket.targetMinutes * 0.75 ? "soon" : "ok";
  return { elapsed, over, state } as const;
}

export function KotCard({ ticket, now, onAccept, onStart, onToggleItem, onMarkReady, onServed }: KotCardProps) {
  const timer = getTimerState(ticket, now);
  const readyCount = ticket.items.filter((i) => i.ready).length;
  const canToggle = ticket.status === "preparing";

  return (
    <article
      aria-label={`${ticket.kotNumber}, table ${ticket.tableLabel}`}
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border-2 bg-card shadow-soft",
        timer.state === "late" ? "border-terracotta" : timer.state === "soon" ? "border-honey" : "border-border",
      )}
    >
      {timer.state === "late" ? (
        <p className="flex items-center gap-2 bg-terracotta-ink px-4 py-1.5 text-sm font-semibold text-soft-white">
          <AlarmClock className="size-4" aria-hidden /> Delayed by {formatDuration(timer.over)}
        </p>
      ) : timer.state === "soon" ? (
        <p className="flex items-center gap-2 bg-honey px-4 py-1.5 text-sm font-semibold text-ink">
          <AlarmClock className="size-4" aria-hidden /> Due in {formatDuration(Math.max(0, -timer.over))}
        </p>
      ) : null}

      <header className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground tabular-nums">
            {ticket.kotNumber} · Table
          </p>
          <p className="font-serif text-5xl leading-none whitespace-nowrap">{ticket.tableLabel}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {ticket.priority !== "normal" ? (
            <StatusBadge tone={ticket.priority === "rush" ? "danger" : "warning"} size="md">
              <Flame className="size-3.5" aria-hidden />
              {ticket.priority === "rush" ? "Rush" : "High"}
            </StatusBadge>
          ) : null}
          <p className={cn("text-2xl leading-none font-semibold whitespace-nowrap tabular-nums", timer.state === "late" && "text-terracotta-ink")}>
            {formatDuration(timer.elapsed)}
          </p>
          <p className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">Ordered {formatTime(ticket.createdAt)}</p>
        </div>
      </header>

      <ul className="mt-3 flex flex-col divide-y divide-border border-y border-border">
        {ticket.items.map((item) => (
          <li key={item.id} className={cn("flex items-start gap-3 px-4 py-3", item.ready && "bg-sage/10")}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink text-lg font-bold text-soft-white tabular-nums">{item.quantity}</span>
            <div className="min-w-0 flex-1">
              <p className={cn("text-lg leading-snug font-semibold", item.ready && "text-muted-foreground line-through")}>{item.name}</p>
              {item.modifiers.length > 0 ? <p className="text-sm text-muted-foreground">{item.modifiers.join(" · ")}</p> : null}
              {item.note ? (
                <p className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-terracotta-ink">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {item.note}
                </p>
              ) : null}
            </div>
            {canToggle ? (
              <button
                type="button"
                aria-pressed={item.ready}
                onClick={() => onToggleItem(ticket, item)}
                aria-label={item.ready ? `${item.name} is ready. Undo` : `Mark ${item.name} item ready`}
                title={item.ready ? "Ready — tap to undo" : "Mark item ready"}
                className={cn(
                  "flex size-12 shrink-0 items-center justify-center rounded-full border-2 transition",
                  item.ready ? "border-sage-ink bg-sage-ink text-soft-white" : "border-honey bg-card text-honey-ink hover:bg-honey/20",
                )}
              >
                <Check className="size-6" aria-hidden />
              </button>
            ) : item.ready ? (
              <StatusBadge tone="success">Ready</StatusBadge>
            ) : null}
          </li>
        ))}
      </ul>

      {ticket.instructions ? (
        <p className="mx-4 mt-3 flex items-start gap-2 rounded-lg bg-terracotta/15 px-3 py-2 text-sm font-medium text-terracotta-ink">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {ticket.instructions}
        </p>
      ) : null}

      <footer className="flex flex-col gap-2 p-4">
        {ticket.status === "preparing" ? (
          <p className="text-sm text-muted-foreground tabular-nums">
            {readyCount} of {ticket.items.length} items ready
          </p>
        ) : null}
        {ticket.status === "new" ? (
          <Button size="lg" variant="primary" onClick={() => onAccept(ticket)} className="min-h-14 text-lg">
            <Check className="size-5" aria-hidden /> Accept
          </Button>
        ) : null}
        {ticket.status === "accepted" ? (
          <Button size="lg" variant="primary" onClick={() => onStart(ticket)} className="min-h-14 text-lg">
            <Play className="size-5" aria-hidden /> Start
          </Button>
        ) : null}
        {ticket.status === "preparing" ? (
          <Button size="lg" variant="accent" onClick={() => onMarkReady(ticket)} className="min-h-14 text-lg">
            <CheckCheck className="size-5" aria-hidden /> Mark ticket ready
          </Button>
        ) : null}
        {ticket.status === "ready" ? (
          <Button size="lg" variant="primary" onClick={() => onServed(ticket)} className="min-h-14 text-lg">
            <Utensils className="size-5" aria-hidden /> Mark served
          </Button>
        ) : null}
      </footer>
    </article>
  );
}
