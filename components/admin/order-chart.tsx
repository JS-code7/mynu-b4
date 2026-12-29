"use client";

import type { SeriesPoint } from "@/lib/admin/types";
import { ChartFrame, niceMax } from "./chart-frame";

export function OrderChart({ data }: { data: SeriesPoint[] }) {
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const slot = 100 / data.length;
  const barWidth = Math.min(slot * 0.6, 8);
  return (
    <ChartFrame
      labels={data.map((d) => d.label)}
      max={max}
      mode="bar"
      formatTick={(v) => String(Math.round(v))}
      summary={`Order activity across ${data.length} periods, sample data.`}
      tableHeaders={["Orders"]}
      tableRows={data.map((d) => ({ label: d.label, cells: [String(d.value)] }))}
      tooltip={(i) => (
        <p className="tabular-nums">
          {data[i].value} {data[i].value === 1 ? "order" : "orders"}
        </p>
      )}
    >
      {({ x, y }) =>
        data.map((d, i) => (
          <rect
            key={d.label + i}
            x={x(i) - barWidth / 2}
            y={y(d.value)}
            width={barWidth}
            height={100 - y(d.value)}
            rx={0.8}
            className="fill-sage"
          />
        ))
      }
    </ChartFrame>
  );
}
