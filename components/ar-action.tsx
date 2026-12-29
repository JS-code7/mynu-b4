import Link from "next/link";
import { Box, ScanLine } from "lucide-react";
import type { Dish } from "@/lib/types";
import { cn } from "@/lib/utils";

const base =
  "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition";

/** Entry points to the 3D and AR views, with honest disabled states when assets are missing. */
export function ArAction({ dish, restaurantSlug }: { dish: Dish; restaurantSlug: string }) {
  const hasModel = Boolean(dish.model);
  const hasAr = Boolean(dish.model?.arEnabled);
  const root = `/r/${restaurantSlug}/dish/${dish.id}`;

  return (
    <section aria-labelledby="immersive-heading" className="flex flex-col gap-3 rounded-lg bg-soft-white p-4 ring-1 ring-border">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="immersive-heading" className="font-serif text-xl text-foreground">
          See it before you order
        </h2>
        {dish.model?.isSampleAsset && (
          <span className="rounded-full bg-honey/25 px-2.5 py-0.5 text-xs font-medium text-cocoa">Sample model</span>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        {hasModel ? (
          <Link href={`${root}/3d`} className={cn(base, "bg-primary text-primary-foreground hover:bg-primary/90")}>
            <Box className="size-5" aria-hidden />
            View in 3D
          </Link>
        ) : (
          <span aria-disabled="true" className={cn(base, "cursor-not-allowed bg-muted text-muted-foreground")}>
            <Box className="size-5" aria-hidden />
            3D not available
          </span>
        )}
        {hasAr ? (
          <Link href={`${root}/ar`} className={cn(base, "bg-honey text-ink hover:bg-honey/90")}>
            <ScanLine className="size-5" aria-hidden />
            View on your table
          </Link>
        ) : (
          <span aria-disabled="true" className={cn(base, "cursor-not-allowed bg-muted text-muted-foreground")}>
            <ScanLine className="size-5" aria-hidden />
            AR not available
          </span>
        )}
      </div>
      {!hasModel && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          The restaurant hasn&apos;t added a 3D model for this dish yet.
        </p>
      )}
    </section>
  );
}
