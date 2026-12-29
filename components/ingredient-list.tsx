import {
  Bean,
  Carrot,
  Citrus,
  Droplet,
  Drumstick,
  Egg,
  Fish,
  Flame,
  Leaf,
  type LucideIcon,
  Milk,
  Nut,
  Sparkles,
  Wheat,
} from "lucide-react";
import type { Ingredient, IngredientKind } from "@/lib/types";

const ICONS: Record<IngredientKind, LucideIcon> = {
  vegetable: Carrot,
  herb: Leaf,
  grain: Wheat,
  dairy: Milk,
  egg: Egg,
  meat: Drumstick,
  seafood: Fish,
  nut: Nut,
  spice: Flame,
  fruit: Citrus,
  legume: Bean,
  liquid: Droplet,
  other: Sparkles,
};

export function IngredientList({ ingredients }: { ingredients: Ingredient[] }) {
  if (ingredients.length === 0) return null;
  return (
    <section aria-labelledby="ingredients-heading" className="flex flex-col gap-3">
      <h2 id="ingredients-heading" className="font-serif text-xl text-foreground">
        What&apos;s on the plate
      </h2>
      <ul className="flex flex-wrap gap-2">
        {ingredients.map((ing) => {
          const Icon = ICONS[ing.kind];
          return (
            <li
              key={ing.name}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-soft-white py-1 pl-1 pr-4 text-sm text-foreground ring-1 ring-border"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-blush/50 text-cocoa">
                <Icon className="size-4" aria-hidden />
              </span>
              {ing.name}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
