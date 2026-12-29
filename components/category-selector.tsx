"use client";

import type { MenuCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategorySelectorProps {
  categories: MenuCategory[];
  activeId: string;
  onChange: (id: string) => void;
  counts?: Record<string, number>;
}

export function CategorySelector({ categories, activeId, onChange, counts }: CategorySelectorProps) {
  return (
    <nav aria-label="Menu categories" className="sticky top-16 z-20 bg-background/90 backdrop-blur-md">
      <ul className="no-scrollbar mx-auto flex max-w-6xl snap-x gap-2 overflow-x-auto px-4 py-3">
        {categories.map((c) => {
          const active = c.id === activeId;
          return (
            <li key={c.id} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => onChange(c.id)}
                aria-pressed={active}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-medium transition",
                  active
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "bg-soft-white text-foreground ring-1 ring-border hover:bg-blush/40",
                )}
              >
                {c.label}
                {counts && counts[c.id] !== undefined && (
                  <span className={cn("text-xs tabular-nums", active ? "text-primary-foreground/70" : "text-muted-foreground")}>
                    {counts[c.id]}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
