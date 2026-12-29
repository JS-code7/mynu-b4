import Image from "next/image";
import { Box, EyeOff, Pencil } from "lucide-react";
import type { AdminMenuItem } from "@/lib/admin/types";
import { cn, formatMoney } from "@/lib/utils";
import { DietaryMarker } from "../dietary-marker";
import { Button } from "./button";
import { Toggle } from "./fields";
import { StatusBadge } from "./status-badge";

interface MenuItemCardProps {
  item: AdminMenuItem;
  categoryLabel: string;
  onEdit: (item: AdminMenuItem) => void;
  onToggleAvailability: (item: AdminMenuItem, available: boolean) => void;
  onDeactivate: (item: AdminMenuItem) => void;
}

export function MenuItemCard({ item, categoryLabel, onEdit, onToggleAvailability, onDeactivate }: MenuItemCardProps) {
  return (
    <article className={cn("flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft", !item.isActive && "opacity-60")}>
      <div className="relative aspect-[16/10] bg-muted">
        <Image src={item.imageUrl} alt={item.name} fill sizes="(min-width: 1536px) 20vw, (min-width: 768px) 30vw, 90vw" className="object-cover" />
        <div className="absolute top-2 left-2 flex gap-1.5">
          {item.hasGlb ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-medium text-soft-white">
              <Box className="size-3.5" aria-hidden /> 3D{item.hasUsdz ? " + iOS AR" : ""}
            </span>
          ) : null}
        </div>
        {!item.isActive ? (
          <span className="absolute top-2 right-2">
            <StatusBadge tone="neutral">Inactive</StatusBadge>
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 font-serif text-lg leading-tight">
              <DietaryMarker type={item.dietary} />
              <span className="truncate">{item.name}</span>
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {categoryLabel} · {item.prepTimeMinutes} min
            </p>
          </div>
          <p className="font-medium tabular-nums">{formatMoney(item.price)}</p>
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>

        {item.allergens === null ? <StatusBadge tone="warning">Allergens not declared</StatusBadge> : null}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-2 text-sm">
            <Toggle checked={item.isAvailable} label={`${item.name} available`} onChange={(v) => onToggleAvailability(item, v)} />
            <span className={item.isAvailable ? "text-sage-ink" : "text-terracotta-ink"}>{item.isAvailable ? "Available" : "Sold out"}</span>
          </div>
          <div className="flex gap-1.5">
            <Button size="sm" onClick={() => onEdit(item)} aria-label={`Edit ${item.name}`}>
              <Pencil className="size-4" aria-hidden /> Edit
            </Button>
            {item.isActive ? (
              <Button size="sm" variant="ghost" onClick={() => onDeactivate(item)} aria-label={`Deactivate ${item.name}`} title="Deactivate">
                <EyeOff className="size-4" aria-hidden />
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
