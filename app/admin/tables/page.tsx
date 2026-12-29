import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { TablesWorkspace } from "@/components/admin/tables-workspace";
import { SAMPLE_NOW, sampleOrders, sampleTables } from "@/lib/admin/fixtures/operations";

export const metadata = { title: "Tables" };

export default function AdminTablesPage() {
  return (
    <>
      <PageHeader title="Tables" description="Live floor plan, dining sessions and table QR codes." />
      <SampleDataNotice />
      <TablesWorkspace initialTables={sampleTables} orders={sampleOrders} now={SAMPLE_NOW} />
    </>
  );
}
