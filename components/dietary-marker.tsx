import type { DietaryType } from "@/lib/types";
import { cn } from "@/lib/utils";

const LABELS: Record<DietaryType, string> = {
  veg: "Vegetarian",
  vegan: "Vegan",
  egg: "Contains egg",
  "non-veg": "Non-vegetarian",
};

/** Square-and-dot marker following the familiar Indian food labelling convention. */
export function DietaryMarker({
  type,
  withLabel = false,
  className,
}: {
  type: DietaryType;
  withLabel?: boolean;
  className?: string;
}) {
  const isVeg = type === "veg" || type === "vegan";
  const color = isVeg ? "border-sage text-sage" : type === "egg" ? "border-honey text-honey" : "border-terracotta text-terracotta";
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className={cn("inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-soft-white", color)}
        aria-hidden={withLabel}
        role={withLabel ? undefined : "img"}
        aria-label={withLabel ? undefined : LABELS[type]}
      >
        {isVeg ? (
          <span className="size-2 rounded-full bg-current" />
        ) : (
          <span className="size-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-current" />
        )}
      </span>
      {withLabel && <span className="text-sm font-medium text-foreground">{LABELS[type]}</span>}
    </span>
  );
}
