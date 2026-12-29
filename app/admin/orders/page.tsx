import { Suspense } from "react";
import { OrdersWorkspace } from "@/components/admin/orders-workspace";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { sampleOrders } from "@/lib/admin/fixtures/operations";

export const metadata = { title: "Orders" };

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const params = await searchParams;
  const table = typeof params.table === "string" ? params.table : undefined;
  const order = typeof params.order === "string" ? params.order : undefined;
  return <OrdersWorkspace initialOrders={sampleOrders} initialTable={table} initialOrderId={order} />;
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageHeader title="Orders" description="Every order across tables, from the first KOT to payment." />
      <SampleDataNotice />
      <Suspense fallback={<p className="py-10 text-center text-sm text-muted-foreground">Loading orders…</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}
