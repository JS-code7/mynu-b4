import Image from "next/image";
import Link from "next/link";
import { TriangleAlert, UtensilsCrossed } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function LoadingState({ label = "Setting the table", className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-col items-center justify-center gap-5 py-24", className)}>
      <div className="relative size-20">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-blush border-t-cocoa [animation-duration:1.4s]" />
        <span className="absolute inset-3 rounded-full bg-blush/50" />
      </div>
      <p className="font-serif text-lg italic text-muted-foreground">{label}…</p>
    </div>
  );
}

export function MenuSkeleton() {
  return (
    <div role="status" aria-label="Loading menu" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <div className="h-16 w-full animate-pulse rounded-lg bg-blush/40" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-blush/40" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-xl bg-card p-3">
            <div className="aspect-square animate-pulse rounded-full bg-blush/40" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-blush/40" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-blush/30" />
          </div>
        ))}
      </div>
    </div>
  );
}

interface StateProps {
  title: string;
  description?: ReactNode;
  action?: { href: string; label: string };
  children?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, action, children, className }: StateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-4 px-6 py-16 text-center", className)}>
      <div className="flex size-20 items-center justify-center rounded-full bg-blush/50 text-cocoa">
        <UtensilsCrossed className="size-8" aria-hidden />
      </div>
      <h2 className="text-balance font-serif text-2xl text-foreground">{title}</h2>
      {description && <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      {action && (
        <Link
          href={action.href}
          className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          {action.label}
        </Link>
      )}
      {children}
    </div>
  );
}

export function ErrorState({ title, description, action, children, className }: StateProps) {
  return (
    <div
      role="alert"
      className={cn("flex flex-col items-center gap-4 px-6 py-16 text-center", className)}
    >
      <div className="flex size-20 items-center justify-center rounded-full bg-terracotta/15 text-terracotta">
        <TriangleAlert className="size-8" aria-hidden />
      </div>
      <h2 className="text-balance font-serif text-2xl text-foreground">{title}</h2>
      {description && <div className="max-w-sm text-pretty leading-relaxed text-muted-foreground">{description}</div>}
      {action && (
        <Link
          href={action.href}
          className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          {action.label}
        </Link>
      )}
      {children}
    </div>
  );
}

export function SampleDataNotice({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-dashed border-cocoa/30 bg-soft-white/70 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
      <Image src="/images/restaurant-logo.png" alt="" width={20} height={20} className="mt-0.5 rounded-full" />
      <span>{children}</span>
    </p>
  );
}
