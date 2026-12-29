"use client";

import { Users } from "lucide-react";
import { TABLE_STATUS } from "@/lib/admin/format";
import type { AdminTable, TableStatus } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { TableStatusIcon, tableSurface } from "./table-card";

interface TableFloorPlanProps {
  tables: AdminTable[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const widthFor = (capacity: number) => (capacity <= 2 ? "15%" : capacity <= 4 ? "17%" : "24%");

/** Short label that still fits inside the smallest (round) table. */
const planLabel = (label: string) => (label === "Needs cleaning" ? "Cleaning" : label);

export function TableFloorPlan({ tables, selectedId, onSelect }: TableFloorPlanProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-muted/60 [background-image:radial-gradient(color-mix(in_oklab,var(--cocoa)_14%,transparent)_1px,transparent_1px)] [background-size:20px_20px]">
        {tables.map((t) => {
          const status = TABLE_STATUS[t.status];
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              aria-pressed={selectedId === t.id}
              aria-label={`${t.label}, ${t.capacity} seats, ${status.label}`}
              style={{ left: `${t.position.x}%`, top: `${t.position.y}%`, width: widthFor(t.capacity) }}
              className={cn(
                "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-0.5 border-2 text-center transition",
                t.shape === "round" && "aspect-square rounded-full",
                t.shape === "square" && "aspect-square rounded-lg",
                t.shape === "booth" && "aspect-[2/1] rounded-2xl",
                tableSurface[t.status],
                selectedId === t.id && "ring-2 ring-cocoa ring-offset-2 ring-offset-background",
              )}
            >
              <span className="font-serif text-lg leading-none">{t.label}</span>
              <span className="flex items-center gap-1 text-[11px] leading-none text-muted-foreground">
                <Users className="size-3" aria-hidden />
                {t.capacity}
              </span>
              <span className="flex items-center gap-1 text-[11px] leading-none font-medium text-foreground">
                <TableStatusIcon status={t.status} className="size-3" />
                <span>{planLabel(status.label)}</span>
              </span>
            </button>
          );
        })}
      </div>
      <Legend />
    </div>
  );
}

export function Legend() {
  const statuses: TableStatus[] = ["available", "occupied", "reserved", "needs-cleaning"];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground" aria-label="Status legend">
      {statuses.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-3.5 rounded-sm border-2", tableSurface[s].split(" ").slice(0, 2).join(" "))} />
          {TABLE_STATUS[s].label}
        </li>
      ))}
    </ul>
  );
}
