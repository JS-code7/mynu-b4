"use client";

import { BookOpenText, Plus, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { SAMPLE_NOW } from "@/lib/admin/fixtures/operations";
import { formatDateTime } from "@/lib/admin/format";
import type { InventoryActions } from "@/lib/admin/handlers";
import { formatQty, isExpiringSoon, round, stockLevel } from "@/lib/admin/stock";
import type { AdminMenuItem, Ingredient, IngredientInput, MovementType, RecipeLine, StockAdjustmentInput, StockMovement } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { inputClass } from "./fields";
import { IngredientEditorModal } from "./ingredient-editor-modal";
import { IngredientTable } from "./ingredient-table";
import { Drawer, Modal } from "./modal";
import { Card } from "./page-header";
import { RecipeEditor } from "./recipe-editor";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import { UNSAVED_NOTICE, useToast } from "./toast";

type Filter = "all" | "attention" | "expiring" | "in-stock";

interface InventoryWorkspaceProps {
  initialIngredients: Ingredient[];
  initialMovements: StockMovement[];
  dishes: AdminMenuItem[];
  now?: string;
  actions?: InventoryActions;
}

const MOVEMENT_LABEL: Record<MovementType, string> = {
  purchase: "Purchase",
  consumption: "Consumed",
  waste: "Waste",
  adjustment: "Adjustment",
};

export function InventoryWorkspace({ initialIngredients, initialMovements, dishes, now = SAMPLE_NOW, actions = {} }: InventoryWorkspaceProps) {
  const { notify } = useToast();
  const [ingredients, setIngredients] = useState(initialIngredients);
  const [movements, setMovements] = useState(initialMovements);
  const [recipes, setRecipes] = useState<Record<string, RecipeLine[]>>(() => Object.fromEntries(dishes.map((d) => [d.id, d.recipe])));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<{ ingredient: Ingredient | null } | null>(null);
  const [adjusting, setAdjusting] = useState<{ ingredient: Ingredient; type: MovementType } | null>(null);
  const [picking, setPicking] = useState<MovementType | null>(null);
  const [pickedId, setPickedId] = useState("");
  const [viewing, setViewing] = useState<Ingredient | null>(null);
  const [recipeOpen, setRecipeOpen] = useState(false);
  const [recipeDishId, setRecipeDishId] = useState(dishes[0]?.id ?? "");

  const saved = () => notify(UNSAVED_NOTICE);

  const counts = useMemo(
    () => ({
      all: ingredients.length,
      attention: ingredients.filter((i) => stockLevel(i) !== "in-stock").length,
      expiring: ingredients.filter((i) => isExpiringSoon(i, now)).length,
      "in-stock": ingredients.filter((i) => stockLevel(i) === "in-stock").length,
    }),
    [ingredients, now],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ingredients
      .filter((i) => !q || i.name.toLowerCase().includes(q) || i.supplier.toLowerCase().includes(q))
      .filter((i) => {
        if (filter === "attention") return stockLevel(i) !== "in-stock";
        if (filter === "expiring") return isExpiringSoon(i, now);
        if (filter === "in-stock") return stockLevel(i) === "in-stock";
        return true;
      })
      .sort((a, b) => {
        const rank = { out: 0, critical: 1, low: 2, "in-stock": 3 } as const;
        return rank[stockLevel(a)] - rank[stockLevel(b)] || a.name.localeCompare(b.name);
      });
  }, [ingredients, query, filter, now]);

  const adjust = (input: StockAdjustmentInput) => {
    setIngredients((list) =>
      list.map((i) =>
        i.id === input.ingredientId
          ? {
              ...i,
              currentStock: Math.max(0, round(i.currentStock + input.quantity)),
              ...(input.type === "purchase" ? { unitCost: input.unitCost ?? i.unitCost, supplier: input.supplier || i.supplier, expiresOn: input.expiresOn ?? i.expiresOn } : {}),
            }
          : i,
      ),
    );
    setMovements((list) => [
      { id: `mv-local-${list.length + 1}`, ingredientId: input.ingredientId, type: input.type, quantity: input.quantity, reason: input.reason, at: now, by: "You" },
      ...list,
    ]);
    void actions.adjustStock?.(input);
    saved();
  };

  const saveIngredient = (input: IngredientInput) => {
    if (input.id) {
      setIngredients((list) => list.map((i) => (i.id === input.id ? { ...i, name: input.name, category: input.category, minThreshold: input.minThreshold, unitCost: input.unitCost, supplier: input.supplier, expiresOn: input.expiresOn } : i)));
    } else {
      setIngredients((list) => [
        ...list,
        { id: `ing-new-${list.length + 1}`, name: input.name, category: input.category, unit: input.unit, currentStock: input.currentStock, reservedStock: 0, minThreshold: input.minThreshold, unitCost: input.unitCost, supplier: input.supplier, expiresOn: input.expiresOn },
      ]);
    }
    void actions.saveIngredient?.(input);
    saved();
  };

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "attention", label: "Low or out" },
    { key: "expiring", label: "Expiring soon" },
    { key: "in-stock", label: "In stock" },
  ];

  const recipeDish = dishes.find((d) => d.id === recipeDishId);
  const ingredientMovements = viewing ? movements.filter((m) => m.ingredientId === viewing.id) : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Filter stock" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition",
                  filter === f.key ? "border-cocoa bg-cocoa text-primary-foreground" : "border-border bg-card hover:bg-muted",
                )}
              >
                {f.label}
                <span className={cn("rounded-full px-1.5 text-xs tabular-nums", filter === f.key ? "bg-soft-white/20" : "bg-muted text-muted-foreground")}>{counts[f.key]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 flex-1 sm:flex-none">
            <label htmlFor="inv-search" className="sr-only">
              Search ingredients
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input id="inv-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search ingredient or supplier" className="min-h-10 w-full rounded-full border border-border bg-card pr-4 pl-9 text-sm" />
          </div>
          <Button onClick={() => setRecipeOpen(true)}>
            <BookOpenText className="size-4" aria-hidden /> Recipes
          </Button>
          <Button
            onClick={() => {
              setPickedId(ingredients[0]?.id ?? "");
              setPicking("waste");
            }}
          >
            <Trash2 className="size-4" aria-hidden /> Record waste
          </Button>
          <Button
            onClick={() => {
              setPickedId(visible[0]?.id ?? ingredients[0]?.id ?? "");
              setPicking("purchase");
            }}
          >
            <ShoppingCart className="size-4" aria-hidden /> Record purchase
          </Button>
          <Button variant="primary" onClick={() => setEditing({ ingredient: null })}>
            <Plus className="size-4" aria-hidden /> Add ingredient
          </Button>
        </div>
      </div>

      <Card bodyClassName="p-3 sm:p-3">
        <IngredientTable
          ingredients={visible}
          now={now}
          onEdit={(i) => setEditing({ ingredient: i })}
          onAdjust={(i) => setAdjusting({ ingredient: i, type: "adjustment" })}
          onMovements={setViewing}
        />
      </Card>

      <IngredientEditorModal
        open={Boolean(editing)}
        ingredient={editing?.ingredient ?? null}
        existingNames={ingredients.map((i) => i.name)}
        suppliers={[...new Set(ingredients.map((i) => i.supplier))]}
        onClose={() => setEditing(null)}
        onSave={saveIngredient}
      />

      <StockAdjustmentModal
        open={Boolean(adjusting)}
        ingredient={adjusting?.ingredient ?? null}
        initialType={adjusting?.type}
        onClose={() => setAdjusting(null)}
        onSubmit={adjust}
      />

      <Modal
        open={Boolean(picking)}
        onClose={() => setPicking(null)}
        title={picking === "purchase" ? "Record purchase" : "Record waste"}
        description="Choose the ingredient."
        footer={
          <>
            <Button onClick={() => setPicking(null)}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!pickedId}
              onClick={() => {
                const ingredient = ingredients.find((i) => i.id === pickedId);
                if (ingredient && picking) setAdjusting({ ingredient, type: picking });
                setPicking(null);
              }}
            >
              Continue
            </Button>
          </>
        }
      >
        <label htmlFor="pick-ing" className="mb-1.5 block text-sm font-medium">
          Ingredient
        </label>
        <select id="pick-ing" value={pickedId} onChange={(e) => setPickedId(e.target.value)} className={inputClass}>
          {ingredients.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </select>
      </Modal>

      <Drawer open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing ? `${viewing.name} movements` : "Movements"} description={viewing ? `Current stock ${formatQty(viewing.currentStock, viewing.unit)}` : undefined}>
        {ingredientMovements.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">No movements recorded.</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {ingredientMovements
              .toSorted((a, b) => b.at.localeCompare(a.at))
              .map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{MOVEMENT_LABEL[m.type]}</p>
                    <p className="text-xs text-muted-foreground">{m.reason}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(m.at)} · {m.by}
                    </p>
                  </div>
                  <p className={cn("font-semibold tabular-nums", m.quantity >= 0 ? "text-sage-ink" : "text-terracotta-ink")}>
                    {m.quantity > 0 ? "+" : ""}
                    {formatQty(m.quantity, viewing?.unit ?? "")}
                  </p>
                </li>
              ))}
          </ol>
        )}
      </Drawer>

      <Modal
        open={recipeOpen}
        onClose={() => setRecipeOpen(false)}
        title="Recipe mapping"
        description="Stock used per portion of each dish."
        className="max-w-2xl"
        footer={
          <>
            <Button onClick={() => setRecipeOpen(false)}>Close</Button>
            <Button
              variant="primary"
              onClick={() => {
                void actions.saveRecipe?.(recipeDishId, recipes[recipeDishId] ?? []);
                saved();
              }}
            >
              Save recipe
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor="recipe-dish" className="mb-1.5 block text-sm font-medium">
              Dish
            </label>
            <select id="recipe-dish" value={recipeDishId} onChange={(e) => setRecipeDishId(e.target.value)} className={inputClass}>
              {dishes.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                  {recipes[d.id]?.length ? "" : " (not mapped)"}
                </option>
              ))}
            </select>
          </div>
          {recipeDish ? (
            <RecipeEditor
              key={recipeDish.id}
              idPrefix="inv-recipe"
              lines={recipes[recipeDish.id] ?? []}
              ingredients={ingredients}
              onChange={(lines) => setRecipes((r) => ({ ...r, [recipeDish.id]: lines }))}
            />
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
