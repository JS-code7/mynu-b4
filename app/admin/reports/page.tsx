import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { ReportsWorkspace } from "@/components/admin/reports-workspace";
import { sampleIngredients } from "@/lib/admin/fixtures/ingredients";
import { sampleOrders } from "@/lib/admin/fixtures/operations";

export const metadata = { title: "Reports" };

export default function AdminReportsPage() {
  return (
    <>
      <PageHeader title="Reports" description="Export sales, tax, payments and stock valuation." />
      <SampleDataNotice>CSV files are generated from the sample orders and ingredients in this preview.</SampleDataNotice>
      <ReportsWorkspace orders={sampleOrders} ingredients={sampleIngredients} />
    </>
  );
}
