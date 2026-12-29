import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import type { StatusTone } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

const iconTone: Record<StatusTone, string> = {
  success: "bg-sage/20 text-sage-ink",
  warning: "bg-honey/25 text-honey-ink",
  danger: "bg-terracotta/20 text-terracotta-ink",
  info: "bg-cocoa/10 text-cocoa",
  neutral: "bg-blush/50 text-ink/75",
};

interface MetricCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: StatusTone;
  /** Percent change versus the previous period. Omit when unknown. */
  changePercent?: number;
  hint?: string;
  href?: string;
}

export function MetricCard({ label, value, icon: Icon, tone = "info", changePercent, hint }: MetricCardProps) {
  const up = (changePercent ?? 0) >= 0;
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", iconTone[tone])}>
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="font-serif text-3xl leading-none text-foreground tabular-nums">{value}</p>
      <div className="flex min-h-5 items-center gap-2 text-xs text-muted-foreground">
        {changePercent !== undefined && changePercent !== 0 ? (
          <span className={cn("inline-flex items-center gap-1 font-medium", up ? "text-sage-ink" : "text-terracotta-ink")}>
            {up ? <TrendingUp className="size-3.5" aria-hidden /> : <TrendingDown className="size-3.5" aria-hidden />}
            {up ? "+" : ""}
            {changePercent}%
          </span>
        ) : null}
        {hint ? <span>{hint}</span> : null}
      </div>
    </div>
  );
}
