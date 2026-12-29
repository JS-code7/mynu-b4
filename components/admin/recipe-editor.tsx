"use client";

import { Plus, Trash2 } from "lucide-react";
import type { Ingredient, RecipeLine } from "@/lib/admin/types";
import { formatMoney } from "@/lib/utils";
import { Button } from "./button";
import { inputClass } from "./fields";

interface RecipeEditorProps {
  idPrefix: string;
  lines: RecipeLine[];
  ingredients: Ingredient[];
  onChange: (lines: RecipeLine[]) => void;
}

/** Maps a dish to the stock it consumes per portion. Quantities are in each ingredient's own unit. */
export function RecipeEditor({ idPrefix, lines, ingredients, onChange }: RecipeEditorProps) {
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const unused = ingredients.filter((i) => !lines.some((l) => l.ingredientId === i.id));
  const costPerPortion = lines.reduce((sum, l) => sum + Math.round((byId.get(l.ingredientId)?.unitCost ?? 0) * l.quantity), 0);

  const update = (index: number, change: Partial<RecipeLine>) =>
    onChange(lines.map((l, i) => (i === index ? { ...l, ...change } : l)));

  return (
    <div className="flex flex-col gap-3">
      {lines.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
          No ingredients mapped. Stock will not be deducted when this dish is ordered.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {lines.map((line, i) => {
            const ing = byId.get(line.ingredientId);
            return (
              <li key={line.ingredientId} className="grid grid-cols-[minmax(0,1fr)_6.5rem_auto] items-center gap-2">
                <label htmlFor={`${idPrefix}-ing-${i}`} className="sr-only">
                  Ingredient
                </label>
                <select
                  id={`${idPrefix}-ing-${i}`}
                  value={line.ingredientId}
                  onChange={(e) => update(i, { ingredientId: e.target.value })}
                  className={inputClass}
                >
                  {[ing, ...unused].filter((x): x is Ingredient => Boolean(x)).map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <label htmlFor={`${idPrefix}-qty-${i}`} className="sr-only">
                    Quantity per portion
                  </label>
                  <input
                    id={`${idPrefix}-qty-${i}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.001"
                    value={line.quantity}
                    onChange={(e) => update(i, { quantity: Number(e.target.value) })}
                    className={`${inputClass} pr-9`}
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted-foreground">{ing?.unit}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onChange(lines.filter((_, idx) => idx !== i))}
                  aria-label={`Remove ${ing?.name ?? "ingredient"}`}
                  className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-terracotta/15 hover:text-terracotta-ink"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          size="sm"
          disabled={unused.length === 0}
          onClick={() => onChange([...lines, { ingredientId: unused[0].id, quantity: 0.1 }])}
        >
          <Plus className="size-4" aria-hidden /> Add ingredient
        </Button>
        {lines.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            Estimated ingredient cost per portion: <strong className="text-foreground tabular-nums">{formatMoney(costPerPortion)}</strong>
          </p>
        ) : null}
      </div>
    </div>
  );
}
