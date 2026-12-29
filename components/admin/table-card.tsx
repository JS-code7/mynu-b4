import { Brush, Clock, Sparkles, Users } from "lucide-react";
import { TABLE_STATUS, formatDuration, minutesBetween } from "@/lib/admin/format";
import type { AdminTable, TableStatus } from "@/lib/admin/types";
import { cn, formatMoney } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

export const tableSurface: Record<TableStatus, string> = {
  available: "border-sage bg-sage/15 hover:bg-sage/25",
  occupied: "border-honey bg-honey/20 hover:bg-honey/30",
  reserved: "border-dashed border-cocoa/60 bg-cocoa/5 hover:bg-cocoa/10",
  "needs-cleaning": "border-terracotta bg-terracotta/15 hover:bg-terracotta/25",
};

export function TableStatusIcon({ status, className }: { status: TableStatus; className?: string }) {
  const Icon = { available: Sparkles, occupied: Users, reserved: Clock, "needs-cleaning": Brush }[status];
  return <Icon className={className} aria-hidden />;
}

interface TableCardProps {
  table: AdminTable;
  now: string;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function TableCard({ table, now, selected, onSelect }: TableCardProps) {
  const status = TABLE_STATUS[table.status];
  return (
    <button
      type="button"
      onClick={() => onSelect(table.id)}
      aria-pressed={selected}
      className={cn(
        "flex w-full flex-col gap-2 rounded-lg border-2 p-3 text-left transition",
        tableSurface[table.status],
        selected && "ring-2 ring-cocoa ring-offset-2 ring-offset-background",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-serif text-xl">{table.label}</span>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Users className="size-3.5" aria-hidden /> {table.capacity} seats · {table.zone}
      </p>
      {table.session ? (
        <p className="text-xs text-foreground tabular-nums">
          {formatDuration(minutesBetween(table.session.startedAt, now))} · {formatMoney(table.session.billAmount)}
        </p>
      ) : null}
      {table.reservation ? <p className="text-xs text-foreground">{table.reservation.name} · {table.reservation.guests} guests</p> : null}
    </button>
  );
}
