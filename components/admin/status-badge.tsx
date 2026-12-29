import type { ReactNode } from "react";
import type { StatusTone } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

export const toneClasses: Record<StatusTone, { badge: string; dot: string; border: string; soft: string }> = {
  success: { badge: "bg-sage/20 text-sage-ink", dot: "bg-sage", border: "border-sage", soft: "bg-sage/10" },
  warning: { badge: "bg-honey/25 text-honey-ink", dot: "bg-honey", border: "border-honey", soft: "bg-honey/10" },
  danger: { badge: "bg-terracotta/20 text-terracotta-ink", dot: "bg-terracotta", border: "border-terracotta", soft: "bg-terracotta/10" },
  info: { badge: "bg-cocoa/10 text-cocoa", dot: "bg-cocoa", border: "border-cocoa", soft: "bg-cocoa/5" },
  neutral: { badge: "bg-blush/50 text-ink/75", dot: "bg-ink/40", border: "border-border", soft: "bg-muted" },
};

interface StatusBadgeProps {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
  size?: "sm" | "md";
}

/** Status is always conveyed by a text label as well as colour. */
export function StatusBadge({ tone, children, className, size = "sm" }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
        toneClasses[tone].badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", toneClasses[tone].dot)} aria-hidden />
      {children}
    </span>
  );
}
