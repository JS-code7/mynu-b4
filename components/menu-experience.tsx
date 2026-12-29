"use client";

import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { useTableSession } from "@/lib/cart-store";
import type { Menu, Restaurant } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { CartDrawer } from "./cart-drawer";
import { CategorySelector } from "./category-selector";
import { FoodCollection } from "./food-collection";
import { RestaurantHeader } from "./restaurant-header";
import { EmptyState, SampleDataNotice } from "./states";

interface MenuExperienceProps {
  restaurant: Restaurant;
  menu: Menu;
  isDemoData: boolean;
}

export function MenuExperience({ restaurant, menu, isDemoData }: MenuExperienceProps) {
  const [category, setCategory] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const { table, itemCount, subtotal } = useTableSession();
  const shared = { restaurantSlug: restaurant.slug, currency: restaurant.currency, locale: restaurant.locale };

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: menu.dishes.length };
    for (const c of menu.categories) {
      if (c.id !== "all") result[c.id] = menu.dishes.filter((d) => d.categoryIds.includes(c.id)).length;
    }
    return result;
  }, [menu]);

  const filtered = useMemo(
    () =>
      menu.dishes.filter((d) => {
        const inCategory = category === "all" || d.categoryIds.includes(category);
        const matches =
          !deferredQuery ||
          d.name.toLowerCase().includes(deferredQuery) ||
          d.shortDescription.toLowerCase().includes(deferredQuery) ||
          d.ingredients.some((i) => i.name.toLowerCase().includes(deferredQuery));
        return inCategory && matches;
      }),
    [menu.dishes, category, deferredQuery],
  );

  const curated = category === "all" && !deferredQuery;
  const sections = useMemo(() => {
    const chefs = menu.dishes.filter((d) => d.tags.includes("chefs-special"));
    const popular = menu.dishes.filter((d) => d.tags.includes("popular-today") && !chefs.includes(d));
    const favourites = menu.dishes.filter(
      (d) => d.tags.includes("customer-favourite") && !chefs.includes(d) && !popular.includes(d),
    );
    const shown = new Set([...chefs, ...popular, ...favourites]);
    const more = menu.dishes.filter((d) => !shown.has(d));
    return { chefs, popular, favourites, more };
  }, [menu.dishes]);

  const toggleSearch = () => {
    setSearchOpen((open) => {
      if (open) setQuery("");
      else requestAnimationFrame(() => searchRef.current?.focus());
      return !open;
    });
  };

  const activeLabel = menu.categories.find((c) => c.id === category)?.label ?? "Menu";

  return (
    <>
      <RestaurantHeader
        restaurant={restaurant}
        onSearchClick={toggleSearch}
        searchExpanded={searchOpen}
        onCartClick={() => setCartOpen(true)}
      />

      {searchOpen && (
        <div className="mx-auto max-w-6xl px-4 pt-3">
          <label className="flex min-h-12 items-center gap-3 rounded-full bg-soft-white px-4 ring-1 ring-border focus-within:ring-2 focus-within:ring-ring">
            <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">Search dishes or ingredients</span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && toggleSearch()}
              placeholder="Search dishes or ingredients"
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="-mr-2 inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-blush/40"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </label>
        </div>
      )}

      <CategorySelector categories={menu.categories} activeId={category} onChange={setCategory} counts={counts} />

      <main className="mx-auto flex max-w-6xl flex-col gap-14 pb-36 pt-4">
        {curated ? (
          <>
            <div className="flex flex-col gap-2 px-4 pt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cocoa">{restaurant.tagline}</p>
              <h1 className="max-w-2xl text-balance font-serif text-4xl leading-[1.1] text-foreground md:text-5xl">
                What shall we bring to <em className="text-cocoa">your table</em> today?
              </h1>
            </div>
            <FoodCollection
              id="chefs"
              eyebrow="From the pass"
              title="Chef's Special"
              description="Dishes our kitchen is proudest of this season."
              dishes={sections.chefs}
              layout="carousel"
              priority
              {...shared}
            />
            <FoodCollection id="popular" eyebrow="Right now" title="Popular Today" dishes={sections.popular} layout="grid" {...shared} />
            <FoodCollection
              id="favourites"
              eyebrow="Ordered again and again"
              title="Customer Favourites"
              dishes={sections.favourites}
              layout="editorial"
              {...shared}
            />
            <FoodCollection id="more" eyebrow="Keep exploring" title="Discover More" dishes={sections.more} layout="grid" {...shared} />
          </>
        ) : filtered.length > 0 ? (
          <FoodCollection
            id="results"
            eyebrow={deferredQuery ? `${filtered.length} ${filtered.length === 1 ? "match" : "matches"}` : `${filtered.length} dishes`}
            title={deferredQuery ? `“${query.trim()}”` : activeLabel}
            dishes={filtered}
            layout="grid"
            {...shared}
          />
        ) : (
          <EmptyState
            title="Nothing on the menu matches"
            description="Try another category or a different search — ingredients work too."
          >
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
              className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground"
            >
              Show the full menu
            </button>
          </EmptyState>
        )}

        {isDemoData && (
          <div className="px-4">
            <SampleDataNotice>
              Showing a sample menu. Prices and dishes are placeholders until this restaurant&apos;s menu is connected.
            </SampleDataNotice>
          </div>
        )}
        {!table && (
          <div className="px-4">
            <SampleDataNotice>Scan the QR code on your table to link this menu to your table before ordering.</SampleDataNotice>
          </div>
        )}
      </main>

      {itemCount > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="pointer-events-auto mx-auto flex min-h-14 w-full max-w-md animate-rise items-center justify-between rounded-full bg-ink pl-2 pr-5 text-soft-white shadow-plate"
          >
            <span className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-honey font-semibold text-ink tabular-nums">
                {itemCount}
              </span>
              <span className="font-medium">View order</span>
            </span>
            <span className="flex items-center gap-2 tabular-nums">
              {formatMoney(subtotal, restaurant.currency, restaurant.locale)}
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </button>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} taxes={restaurant.taxes} {...shared} />

      <footer className="sr-only">
        <Link href={`/r/${restaurant.slug}/cart`}>Open cart page</Link>
      </footer>
    </>
  );
}
