"use client";

import { useState } from "react";
import type { Ingredient, IngredientCategory, IngredientInput } from "@/lib/admin/types";
import { Button } from "./button";
import { Field, inputClass } from "./fields";
import { Modal } from "./modal";

interface IngredientEditorModalProps {
  open: boolean;
  ingredient: Ingredient | null;
  existingNames: string[];
  suppliers: string[];
  onClose: () => void;
  onSave: (input: IngredientInput) => void;
}

const CATEGORIES: { value: IngredientCategory; label: string }[] = [
  { value: "dairy", label: "Dairy" },
  { value: "produce", label: "Produce" },
  { value: "meat", label: "Meat" },
  { value: "seafood", label: "Seafood" },
  { value: "dry", label: "Dry goods" },
  { value: "spice", label: "Spices" },
  { value: "beverage", label: "Beverage" },
];

export function IngredientEditorModal({ open, ingredient, ...rest }: IngredientEditorModalProps) {
  return (
    <Modal open={open} onClose={rest.onClose} title={ingredient ? `Edit ${ingredient.name}` : "Add ingredient"} description="Stock levels are changed through adjustments, purchases and waste so every change is recorded.">
      {open ? <Form key={ingredient?.id ?? "new"} ingredient={ingredient} {...rest} /> : null}
    </Modal>
  );
}

function Form({ ingredient, existingNames, suppliers, onClose, onSave }: Omit<IngredientEditorModalProps, "open">) {
  const [name, setName] = useState(ingredient?.name ?? "");
  const [category, setCategory] = useState<IngredientCategory>(ingredient?.category ?? "dry");
  const [unit, setUnit] = useState<Ingredient["unit"]>(ingredient?.unit ?? "kg");
  const [opening, setOpening] = useState("0");
  const [min, setMin] = useState(String(ingredient?.minThreshold ?? 1));
  const [cost, setCost] = useState(ingredient ? String(ingredient.unitCost / 100) : "");
  const [supplier, setSupplier] = useState(ingredient?.supplier ?? "");
  const [expiry, setExpiry] = useState(ingredient?.expiresOn ?? "");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const minimum = Number(min);
    const unitCost = Number(cost);
    const openingStock = Number(opening);
    if (!trimmed) return setError("Enter an ingredient name.");
    if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase() && n !== ingredient?.name)) return setError(`${trimmed} already exists.`);
    if (!Number.isFinite(minimum) || minimum < 0) return setError("Minimum threshold must be zero or more.");
    if (!Number.isFinite(unitCost) || unitCost < 0 || cost === "") return setError("Enter the purchase cost per unit.");
    if (!ingredient && (!Number.isFinite(openingStock) || openingStock < 0)) return setError("Opening stock must be zero or more.");
    onSave({
      id: ingredient?.id,
      name: trimmed,
      category,
      unit,
      currentStock: ingredient ? ingredient.currentStock : openingStock,
      minThreshold: minimum,
      unitCost: Math.round(unitCost * 100),
      supplier: supplier.trim(),
      expiresOn: expiry || undefined,
    });
    onClose();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="ing-name" className="sm:col-span-2">
          <input id="ing-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} autoFocus />
        </Field>
        <Field label="Category" htmlFor="ing-cat">
          <select id="ing-cat" value={category} onChange={(e) => setCategory(e.target.value as IngredientCategory)} className={inputClass}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Unit" htmlFor="ing-unit">
          <select id="ing-unit" value={unit} onChange={(e) => setUnit(e.target.value as Ingredient["unit"])} disabled={Boolean(ingredient)} className={inputClass}>
            <option value="kg">Kilograms (kg)</option>
            <option value="g">Grams (g)</option>
            <option value="L">Litres (L)</option>
            <option value="pcs">Pieces (pcs)</option>
          </select>
        </Field>
        {!ingredient ? (
          <Field label={`Opening stock (${unit})`} htmlFor="ing-open">
            <input id="ing-open" type="number" inputMode="decimal" min={0} step="any" value={opening} onChange={(e) => setOpening(e.target.value)} className={inputClass} />
          </Field>
        ) : null}
        <Field label={`Minimum threshold (${unit})`} htmlFor="ing-min" hint="Below this, the ingredient shows as low stock.">
          <input id="ing-min" type="number" inputMode="decimal" min={0} step="any" value={min} onChange={(e) => setMin(e.target.value)} className={inputClass} />
        </Field>
        <Field label={`Purchase cost (₹ per ${unit})`} htmlFor="ing-cost">
          <input id="ing-cost" type="number" inputMode="decimal" min={0} step="any" value={cost} onChange={(e) => setCost(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Supplier" htmlFor="ing-supplier">
          <input id="ing-supplier" list="ing-suppliers" value={supplier} onChange={(e) => setSupplier(e.target.value)} className={inputClass} />
          <datalist id="ing-suppliers">
            {suppliers.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>
        <Field label="Expiry date" htmlFor="ing-expiry" hint="Leave empty for non-perishables.">
          <input id="ing-expiry" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className={inputClass} />
        </Field>
      </div>
      {error ? (
        <p role="alert" className="rounded-lg bg-terracotta/15 px-3 py-2 text-sm text-terracotta-ink">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">
          {ingredient ? "Save changes" : "Add ingredient"}
        </Button>
      </div>
    </form>
  );
}
