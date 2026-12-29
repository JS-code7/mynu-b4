"use client";

import { Check, ListPlus, Sparkles } from "lucide-react";
import { formatQty } from "@/lib/admin/stock";
import type { AiRecommendation, StatusTone } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { StatusBadge } from "./status-badge";

const CONFIDENCE: Record<AiRecommendation["confidence"], { label: string; tone: StatusTone }> = {
  high: { label: "High confidence", tone: "success" },
  medium: { label: "Medium confidence", tone: "warning" },
  low: { label: "Low confidence", tone: "danger" },
};

/** Small tag that keeps recorded numbers visibly separate from model estimates. */
export function DataKind({ kind }: { kind: "actual" | "estimate" }) {
  return kind === "actual" ? (
    <span className="rounded-sm bg-ink/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink/75 uppercase">Actual</span>
  ) : (
    <span className="rounded-sm border border-dashed border-honey-ink/60 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-honey-ink uppercase">Estimate</span>
  );
}

interface AiRecommendationCardProps {
  recommendation: AiRecommendation;
  added: boolean;
  onAdd: (r: AiRecommendation) => void;
}

export function AiRecommendationCard({ recommendation: r, added, onAdd }: AiRecommendationCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 shadow-soft">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium text-honey-ink">
            <Sparkles className="size-3.5" aria-hidden /> Suggested purchase
          </p>
          <h3 className="mt-0.5 font-serif text-2xl tracking-wide">{r.ingredientName}</h3>
        </div>
        <StatusBadge tone={CONFIDENCE[r.confidence].tone}>{CONFIDENCE[r.confidence].label}</StatusBadge>
      </header>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <Figure label="Current stock" value={formatQty(r.currentStock, r.unit)} kind="actual" />
        <Figure label="Reserved" value={formatQty(r.reservedStock, r.unit)} kind="actual" />
        <Figure label="Forecast need (7 days)" value={formatQty(r.forecastRequirement, r.unit)} kind="estimate" />
        <Figure label="Recommended to buy" value={formatQty(r.recommendedReplenishment, r.unit)} kind="estimate" emphasis />
      </dl>

      <div>
        <p className="text-xs font-medium text-muted-foreground">Reason</p>
        <p className="mt-1 text-sm text-pretty">&ldquo;{r.reason}&rdquo;</p>
      </div>

      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">What drives this estimate</p>
        <ul className="flex flex-col gap-1.5">
          {r.drivers.map((d) => (
            <li key={d.label} className="flex items-center gap-2 text-xs">
              <span className="w-36 shrink-0 truncate">{d.label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
                <span className="block h-full rounded-full bg-honey" style={{ width: `${Math.round(d.share * 100)}%` }} />
              </span>
              <span className="w-9 text-right tabular-nums">{Math.round(d.share * 100)}%</span>
            </li>
          ))}
        </ul>
      </div>

      <footer className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
        <p className="text-xs text-muted-foreground">Estimate. Check pack sizes and lead times with your supplier.</p>
        <Button size="sm" variant={added ? "secondary" : "primary"} disabled={added || r.recommendedReplenishment <= 0} onClick={() => onAdd(r)}>
          {added ? <Check className="size-4" aria-hidden /> : <ListPlus className="size-4" aria-hidden />}
          {added ? "On purchase list" : "Add to list"}
        </Button>
      </footer>
    </article>
  );
}

function Figure({ label, value, kind, emphasis }: { label: string; value: string; kind: "actual" | "estimate"; emphasis?: boolean }) {
  return (
    <div className={cn("rounded-lg px-3 py-2", kind === "estimate" ? "border border-dashed border-honey/60 bg-honey/10" : "bg-muted", emphasis && "bg-honey/25")}>
      <dt className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <span>{label}</span>
        <DataKind kind={kind} />
      </dt>
      <dd className={cn("mt-0.5 tabular-nums", emphasis ? "font-serif text-xl" : "font-medium")}>{value}</dd>
    </div>
  );
}
