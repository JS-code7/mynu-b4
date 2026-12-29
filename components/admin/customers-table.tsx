"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/admin/format";
import type { CustomerRecord, StatusTone } from "@/lib/admin/types";
import { formatMoney } from "@/lib/utils";
import { EmptyRow } from "./page-header";
import { StatusBadge } from "./status-badge";

const TAG: Record<NonNullable<CustomerRecord["tag"]>, { label: string; tone: StatusTone }> = {
  vip: { label: "VIP", tone: "warning" },
  regular: { label: "Regular", tone: "success" },
  new: { label: "New", tone: "info" },
};

export function CustomersTable({ customers }: { customers: CustomerRecord[] }) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => !q || c.name.toLowerCase().includes(q) || c.favouriteDish.toLowerCase().includes(q));
  }, [customers, query]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full max-w-sm">
        <label htmlFor="cust-search" className="sr-only">
          Search customers
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input id="cust-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or favourite dish" className="min-h-10 w-full rounded-full border border-border bg-card pr-4 pl-9 text-sm" />
      </div>

      {visible.length === 0 ? (
        <EmptyRow>No customers match your search.</EmptyRow>
      ) : (
        <div className="relative overflow-x-auto rounded-lg border border-border bg-card shadow-soft">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th scope="col" className="px-4 py-2.5 font-medium">Customer</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Phone</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Visits</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Total spend</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Favourite</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Last visit</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-medium">
                    <span className="flex items-center gap-2">
                      {c.name}
                      {c.tag ? <StatusBadge tone={TAG[c.tag].tone}>{TAG[c.tag].label}</StatusBadge> : null}
                    </span>
                  </th>
                  <td className="px-3 py-3 text-muted-foreground tabular-nums">{c.phone}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{c.visits}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{formatMoney(c.totalSpend)}</td>
                  <td className="px-3 py-3">{c.favouriteDish}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{formatDate(c.lastVisit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
