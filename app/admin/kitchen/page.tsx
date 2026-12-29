import { KitchenBoard } from "@/components/admin/kitchen-board";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { SAMPLE_NOW, sampleKotTickets } from "@/lib/admin/fixtures/operations";

export const metadata = { title: "Kitchen Display" };

export default function AdminKitchenPage() {
  return (
    <>
      <PageHeader title="Kitchen display" description="Live tickets for the pass. Tap to accept, start and finish." />
      <SampleDataNotice>
        Tickets and elapsed times are fixtures frozen at 1:10 pm. Enable the live clock once tickets come from your orders feed.
      </SampleDataNotice>
      <KitchenBoard initialTickets={sampleKotTickets} now={SAMPLE_NOW} />
    </>
  );
}
