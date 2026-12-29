"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, Search, ShoppingBag } from "lucide-react";
import { useTableSession } from "@/lib/cart-store";
import type { Restaurant } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RestaurantHeaderProps {
  restaurant: Pick<Restaurant, "slug" | "name" | "logoUrl">;
  backHref?: string;
  title?: string;
  onSearchClick?: () => void;
  searchExpanded?: boolean;
  onCartClick?: () => void;
}

const iconButton =
  "relative inline-flex size-11 items-center justify-center rounded-full bg-soft-white text-cocoa ring-1 ring-border transition hover:bg-blush/40";

export function RestaurantHeader({
  restaurant,
  backHref,
  title,
  onSearchClick,
  searchExpanded,
  onCartClick,
}: RestaurantHeaderProps) {
  const { table, itemCount } = useTableSession();
  const cartLabel = `Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        {backHref ? (
          <Link href={backHref} className={iconButton} aria-label="Back">
            <ChevronLeft className="size-5" aria-hidden />
          </Link>
        ) : (
          <Image
            src={restaurant.logoUrl}
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-full bg-soft-white object-cover ring-1 ring-border"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-serif text-lg leading-tight text-foreground">{title ?? restaurant.name}</span>
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {table ? `Table ${table.label}` : "No table linked"}
          </span>
        </div>
        {onSearchClick && (
          <button
            type="button"
            onClick={onSearchClick}
            aria-label="Search menu"
            aria-expanded={searchExpanded}
            className={cn(iconButton, searchExpanded && "bg-primary text-primary-foreground hover:bg-primary/90")}
          >
            <Search className="size-5" aria-hidden />
          </button>
        )}
        {onCartClick ? (
          <button type="button" onClick={onCartClick} aria-label={cartLabel} className={iconButton}>
            <ShoppingBag className="size-5" aria-hidden />
            <CartBadge count={itemCount} />
          </button>
        ) : (
          <Link href={`/r/${restaurant.slug}/cart`} aria-label={cartLabel} className={iconButton}>
            <ShoppingBag className="size-5" aria-hidden />
            <CartBadge count={itemCount} />
          </Link>
        )}
      </div>
    </header>
  );
}

function CartBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span
      aria-hidden
      className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold leading-5 text-soft-white"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
