"use client";

import { useState } from "react";
import { formatQty, round } from "@/lib/admin/stock";
import type { Ingredient, MovementType, StockAdjustmentInput } from "@/lib/admin/types";
import { Button } from "./button";
import { Field, Segmented, inputClass } from "./fields";
import { Modal } from "./modal";

interface StockAdjustmentModalProps {
  open: boolean;
  ingredient: Ingredient | null;
  initialType?: MovementType;
  onClose: () => void;
  onSubmit: (input: StockAdjustmentInput) => void;
}

const WASTE_REASONS = ["Expired", "Spoilage", "Spillage or breakage", "Quality check failed", "Staff meal", "Other"];

export function StockAdjustmentModal({ open, ingredient, initialType = "adjustment", onClose, onSubmit }: StockAdjustmentModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={ingredient ? `Stock · ${ingredient.name}` : "Stock"}
      description={ingredient ? `Current stock ${formatQty(ingredient.currentStock, ingredient.unit)}, reserved ${formatQty(ingredient.reservedStock, ingredient.unit)}.` : undefined}
    >
      {open && ingredient ? <Form key={`${ingredient.id}-${initialType}`} ingredient={ingredient} initialType={initialType} onClose={onClose} onSubmit={onSubmit} /> : null}
    </Modal>
  );
}

interface FormProps {
  ingredient: Ingredient;
  initialType: MovementType;
  onClose: () => void;
  onSubmit: (input: StockAdjustmentInput) => void;
}

function Form({ ingredient, initialType, onClose, onSubmit }: FormProps) {
  const [type, setType] = useState<MovementType>(initialType);
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [unitCost, setUnitCost] = useState(String(ingredient.unitCost / 100));
  const [supplier, setSupplier] = useState(ingredient.supplier);
  const [expiresOn, setExpiresOn] = useState(ingredient.expiresOn ?? "");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(quantity);
    if (!Number.isFinite(n) || quantity.trim() === "") return setError("Enter a quantity.");

    if (type === "purchase") {
      if (n <= 0) return setError("Purchased quantity must be greater than zero.");
      const cost = Number(unitCost);
      if (!Number.isFinite(cost) || cost < 0) return setError("Enter a valid unit cost.");
      onSubmit({ ingredientId: ingredient.id, type, quantity: n, reason: reason.trim() || "Purchase", unitCost: Math.round(cost * 100), supplier: supplier.trim(), expiresOn: expiresOn || undefined });
    } else if (type === "waste") {
      if (n <= 0) return setError("Wasted quantity must be greater than zero.");
      if (n > ingredient.currentStock) return setError(`Only ${formatQty(ingredient.currentStock, ingredient.unit)} is in stock.`);
      if (!reason) return setError("Choose a reason for the waste.");
      onSubmit({ ingredientId: ingredient.id, type, quantity: -n, reason });
    } else {
      if (n < 0) return setError("Counted stock can't be negative.");
      if (n < ingredient.reservedStock) return setError(`Counted stock is below the ${formatQty(ingredient.reservedStock, ingredient.unit)} already reserved for open orders.`);
      const delta = round(n - ingredient.currentStock);
      if (delta === 0) return setError("The counted stock matches the current stock. Nothing to adjust.");
      if (!reason.trim()) return setError("Add a reason, e.g. weekly stock count.");
      onSubmit({ ingredientId: ingredient.id, type, quantity: delta, reason: reason.trim() });
    }
    onClose();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Segmented
        label="Movement type"
        value={type}
        onChange={(v) => {
          setType(v);
          setError(null);
          setReason("");
        }}
        options={[
          { value: "adjustment", label: "Adjust" },
          { value: "purchase", label: "Purchase" },
          { value: "waste", label: "Waste" },
        ]}
        className="self-start"
      />

      <Field
        label={type === "adjustment" ? `Counted stock (${ingredient.unit})` : type === "purchase" ? `Quantity received (${ingredient.unit})` : `Quantity wasted (${ingredient.unit})`}
        htmlFor="adj-qty"
        hint={type === "adjustment" ? "Enter what you physically counted. The difference is recorded." : undefined}
      >
        <input id="adj-qty" type="number" inputMode="decimal" step="any" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} className={inputClass} autoFocus />
      </Field>

      {type === "purchase" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`Unit cost (₹ per ${ingredient.unit})`} htmlFor="adj-cost">
            <input id="adj-cost" type="number" inputMode="decimal" min={0} step="any" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Supplier" htmlFor="adj-supplier">
            <input id="adj-supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Expiry date" htmlFor="adj-expiry" hint="Optional">
            <input id="adj-expiry" type="date" value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Invoice or note" htmlFor="adj-note" hint="Optional">
            <input id="adj-note" value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} />
          </Field>
        </div>
      ) : type === "waste" ? (
        <Field label="Reason" htmlFor="adj-reason">
          <select id="adj-reason" value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass}>
            <option value="">Select a reason</option>
            {WASTE_REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </Field>
      ) : (
        <Field label="Reason" htmlFor="adj-reason-text">
          <input id="adj-reason-text" value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} placeholder="Weekly stock count" />
        </Field>
      )}

      {error ? (
        <p role="alert" className="rounded-lg bg-terracotta/15 px-3 py-2 text-sm text-terracotta-ink">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">
          {type === "purchase" ? "Record purchase" : type === "waste" ? "Record waste" : "Save adjustment"}
        </Button>
      </div>
    </form>
  );
}
