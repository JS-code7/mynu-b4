"use client";

import type { SeriesPoint } from "@/lib/admin/types";
import { formatCompactMoney } from "@/lib/admin/format";
import { formatMoney } from "@/lib/utils";
import { ChartFrame, niceMax } from "./chart-frame";

export function RevenueChart({ data }: { data: SeriesPoint[] }) {
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  return (
    <ChartFrame
      labels={data.map((d) => d.label)}
      max={max}
      mode="line"
      formatTick={(v) => formatCompactMoney(v)}
      summary={`Revenue chart across ${data.length} periods, sample data.`}
      tableHeaders={["Revenue"]}
      tableRows={data.map((d) => ({ label: d.label, cells: [formatMoney(d.value)] }))}
      tooltip={(i) => <p className="tabular-nums">{formatMoney(data[i].value)}</p>}
    >
      {({ x, y }) => {
        const pts = data.map((d, i) => `${x(i)},${y(d.value)}`);
        const line = `M${pts.join(" L")}`;
        const area = `${line} L${x(data.length - 1)},100 L${x(0)},100 Z`;
        return (
          <>
            <path d={area} className="fill-honey/25" />
            <path d={line} fill="none" strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" className="stroke-cocoa" />
          </>
        );
      }}
    </ChartFrame>
  );
}
