"use client";

import Link from "next/link";
import { Hand, Move3d, ScanLine, Smartphone, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Dish, Restaurant } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { DietaryMarker } from "./dietary-marker";
import { FoodModelViewer, type FoodModelViewerHandle } from "./food-model-viewer";

interface ViewProps {
  restaurant: Restaurant;
  dish: Dish;
}

function ImmersiveFrame({ restaurant, dish, children }: ViewProps & { children: React.ReactNode }) {
  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(ellipse_at_center,var(--soft-white)_0%,var(--cream)_55%,var(--blush)_130%)]">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 flex-col">
          <span className="flex items-center gap-2">
            <DietaryMarker type={dish.dietary} />
            <span className="truncate font-serif text-xl text-foreground">{dish.name}</span>
          </span>
          <span className="text-sm text-muted-foreground">{formatMoney(dish.price, restaurant.currency, restaurant.locale)}</span>
        </div>
        <Link
          href={`/r/${restaurant.slug}/dish/${dish.id}`}
          aria-label="Close and return to dish"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-soft-white/90 text-cocoa shadow-soft ring-1 ring-border"
        >
          <X className="size-5" aria-hidden />
        </Link>
      </div>
      {children}
    </main>
  );
}

export function ThreeDView({ restaurant, dish }: ViewProps) {
  return (
    <ImmersiveFrame restaurant={restaurant} dish={dish}>
      <FoodModelViewer model={dish.model} dishName={dish.name} fallbackImageUrl={dish.imageUrl} className="flex-1" />
      {dish.model && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <p className="inline-flex items-center gap-2 rounded-full bg-ink/80 px-4 py-2 text-sm text-soft-white backdrop-blur">
            <Move3d className="size-4" aria-hidden />
            Drag to rotate · pinch to zoom
          </p>
          {dish.model.arEnabled && (
            <Link
              href={`/r/${restaurant.slug}/dish/${dish.id}/ar`}
              className="pointer-events-auto inline-flex min-h-12 items-center gap-2 rounded-full bg-honey px-6 font-medium text-ink shadow-plate"
            >
              <ScanLine className="size-5" aria-hidden />
              View on your table
            </Link>
          )}
        </div>
      )}
    </ImmersiveFrame>
  );
}

export function ArView({ restaurant, dish }: ViewProps) {
  const viewer = useRef<FoodModelViewerHandle>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const arConfigured = Boolean(dish.model?.arEnabled);

  const launch = async () => {
    setLaunchError(null);
    try {
      await viewer.current?.activateAR();
    } catch {
      setLaunchError("AR couldn't start. Try again, or use the 3D view instead.");
    }
  };

  return (
    <ImmersiveFrame restaurant={restaurant} dish={dish}>
      <FoodModelViewer
        ref={viewer}
        model={arConfigured ? dish.model : undefined}
        dishName={dish.name}
        fallbackImageUrl={dish.imageUrl}
        showControls={false}
        onArAvailabilityChange={setAvailable}
        className="flex-1"
      />
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col gap-4 rounded-t-xl bg-card p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-plate ring-1 ring-border">
        <h1 className="font-serif text-2xl text-foreground">Place it on your table</h1>
        <ol className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
          <li className="flex gap-3">
            <Smartphone className="size-5 shrink-0 text-cocoa" aria-hidden />
            Point your camera at the table and move your phone slowly.
          </li>
          <li className="flex gap-3">
            <Hand className="size-5 shrink-0 text-cocoa" aria-hidden />
            Tap to place the dish, then drag to move or twist to rotate.
          </li>
        </ol>

        <p
          role="status"
          className={cn(
            "rounded-lg px-3 py-2 text-sm leading-relaxed",
            available ? "bg-sage/20 text-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {!arConfigured
            ? "AR isn't set up for this dish yet."
            : available === null
              ? "Checking whether your device supports AR…"
              : available
                ? "Your device is ready for AR."
                : "AR isn't available on this device or browser. Try Chrome on Android or Safari on iPhone — or use the 3D view."}
        </p>
        {launchError && (
          <p role="alert" className="text-sm text-terracotta">
            {launchError}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={launch}
            disabled={!available}
            className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 font-medium text-primary-foreground shadow-plate transition hover:bg-primary/90 disabled:opacity-45"
          >
            <ScanLine className="size-5" aria-hidden />
            Launch AR
          </button>
          {dish.model && (
            <Link
              href={`/r/${restaurant.slug}/dish/${dish.id}/3d`}
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-soft-white px-5 font-medium text-foreground ring-1 ring-border"
            >
              3D view
            </Link>
          )}
        </div>
      </div>
    </ImmersiveFrame>
  );
}
