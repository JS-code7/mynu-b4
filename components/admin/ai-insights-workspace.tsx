"use client";

import { ArrowDownRight, ArrowUpRight, Minus, PackageSearch, TrendingUp, Trash2 } from "lucide-react";
import { useState } from "react";
import type { AiRecommendation, DishTrend, ForecastPoint, Ingredient, WasteRecord } from "@/lib/admin/types";
import { formatQty } from "@/lib/admin/stock";
import { cn, formatMoney } from "@/lib/utils";
import { AiRecommendationCard, DataKind } from "./ai-recommendation-card";
import { ForecastChart, ForecastLegend } from "./forecast-chart";
import { Card } from "./page-header";
import { UNSAVED_NOTICE, useToast } from "./toast";

interface Consumption {
  ingredientId: string;
  name: string;
  unit: Ingredient["unit"];
  last7: number;
  next7: number;
}

interface AiInsightsWorkspaceProps {
  demand: ForecastPoint[];
  recommendations: AiRecommendation[];
  ingredients: Ingredient[];
  consumption: Consumption[];
  waste: WasteRecord[];
  trends: DishTrend[];
  onAddToPurchaseList?: (r: AiRecommendation) => void | Promise<void>;
}

export function AiInsightsWorkspace({ demand, recommendations, ingredients, consumption, waste, trends, onAddToPurchaseList }: AiInsightsWorkspaceProps) {
  const { notify } = useToast();
  const [added, setAdded] = useState<Set<string>>(new Set());

  const costOf = (r: AiRecommendation) => Math.round((ingredients.find((i) => i.id === r.ingredientId)?.unitCost ?? 0) * r.recommendedReplenishment);
  const needing = recommendations.filter((r) => r.recommendedReplenishment > 0);
  const estimatedSpend = needing.reduce((s, r) => s + costOf(r), 0);
  const forecastOrders = demand.reduce((s, d) => s + (d.forecast !== undefined && d.actual === undefined ? d.forecast : 0), 0);
  const wasteCost = waste.reduce((s, w) => s + w.cost, 0);
  const maxConsumption = Math.max(...consumption.map((c) => Math.max(c.last7, c.next7)), 1);

  const add = (r: AiRecommendation) => {
    setAdded((s) => new Set(s).add(r.ingredientId));
    void onAddToPurchaseList?.(r);
    notify(UNSAVED_NOTICE);
  };

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Summary" className="grid gap-3 sm:grid-cols-3">
        <Summary icon={TrendingUp} label="Forecast orders, next 7 days" value={`≈ ${forecastOrders}`} kind="estimate" />
        <Summary icon={PackageSearch} label="Ingredients predicted to run short" value={String(needing.length)} kind="estimate" />
        <Summary icon={Trash2} label="Waste cost, last 7 days" value={formatMoney(wasteCost)} kind="actual" />
      </section>

      <Card
        title="Demand forecast"
        description="Orders per day. Solid line is recorded; dashed line is the model's estimate."
        actions={<DataKind kind="estimate" />}
      >
        <div className="flex flex-col gap-4">
          <ForecastLegend />
          <ForecastChart data={demand} unit="orders" />
        </div>
      </Card>

      <section aria-labelledby="rec-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="rec-title" className="font-serif text-2xl">
              Recommended purchases
            </h2>
            <p className="text-sm text-muted-foreground">
              Replenishment = forecast need + reserved stock − current stock. Estimated spend{" "}
              <strong className="text-foreground tabular-nums">{formatMoney(estimatedSpend)}</strong> <DataKind kind="estimate" />
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {recommendations.map((r) => (
            <AiRecommendationCard key={r.ingredientId} recommendation={r} added={added.has(r.ingredientId)} onAdd={add} />
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Ingredient consumption" description="Last 7 days (actual) against the next 7 days (estimate)">
          <ul className="flex flex-col gap-4">
            {consumption.map((c) => (
              <li key={c.ingredientId} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {formatQty(c.last7, c.unit)} → {formatQty(c.next7, c.unit)}
                  </span>
                </div>
                <div className="flex flex-col gap-1" aria-hidden>
                  <span className="h-2 rounded-full bg-cocoa" style={{ width: `${(c.last7 / maxConsumption) * 100}%` }} />
                  <span className="h-2 rounded-full border border-dashed border-honey bg-honey/30" style={{ width: `${(c.next7 / maxConsumption) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-cocoa" /> Actual
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border border-dashed border-honey bg-honey/30" /> Estimate
            </span>
          </p>
        </Card>

        <div className="flex flex-col gap-6">
          <Card title="Waste analysis" description="Recorded waste, last 7 days" actions={<DataKind kind="actual" />}>
            <ul className="divide-y divide-border">
              {waste.map((w) => (
                <li key={w.ingredientId + w.reason} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{w.name}</p>
                    <p className="text-xs text-muted-foreground">{w.reason}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p>{formatQty(w.quantity, w.unit)}</p>
                    <p className="text-xs text-muted-foreground">{formatMoney(w.cost)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Dish trends" description="Orders in the last 7 days and change versus the week before" actions={<DataKind kind="actual" />}>
            <ul className="flex flex-col gap-2.5">
              {trends.map((t) => {
                const Icon = t.changePercent > 0 ? ArrowUpRight : t.changePercent < 0 ? ArrowDownRight : Minus;
                return (
                  <li key={t.dishId} className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium">{t.name}</span>
                    <span className="flex items-center gap-3 tabular-nums">
                      <span className="text-muted-foreground">{t.orders} orders</span>
                      <span className={cn("inline-flex w-16 items-center justify-end gap-0.5 font-medium", t.changePercent >= 0 ? "text-sage-ink" : "text-terracotta-ink")}>
                        <Icon className="size-4" aria-hidden />
                        {t.changePercent > 0 ? "+" : ""}
                        {t.changePercent}%
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Summary({ icon: Icon, label, value, kind }: { icon: typeof TrendingUp; label: string; value: string; kind: "actual" | "estimate" }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-4 shadow-soft">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-honey/25 text-honey-ink">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>{label}</span> <DataKind kind={kind} />
        </p>
        <p className="font-serif text-3xl leading-tight tabular-nums">{value}</p>
      </div>
    </div>
  );
}
