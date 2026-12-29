"use client";

import { Check } from "lucide-react";
import type { CustomizationGroup, CustomizationSelection } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";

interface CustomizationSelectorProps {
  groups: CustomizationGroup[];
  value: CustomizationSelection;
  onChange: (value: CustomizationSelection) => void;
  currency: string;
  locale: string;
}

export function CustomizationSelector({ groups, value, onChange, currency, locale }: CustomizationSelectorProps) {
  if (groups.length === 0) return null;

  const toggle = (group: CustomizationGroup, optionId: string) => {
    const current = value[group.id] ?? [];
    let next: string[];
    if (group.selection === "single") {
      next = [optionId];
    } else if (current.includes(optionId)) {
      next = current.filter((id) => id !== optionId);
    } else {
      if (group.maxSelections && current.length >= group.maxSelections) return;
      next = [...current, optionId];
    }
    onChange({ ...value, [group.id]: next });
  };

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const chosen = value[group.id] ?? [];
        const atMax = group.selection === "multiple" && !!group.maxSelections && chosen.length >= group.maxSelections;
        return (
          <fieldset key={group.id} className="flex flex-col gap-3">
            <legend className="mb-3 flex w-full items-baseline justify-between gap-2">
              <span className="font-serif text-xl text-foreground">{group.label}</span>
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {group.required ? "Required" : "Optional"}
                {group.maxSelections ? ` · up to ${group.maxSelections}` : ""}
              </span>
            </legend>
            <div className={cn("grid gap-2", group.selection === "single" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2")}>
              {group.options.map((option) => {
                const checked = chosen.includes(option.id);
                const disabled = !checked && atMax;
                return (
                  <label
                    key={option.id}
                    className={cn(
                      "relative flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-lg px-4 py-2 text-sm ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                      checked ? "bg-primary text-primary-foreground ring-primary" : "bg-soft-white text-foreground ring-border hover:bg-blush/30",
                      disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <input
                      type={group.selection === "single" ? "radio" : "checkbox"}
                      name={`${group.id}`}
                      value={option.id}
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggle(group, option.id)}
                      className="sr-only"
                    />
                    <span className="flex items-center gap-2 font-medium">
                      {group.selection === "multiple" && (
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-5 items-center justify-center rounded-md ring-1",
                            checked ? "bg-honey text-ink ring-honey" : "ring-border",
                          )}
                        >
                          {checked && <Check className="size-3.5" />}
                        </span>
                      )}
                      {option.label}
                    </span>
                    {option.priceDelta > 0 && (
                      <span className={cn("tabular-nums", checked ? "text-primary-foreground/80" : "text-muted-foreground")}>
                        +{formatMoney(option.priceDelta, currency, locale)}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
