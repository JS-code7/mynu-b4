"use client";

import type { ForecastPoint } from "@/lib/admin/types";
import { ChartFrame, niceMax } from "./chart-frame";

interface ForecastChartProps {
  data: ForecastPoint[];
  unit: string;
}

/** Solid line = recorded actuals. Dashed line and shaded band = model estimate. */
export function ForecastChart({ data, unit }: ForecastChartProps) {
  const max = niceMax(Math.max(...data.map((d) => d.high ?? d.actual ?? 0), 1));
  const actual = data.map((d, i) => ({ i, v: d.actual })).filter((p): p is { i: number; v: number } => p.v !== undefined);
  const forecast = data.map((d, i) => ({ i, v: d.forecast, lo: d.low, hi: d.high })).filter((p) => p.v !== undefined);
  const lastActual = actual[actual.length - 1];

  return (
    <ChartFrame
      labels={data.map((d) => d.label)}
      max={max}
      mode="line"
      formatTick={(v) => String(Math.round(v))}
      summary={`Demand chart: ${actual.length} days of recorded orders followed by an estimated forecast, sample data.`}
      tableHeaders={["Actual", "Forecast (estimate)", "Range (estimate)"]}
      tableRows={data.map((d) => ({
        label: d.label,
        cells: [
          d.actual !== undefined ? String(d.actual) : "—",
          d.forecast !== undefined ? String(d.forecast) : "—",
          d.low !== undefined && d.high !== undefined ? `${d.low}–${d.high}` : "—",
        ],
      }))}
      tooltip={(i) => {
        const d = data[i];
        return (
          <div className="flex flex-col gap-0.5 tabular-nums">
            {d.actual !== undefined ? (
              <p>
                Actual: {d.actual} {unit}
              </p>
            ) : null}
            {d.forecast !== undefined ? (
              <p className="text-honey">
                Estimate: {d.forecast} {unit}
                {d.low !== undefined ? ` (${d.low}–${d.high})` : ""}
              </p>
            ) : null}
          </div>
        );
      }}
    >
      {({ x, y }) => {
        const band = forecast.filter((p) => p.hi !== undefined && p.lo !== undefined);
        const bandPath = band.length
          ? `M${band.map((p) => `${x(p.i)},${y(p.hi!)}`).join(" L")} L${[...band].reverse().map((p) => `${x(p.i)},${y(p.lo!)}`).join(" L")} Z`
          : "";
        const forecastLine = `M${forecast.map((p) => `${x(p.i)},${y(p.v!)}`).join(" L")}`;
        const actualLine = `M${actual.map((p) => `${x(p.i)},${y(p.v)}`).join(" L")}`;
        return (
          <>
            {bandPath ? <path d={bandPath} className="fill-honey/20" /> : null}
            {lastActual ? <line x1={x(lastActual.i)} x2={x(lastActual.i)} y1={0} y2={100} strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" className="stroke-cocoa/30" /> : null}
            <path d={forecastLine} fill="none" strokeWidth={2.5} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" strokeLinecap="round" className="stroke-honey" />
            <path d={actualLine} fill="none" strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" className="stroke-cocoa" />
          </>
        );
      }}
    </ChartFrame>
  );
}

export function ForecastLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-0.5 w-6 bg-cocoa" /> Actual (recorded)
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-0.5 w-6 border-t-2 border-dashed border-honey" /> Forecast (estimate)
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-3 w-6 rounded-sm bg-honey/25" /> Likely range
      </li>
    </ul>
  );
}
