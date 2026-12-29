import type { CustomizationSelection, Dish, TaxRule } from "./types";

export function defaultSelection(dish: Dish): CustomizationSelection {
  const selection: CustomizationSelection = {};
  for (const group of dish.customizations) {
    const defaults = group.options.filter((o) => o.isDefault).map((o) => o.id);
    if (defaults.length > 0) {
      selection[group.id] = group.selection === "single" ? defaults.slice(0, 1) : defaults;
    } else if (group.required && group.selection === "single" && group.options[0]) {
      selection[group.id] = [group.options[0].id];
    } else {
      selection[group.id] = [];
    }
  }
  return selection;
}

/** Returns an error message when the selection breaks the dish rules. */
export function validateSelection(dish: Dish, selection: CustomizationSelection): string | null {
  for (const key of Object.keys(selection)) {
    if (!dish.customizations.some((g) => g.id === key)) return `Unknown option group "${key}"`;
  }
  for (const group of dish.customizations) {
    const chosen = selection[group.id] ?? [];
    if (new Set(chosen).size !== chosen.length) return `Duplicate choice in ${group.label}`;
    if (chosen.some((id) => !group.options.some((o) => o.id === id))) {
      return `Invalid choice in ${group.label}`;
    }
    if (group.required && chosen.length === 0) return `Please choose a ${group.label.toLowerCase()}`;
    if (group.selection === "single" && chosen.length > 1) return `Choose one ${group.label.toLowerCase()}`;
    if (group.maxSelections && chosen.length > group.maxSelections) {
      return `Choose up to ${group.maxSelections} in ${group.label}`;
    }
  }
  return null;
}

export function unitPriceFor(dish: Dish, selection: CustomizationSelection) {
  let price = dish.price;
  for (const group of dish.customizations) {
    for (const id of selection[group.id] ?? []) {
      price += group.options.find((o) => o.id === id)?.priceDelta ?? 0;
    }
  }
  return price;
}

export function selectionLabels(dish: Dish, selection: CustomizationSelection) {
  const labels: string[] = [];
  for (const group of dish.customizations) {
    for (const id of selection[group.id] ?? []) {
      const option = group.options.find((o) => o.id === id);
      if (option) labels.push(group.kind === "portion" || group.kind === "spice" ? `${group.label}: ${option.label}` : option.label);
    }
  }
  return labels;
}

export function computeTotals(subtotal: number, taxes: TaxRule[]) {
  const taxLines = taxes.map((t) => ({
    id: t.id,
    label: `${t.label} (${t.ratePercent}%)`,
    amount: Math.round((subtotal * t.ratePercent) / 100),
  }));
  const total = subtotal + taxLines.reduce((sum, t) => sum + t.amount, 0);
  return { subtotal, taxLines, total };
}
