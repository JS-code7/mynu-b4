"use client";

import Link from "next/link";
import { Check, Clock } from "lucide-react";
import { useMemo, useState } from "react";
import { cartActions, MAX_QUANTITY_PER_DISH } from "@/lib/cart-store";
import { defaultSelection, selectionLabels, unitPriceFor, validateSelection } from "@/lib/pricing";
import type { Dish, Restaurant } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { AllergenNotice } from "./allergen-notice";
import { ArAction } from "./ar-action";
import { CustomizationSelector } from "./customization-selector";
import { DietaryMarker } from "./dietary-marker";
import { IngredientList } from "./ingredient-list";
import { PlateImage } from "./plate-image";
import { QuantitySelector } from "./quantity-selector";
import { RestaurantHeader } from "./restaurant-header";

export function FoodDetail({ restaurant, dish }: { restaurant: Restaurant; dish: Dish }) {
  const [selection, setSelection] = useState(() => defaultSelection(dish));
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState("");
  const [status, setStatus] = useState<"idle" | "added" | "full">("idle");
  const money = (n: number) => formatMoney(n, restaurant.currency, restaurant.locale);

  const unitPrice = useMemo(() => unitPriceFor(dish, selection), [dish, selection]);
  const error = validateSelection(dish, selection);

  const add = () => {
    if (error || !dish.isAvailable) return;
    const ok = cartActions.add({
      dishId: dish.id,
      name: dish.name,
      imageUrl: dish.imageUrl,
      dietary: dish.dietary,
      selection,
      selectionLabels: selectionLabels(dish, selection),
      instructions: instructions.trim() || undefined,
      unitPrice,
      quantity,
    });
    setStatus(ok ? "added" : "full");
  };

  return (
    <>
      <RestaurantHeader restaurant={restaurant} backHref={`/r/${restaurant.slug}/menu`} />
      <main className="mx-auto grid max-w-6xl gap-8 pb-40 md:grid-cols-2 md:gap-12 md:px-4 md:pt-8">
        <div className="relative flex items-center justify-center bg-secondary/60 px-10 pb-10 pt-8 md:sticky md:top-24 md:h-fit md:rounded-xl md:py-14">
          <PlateImage
            src={dish.imageUrl}
            alt={`${dish.name}, plated`}
            sizes="(min-width: 768px) 420px, 80vw"
            priority
            muted={!dish.isAvailable}
            className="w-full max-w-sm animate-rise"
          />
        </div>

        <div className="flex flex-col gap-8 px-4 md:px-0">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <DietaryMarker type={dish.dietary} withLabel />
              {dish.prepTimeMinutes && (
                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="size-4" aria-hidden />
                  About {dish.prepTimeMinutes} min
                </span>
              )}
              {!dish.isAvailable && (
                <span className="rounded-full bg-terracotta/15 px-3 py-0.5 text-sm font-semibold text-terracotta">Sold out today</span>
              )}
            </div>
            <h1 className="text-balance font-serif text-4xl leading-[1.08] text-foreground md:text-5xl">{dish.name}</h1>
            <p className="font-serif text-2xl text-cocoa">{money(dish.price)}</p>
            <p className="text-pretty leading-relaxed text-foreground/80">{dish.description}</p>
          </div>

          <ArAction dish={dish} restaurantSlug={restaurant.slug} />
          <IngredientList ingredients={dish.ingredients} />
          <AllergenNotice allergens={dish.allergens} />

          {dish.isAvailable && (
            <>
              <CustomizationSelector
                groups={dish.customizations}
                value={selection}
                onChange={(s) => {
                  setSelection(s);
                  setStatus("idle");
                }}
                currency={restaurant.currency}
                locale={restaurant.locale}
              />
              {dish.allowsSpecialInstructions && (
                <div className="flex flex-col gap-2">
                  <label htmlFor="instructions" className="font-serif text-xl text-foreground">
                    Note for the kitchen <span className="font-sans text-sm text-muted-foreground">(optional)</span>
                  </label>
                  <textarea
                    id="instructions"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    maxLength={140}
                    rows={2}
                    placeholder="e.g. no onions, sauce on the side"
                    className="resize-none rounded-lg bg-soft-white p-4 text-base leading-relaxed ring-1 ring-border outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
                  />
                  <span className="self-end text-xs tabular-nums text-muted-foreground">{instructions.length}/140</span>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {dish.isAvailable && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-2">
            {status !== "idle" && (
              <p aria-live="polite" className="flex items-center justify-between gap-2 text-sm">
                <span className={status === "added" ? "text-foreground" : "text-terracotta"}>
                  {status === "added" ? "Added to your order." : `You can order up to ${MAX_QUANTITY_PER_DISH} of this dish.`}
                </span>
                <Link href={`/r/${restaurant.slug}/cart`} className="font-medium text-cocoa underline underline-offset-4">
                  View cart
                </Link>
              </p>
            )}
            {error && <p className="text-sm text-terracotta">{error}</p>}
            <div className="flex items-center gap-3">
              <QuantitySelector
                value={quantity}
                onChange={(q) => {
                  setQuantity(q);
                  setStatus("idle");
                }}
                max={MAX_QUANTITY_PER_DISH}
                label={`Quantity of ${dish.name}`}
              />
              <button
                type="button"
                onClick={add}
                disabled={Boolean(error)}
                className="inline-flex min-h-14 flex-1 items-center justify-between gap-3 rounded-full bg-primary px-6 font-medium text-primary-foreground shadow-plate transition hover:bg-primary/90 disabled:opacity-50"
              >
                <span className="flex items-center gap-2">
                  {status === "added" && <Check className="size-5" aria-hidden />}
                  {status === "added" ? "Add another" : "Add to order"}
                </span>
                <span className="tabular-nums">{money(unitPrice * quantity)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
