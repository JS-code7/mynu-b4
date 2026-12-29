"use client";

import { type ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function niceMax(value: number) {
  if (value <= 0) return 1;
  const exp = 10 ** Math.floor(Math.log10(value));
  const n = value / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * exp;
}

export interface ChartScale {
  /** Maps point index to 0–100 x coordinate. */
  x: (index: number) => number;
  /** Maps a value to 0–100 y coordinate (0 is top). */
  y: (value: number) => number;
  count: number;
}

interface ChartFrameProps {
  labels: string[];
  max: number;
  mode: "line" | "bar";
  formatTick: (value: number) => string;
  /** SVG children drawn in a 0–100 coordinate space. */
  children: (scale: ChartScale) => ReactNode;
  tooltip: (index: number) => ReactNode;
  /** Text alternative for assistive tech: a short description of the chart. */
  summary: string;
  tableRows: { label: string; cells: string[] }[];
  tableHeaders: string[];
  height?: string;
  className?: string;
}

const TICKS = [1, 0.75, 0.5, 0.25, 0];

/**
 * Lightweight responsive chart canvas. Labels and tooltips are HTML so text never scales
 * with the SVG, and a hidden data table mirrors the values for screen readers.
 */
export function ChartFrame({
  labels,
  max,
  mode,
  formatTick,
  children,
  tooltip,
  summary,
  tableRows,
  tableHeaders,
  height = "h-56",
  className,
}: ChartFrameProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const x = (i: number) => (mode === "bar" ? ((i + 0.5) / n) * 100 : n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - Math.min(1, Math.max(0, v / max)) * 100;

  const onMove = (clientX: number) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const f = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setHover(mode === "bar" ? Math.min(n - 1, Math.floor(f * n)) : Math.round(f * (n - 1)));
  };

  const hoverX = hover === null ? 0 : x(hover);
  const flip = hoverX > 60;
  const labelStep = n > 12 ? Math.ceil(n / 8) : n > 8 ? 2 : 1;

  return (
    <figure className={cn("relative w-full", className)}>
      <figcaption className="sr-only">{summary}</figcaption>
      <div className="flex gap-2">
        <div aria-hidden className={cn("flex w-12 shrink-0 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums", height)}>
          {TICKS.map((t) => (
            <span key={t} className="-my-1.5 leading-none">
              {formatTick(max * t)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            ref={areaRef}
            className={cn("relative touch-pan-y", height)}
            onPointerMove={(e) => onMove(e.clientX)}
            onPointerLeave={() => setHover(null)}
          >
            {TICKS.map((t) => (
              <div key={t} aria-hidden className="absolute inset-x-0 border-t border-dashed border-border" style={{ top: `${(1 - t) * 100}%` }} />
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {children({ x, y, count: n })}
            </svg>
            {hover !== null ? (
              <>
                <div aria-hidden className="absolute inset-y-0 w-px bg-cocoa/40" style={{ left: `${hoverX}%` }} />
                <div
                  className={cn(
                    "pointer-events-none absolute top-2 z-10 min-w-36 rounded-lg bg-ink px-3 py-2 text-xs text-soft-white shadow-plate",
                    flip ? "-translate-x-[calc(100%+0.75rem)]" : "translate-x-3",
                  )}
                  style={{ left: `${hoverX}%` }}
                >
                  <p className="mb-1 font-semibold">{labels[hover]}</p>
                  {tooltip(hover)}
                </div>
              </>
            ) : null}
          </div>
          <div aria-hidden className="mt-2 flex text-xs text-muted-foreground">
            {labels.map((label, i) => (
              <span
                key={label + i}
                className={cn("min-w-0 flex-1 truncate", mode === "bar" ? "text-center" : i === 0 ? "text-left" : i === n - 1 ? "text-right" : "text-center", i % labelStep !== 0 && "invisible")}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="sr-only">
      <table>
        <thead>
          <tr>
            <th scope="col">Period</th>
            {tableHeaders.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableRows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              {r.cells.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}
