"use client";

import { AlarmClock, BellRing, ChefHat, CircleCheck, Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { SAMPLE_NOW } from "@/lib/admin/fixtures/operations";
import type { KitchenActions } from "@/lib/admin/handlers";
import type { KotItem, KotStatus, KotTicket } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Toggle } from "./fields";
import { KotCard, getTimerState } from "./kot-card";
import { UNSAVED_NOTICE, useToast } from "./toast";

interface KitchenBoardProps {
  initialTickets: KotTicket[];
  /** Reference clock. Leave `liveClock` off for fixtures so elapsed times stay stable. */
  now?: string;
  liveClock?: boolean;
  actions?: KitchenActions;
}

const COLUMNS: { key: "new" | "preparing" | "ready"; title: string; statuses: KotStatus[]; icon: typeof ChefHat; accent: string; empty: string }[] = [
  { key: "new", title: "New orders", statuses: ["new", "accepted"], icon: BellRing, accent: "bg-cocoa text-soft-white", empty: "No new tickets. Waiting for orders." },
  { key: "preparing", title: "Preparing", statuses: ["preparing"], icon: ChefHat, accent: "bg-honey text-ink", empty: "Nothing on the line right now." },
  { key: "ready", title: "Ready", statuses: ["ready"], icon: CircleCheck, accent: "bg-sage-ink text-soft-white", empty: "No tickets waiting to be served." },
];

function playChime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      osc.start(start);
      osc.stop(start + 0.18);
    });
    window.setTimeout(() => void ctx.close(), 800);
  } catch {
    // Audio can be blocked by the browser until the user interacts with the page.
  }
}

export function KitchenBoard({ initialTickets, now: nowProp = SAMPLE_NOW, liveClock = false, actions = {} }: KitchenBoardProps) {
  const { notify } = useToast();
  const [tickets, setTickets] = useState(initialTickets);
  const [now, setNow] = useState(nowProp);
  const [sound, setSound] = useState(false);
  const knownIds = useRef(new Set(initialTickets.map((t) => t.id)));

  useEffect(() => {
    if (!liveClock) return;
    const id = window.setInterval(() => setNow(new Date().toISOString()), 30000);
    return () => window.clearInterval(id);
  }, [liveClock]);

  // Chime when a ticket appears that was not on the board before (e.g. from a realtime feed).
  useEffect(() => {
    const fresh = tickets.filter((t) => !knownIds.current.has(t.id));
    fresh.forEach((t) => knownIds.current.add(t.id));
    if (fresh.length && sound) playChime();
  }, [tickets, sound]);

  const move = (ticket: KotTicket, status: KotStatus) => {
    setTickets((list) =>
      list.map((t) =>
        t.id === ticket.id
          ? { ...t, status, items: status === "ready" ? t.items.map((i) => ({ ...i, ready: true })) : t.items }
          : t,
      ),
    );
    void actions.updateTicketStatus?.(ticket.id, status);
    notify(UNSAVED_NOTICE);
  };

  const toggleItem = (ticket: KotTicket, item: KotItem) => {
    setTickets((list) =>
      list.map((t) => (t.id === ticket.id ? { ...t, items: t.items.map((i) => (i.id === item.id ? { ...i, ready: !i.ready } : i)) } : t)),
    );
    void actions.setItemReady?.(ticket.id, item.id, !item.ready);
  };

  const active = tickets.filter((t) => t.status !== "served");
  const delayed = useMemo(() => active.filter((t) => getTimerState(t, now).state === "late").length, [active, now]);
  const servedCount = tickets.length - active.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <p>
            <strong className="text-lg tabular-nums">{active.length}</strong> <span className="text-muted-foreground">open tickets</span>
          </p>
          <p className={cn("flex items-center gap-1.5", delayed > 0 ? "font-semibold text-terracotta-ink" : "text-muted-foreground")}>
            <AlarmClock className="size-4" aria-hidden />
            <span className="tabular-nums">{delayed}</span> delayed
          </p>
          <p className="text-muted-foreground tabular-nums">{servedCount} served this session</p>
        </div>
        <div className="flex items-center gap-3">
          <Button size="sm" onClick={playChime} aria-label="Play test sound">
            Test sound
          </Button>
          <div className="flex items-center gap-2 text-sm">
            {sound ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
            <span id="sound-label">New order sound</span>
            <Toggle checked={sound} onChange={setSound} label="New order sound" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = active.filter((t) => col.statuses.includes(t.status));
          const Icon = col.icon;
          return (
            <section key={col.key} aria-labelledby={`col-${col.key}`} className="flex min-w-0 flex-col gap-3 rounded-lg bg-muted/60 p-3">
              <h2 id={`col-${col.key}`} className={cn("flex items-center justify-between rounded-lg px-4 py-3 text-lg font-semibold uppercase tracking-wide", col.accent)}>
                <span className="flex items-center gap-2">
                  <Icon className="size-5" aria-hidden /> {col.title}
                </span>
                <span className="rounded-full bg-soft-white/25 px-3 text-xl tabular-nums">{list.length}</span>
              </h2>
              {list.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">{col.empty}</p>
              ) : (
                list.map((t) => (
                  <KotCard
                    key={t.id}
                    ticket={t}
                    now={now}
                    onAccept={(x) => move(x, "accepted")}
                    onStart={(x) => move(x, "preparing")}
                    onToggleItem={toggleItem}
                    onMarkReady={(x) => move(x, "ready")}
                    onServed={(x) => move(x, "served")}
                  />
                ))
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
