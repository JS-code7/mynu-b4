import { BillingPanel } from "@/components/admin/billing-panel";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { sampleInvoices } from "@/lib/admin/fixtures/insights";
import { SAMPLE_NOW, sampleOrders, sampleTables } from "@/lib/admin/fixtures/operations";
import { demoRestaurant } from "@/lib/data/demo-data";

export const metadata = { title: "Billing" };

export default function AdminBillingPage() {
  return (
    <>
      <PageHeader title="Billing" description="Itemised bills, GST, discounts and payment records." />
      <SampleDataNotice>
        Payments are never marked as received in this preview. Connect a recordPayment handler to your payments service to enable it.
      </SampleDataNotice>
      <BillingPanel
        tables={sampleTables}
        orders={sampleOrders}
        invoices={sampleInvoices}
        taxes={demoRestaurant.taxes}
        restaurant={{
          name: demoRestaurant.name,
          logoUrl: demoRestaurant.logoUrl,
          address: "Sample address · replace in Settings",
          gstin: "Not configured",
        }}
        enabledMethods={["cash", "upi", "card", "other"]}
        now={SAMPLE_NOW}
      />
    </>
  );
}
