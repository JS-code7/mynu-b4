"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cartActions } from "@/lib/cart-store";
import type { Restaurant, TableSession } from "@/lib/types";

interface RestaurantWelcomeProps {
  restaurant: Restaurant;
  session: TableSession;
}

export function RestaurantWelcome({ restaurant, session }: RestaurantWelcomeProps) {
  const bind = () => cartActions.bindTable(restaurant.slug, { token: session.token, label: session.tableLabel });

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background md:flex-row">
      <div className="relative h-[52dvh] w-full md:h-auto md:min-h-dvh md:w-1/2">
        <Image
          src={restaurant.coverImageUrl}
          alt={`A table set with dishes at ${restaurant.name}`}
          fill
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent md:hidden" />
      </div>

      <section className="relative z-10 -mt-16 flex flex-1 flex-col px-5 pb-[max(2rem,env(safe-area-inset-bottom))] md:mt-0 md:justify-center md:px-16">
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 text-center md:items-start md:text-left">
          <Image
            src={restaurant.logoUrl}
            alt={`${restaurant.name} logo`}
            width={96}
            height={96}
            priority
            className="size-24 animate-rise rounded-full bg-soft-white object-cover shadow-plate ring-4 ring-background"
          />

          <div className="flex flex-col gap-2 animate-rise [animation-delay:80ms]">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa">{restaurant.tagline}</p>
            <h1 className="text-balance font-serif text-5xl leading-[1.05] text-foreground md:text-6xl">
              {restaurant.name}
            </h1>
          </div>

          <p className="text-pretty leading-relaxed text-muted-foreground animate-rise [animation-delay:160ms]">
            {restaurant.welcomeMessage}
          </p>

          <div className="flex items-center gap-4 rounded-full bg-soft-white py-2 pl-2 pr-6 shadow-soft ring-1 ring-border animate-rise [animation-delay:240ms]">
            <span className="flex size-12 items-center justify-center rounded-full bg-honey font-serif text-xl text-ink">
              {session.tableLabel}
            </span>
            <span className="flex flex-col text-left">
              <span className="text-xs uppercase tracking-widest text-muted-foreground">You&apos;re seated at</span>
              <span className="font-medium text-foreground">Table {session.tableLabel}</span>
            </span>
          </div>

          <Link
            href={`/r/${restaurant.slug}/menu`}
            onClick={bind}
            className="group inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-primary px-8 text-lg font-medium text-primary-foreground shadow-plate transition hover:bg-primary/90 animate-rise [animation-delay:320ms] md:w-auto"
          >
            Explore menu
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>

          <p className="text-sm text-muted-foreground">No app to install. Order right from this page.</p>
        </div>
      </section>
    </main>
  );
}
