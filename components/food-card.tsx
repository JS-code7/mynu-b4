"use client";

import Link from "next/link";
import { Check, Heart, Plus } from "lucide-react";
import { useState } from "react";
import { cartActions, useTableSession } from "@/lib/cart-store";
import { defaultSelection, selectionLabels, unitPriceFor } from "@/lib/pricing";
import type { Dish } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { DietaryMarker } from "./dietary-marker";
import { PlateImage } from "./plate-image";

export type FoodCardVariant = "plate" | "feature" | "row";

interface FoodCardProps {
  dish: Dish;
  restaurantSlug: string;
  currency: string;
  locale: string;
  variant?: FoodCardVariant;
  priority?: boolean;
}

export function FoodCard({ dish, restaurantSlug, currency, locale, variant = "plate", priority }: FoodCardProps) {
  const href = `/r/${restaurantSlug}/dish/${dish.id}`;
  const price = formatMoney(dish.price, currency, locale);
  const soldOut = !dish.isAvailable;

  const meta = (
    <div className="flex items-center gap-2">
      <DietaryMarker type={dish.dietary} />
      {soldOut && <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">Sold out</span>}
    </div>
  );

  if (variant === "row") {
    return (
      <article className="group relative flex items-center gap-4 rounded-xl bg-card p-3 pr-4 ring-1 ring-border transition hover:shadow-soft">
        <PlateImage src={dish.imageUrl} alt="" sizes="96px" muted={soldOut} className="size-24 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {meta}
          <h3 className="font-serif text-lg leading-snug text-foreground">
            <Link href={href} className="after:absolute after:inset-0 after:rounded-xl">
              {dish.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{dish.shortDescription}</p>
          <p className="font-semibold text-foreground">{price}</p>
        </div>
        <AddButton dish={dish} href={href} />
      </article>
    );
  }

  if (variant === "feature") {
    return (
      <article className="group relative flex h-full flex-col gap-4 rounded-xl bg-secondary/70 p-5 ring-1 ring-border">
        <div className="flex items-start justify-between">
          {meta}
          <FavouriteButton dishId={dish.id} name={dish.name} />
        </div>
        <PlateImage
          src={dish.imageUrl}
          alt={`${dish.name} plated`}
          sizes="(min-width: 768px) 280px, 70vw"
          priority={priority}
          muted={soldOut}
          className="mx-auto w-4/5"
        />
        <div className="flex flex-1 flex-col gap-1.5">
          <h3 className="text-balance font-serif text-2xl leading-tight text-foreground">
            <Link href={href} className="after:absolute after:inset-0 after:rounded-xl">
              {dish.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-foreground/75">{dish.shortDescription}</p>
        </div>
        <div className="flex items-center justify-between">
          <p className="font-serif text-xl text-foreground">{price}</p>
          <AddButton dish={dish} href={href} />
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col gap-3 rounded-xl bg-card p-3 ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-soft sm:p-4">
      <div className="flex items-center justify-between">
        {meta}
        <FavouriteButton dishId={dish.id} name={dish.name} />
      </div>
      <PlateImage
        src={dish.imageUrl}
        alt={`${dish.name} plated`}
        sizes="(min-width: 1024px) 220px, (min-width: 768px) 30vw, 45vw"
        priority={priority}
        muted={soldOut}
        className="mx-auto w-[86%]"
      />
      <div className="flex flex-1 flex-col gap-1">
        <h3 className="text-balance font-serif text-base leading-snug text-foreground sm:text-lg">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-xl">
            {dish.name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">{dish.shortDescription}</p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold text-foreground">{price}</p>
        <AddButton dish={dish} href={href} />
      </div>
    </article>
  );
}

function AddButton({ dish, href }: { dish: Dish; href: string }) {
  const [added, setAdded] = useState(false);
  const base =
    "relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition focus-visible:outline-offset-4";

  if (!dish.isAvailable) {
    return (
      <span className={cn(base, "bg-muted text-muted-foreground")} aria-label={`${dish.name} is sold out`} role="img">
        <Plus className="size-5 opacity-40" aria-hidden />
      </span>
    );
  }

  if (dish.customizations.length > 0) {
    return (
      <Link href={href} aria-label={`Customise and add ${dish.name}`} className={cn(base, "bg-primary text-primary-foreground hover:bg-primary/90")}>
        <Plus className="size-5" aria-hidden />
      </Link>
    );
  }

  const add = () => {
    const selection = defaultSelection(dish);
    cartActions.add({
      dishId: dish.id,
      name: dish.name,
      imageUrl: dish.imageUrl,
      dietary: dish.dietary,
      selection,
      selectionLabels: selectionLabels(dish, selection),
      unitPrice: unitPriceFor(dish, selection),
      quantity: 1,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={add}
      aria-label={`Add ${dish.name} to cart`}
      className={cn(base, added ? "bg-sage text-soft-white" : "bg-primary text-primary-foreground hover:bg-primary/90")}
    >
      {added ? <Check className="size-5" aria-hidden /> : <Plus className="size-5" aria-hidden />}
      <span className="sr-only" aria-live="polite">
        {added ? `${dish.name} added` : ""}
      </span>
    </button>
  );
}

function FavouriteButton({ dishId, name }: { dishId: string; name: string }) {
  const { favourites } = useTableSession();
  const active = favourites.includes(dishId);
  return (
    <button
      type="button"
      onClick={() => cartActions.toggleFavourite(dishId)}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
      className="relative z-10 -m-2 inline-flex size-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush/50"
    >
      <Heart className={cn("size-[18px] transition", active && "fill-terracotta text-terracotta")} aria-hidden />
    </button>
  );
}
