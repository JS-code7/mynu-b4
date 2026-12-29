import type { Dish } from "@/lib/types";
import { FoodCard } from "./food-card";

interface FoodCollectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  dishes: Dish[];
  layout: "carousel" | "grid" | "editorial";
  restaurantSlug: string;
  currency: string;
  locale: string;
  priority?: boolean;
}

export function FoodCollection({
  id,
  eyebrow,
  title,
  description,
  dishes,
  layout,
  restaurantSlug,
  currency,
  locale,
  priority,
}: FoodCollectionProps) {
  if (dishes.length === 0) return null;
  const cardProps = { restaurantSlug, currency, locale };
  const headingId = `${id}-heading`;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 px-4">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cocoa">{eyebrow}</p>}
        <h2 id={headingId} className="text-balance font-serif text-3xl leading-tight text-foreground md:text-4xl">
          {title}
        </h2>
        {description && <p className="max-w-xl text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      </div>

      {layout === "carousel" && (
        <ul className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 scroll-px-4">
          {dishes.map((dish, i) => (
            <li key={dish.id} className="w-[78%] max-w-80 shrink-0 snap-start sm:w-72">
              <FoodCard dish={dish} variant="feature" priority={priority && i < 2} {...cardProps} />
            </li>
          ))}
        </ul>
      )}

      {layout === "grid" && (
        <ul className="grid grid-cols-2 gap-3 px-4 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {dishes.map((dish, i) => (
            <li key={dish.id}>
              <FoodCard dish={dish} priority={priority && i < 4} {...cardProps} />
            </li>
          ))}
        </ul>
      )}

      {layout === "editorial" && (
        <div className="grid gap-4 px-4 md:grid-cols-2">
          <FoodCard dish={dishes[0]} variant="feature" {...cardProps} />
          <ul className="flex flex-col gap-3">
            {dishes.slice(1).map((dish) => (
              <li key={dish.id}>
                <FoodCard dish={dish} variant="row" {...cardProps} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
