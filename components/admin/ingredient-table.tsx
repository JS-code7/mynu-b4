"use client";

import { CalendarClock, History, Pencil, SlidersHorizontal } from "lucide-react";
import { STOCK_STATUS, formatDate } from "@/lib/admin/format";
import { availableStock, daysUntilExpiry, formatQty, isExpiringSoon, stockLevel } from "@/lib/admin/stock";
import type { Ingredient } from "@/lib/admin/types";
import { cn, formatMoney } from "@/lib/utils";
import { Button } from "./button";
import { EmptyRow } from "./page-header";
import { StatusBadge } from "./status-badge";

interface IngredientTableProps {
  ingredients: Ingredient[];
  now: string;
  onEdit: (i: Ingredient) => void;
  onAdjust: (i: Ingredient) => void;
  onMovements: (i: Ingredient) => void;
}

function ExpiryInfo({ ingredient, now }: { ingredient: Ingredient; now: string }) {
  if (!ingredient.expiresOn) return <span className="text-muted-foreground">No expiry</span>;
  const days = daysUntilExpiry(ingredient.expiresOn, now);
  const soon = isExpiringSoon(ingredient, now);
  return (
    <span className={cn("inline-flex flex-col", soon && "font-medium text-terracotta-ink")}>
      <span className="inline-flex items-center gap-1">
        {soon ? <CalendarClock className="size-3.5" aria-hidden /> : null}
        {formatDate(ingredient.expiresOn)}
      </span>
      <span className="text-xs">
        {days !== null && days < 0 ? "Expired" : days === 0 ? "Expires today" : days !== null && days <= 3 ? `${days} day${days === 1 ? "" : "s"} left` : ""}
      </span>
    </span>
  );
}

function LevelBadge({ ingredient, now }: { ingredient: Ingredient; now: string }) {
  const level = stockLevel(ingredient);
  const expiring = isExpiringSoon(ingredient, now);
  return (
    <span className="flex flex-wrap gap-1.5">
      <StatusBadge tone={STOCK_STATUS[level].tone}>{STOCK_STATUS[level].label}</StatusBadge>
      {expiring ? <StatusBadge tone={STOCK_STATUS.expiring.tone}>{STOCK_STATUS.expiring.label}</StatusBadge> : null}
    </span>
  );
}

export function IngredientTable({ ingredients, now, onEdit, onAdjust, onMovements }: IngredientTableProps) {
  if (ingredients.length === 0) return <EmptyRow>No ingredients match these filters.</EmptyRow>;

  return (
    <>
      <div className="relative hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[68rem] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th scope="col" className="px-3 py-2.5 font-medium">Ingredient</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Current</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Reserved</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Available</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Minimum</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">Unit cost</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Supplier</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Expiry</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map((i) => {
              const avail = availableStock(i);
              const level = stockLevel(i);
              return (
                <tr key={i.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <th scope="row" className="px-3 py-3 font-medium">
                    {i.name}
                  </th>
                  <td className="px-3 py-3 text-right tabular-nums">{formatQty(i.currentStock, i.unit)}</td>
                  <td className="px-3 py-3 text-right text-muted-foreground tabular-nums">{formatQty(i.reservedStock, i.unit)}</td>
                  <td className={cn("px-3 py-3 text-right font-semibold tabular-nums", level !== "in-stock" && "text-terracotta-ink")}>{formatQty(avail, i.unit)}</td>
                  <td className="px-3 py-3 text-right text-muted-foreground tabular-nums">{formatQty(i.minThreshold, i.unit)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {formatMoney(i.unitCost)}/{i.unit}
                  </td>
                  <td className="px-3 py-3">{i.supplier}</td>
                  <td className="px-3 py-3">
                    <ExpiryInfo ingredient={i} now={now} />
                  </td>
                  <td className="px-3 py-3">
                    <LevelBadge ingredient={i} now={now} />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => onAdjust(i)} aria-label={`Adjust stock for ${i.name}`} title="Adjust stock">
                        <SlidersHorizontal className="size-4" aria-hidden />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onMovements(i)} aria-label={`View movements for ${i.name}`} title="Movements">
                        <History className="size-4" aria-hidden />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onEdit(i)} aria-label={`Edit ${i.name}`} title="Edit">
                        <Pencil className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-3 lg:hidden">
        {ingredients.map((i) => (
          <li key={i.id} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{i.name}</p>
                <p className="text-xs text-muted-foreground">
                  {i.supplier} · {formatMoney(i.unitCost)}/{i.unit}
                </p>
              </div>
              <LevelBadge ingredient={i} now={now} />
            </div>
            <dl className="grid grid-cols-3 gap-2 text-center text-sm">
              <Stat label="Current" value={formatQty(i.currentStock, i.unit)} />
              <Stat label="Reserved" value={formatQty(i.reservedStock, i.unit)} />
              <Stat label="Available" value={formatQty(availableStock(i), i.unit)} strong />
            </dl>
            <p className="text-xs text-muted-foreground">
              Minimum {formatQty(i.minThreshold, i.unit)} · <ExpiryInfo ingredient={i} now={now} />
            </p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => onAdjust(i)}>
                Adjust
              </Button>
              <Button size="sm" onClick={() => onMovements(i)}>
                Movements
              </Button>
              <Button size="sm" onClick={() => onEdit(i)}>
                Edit
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-lg bg-muted px-2 py-1.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("tabular-nums", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}
