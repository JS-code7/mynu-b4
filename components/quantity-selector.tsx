"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: "sm" | "md";
  /** Shows a remove icon instead of minus at the minimum. */
  removable?: boolean;
  className?: string;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 20,
  label,
  size = "md",
  removable = false,
  className,
}: QuantitySelectorProps) {
  const btn = size === "sm" ? "size-10" : "size-12";
  const atMin = value <= min;
  const showRemove = removable && value <= 1;
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center rounded-full bg-soft-white p-1 ring-1 ring-border", className)}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={atMin && !showRemove}
        aria-label={showRemove ? "Remove item" : "Decrease quantity"}
        className={cn(
          btn,
          "inline-flex items-center justify-center rounded-full text-cocoa transition hover:bg-blush/50 disabled:opacity-35 disabled:hover:bg-transparent",
        )}
      >
        {showRemove ? <Trash2 className="size-4" aria-hidden /> : <Minus className="size-4" aria-hidden />}
      </button>
      <output aria-live="polite" className={cn("min-w-8 text-center font-semibold tabular-nums", size === "sm" ? "text-sm" : "text-base")}>
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={cn(
          btn,
          "inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:opacity-35",
        )}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
