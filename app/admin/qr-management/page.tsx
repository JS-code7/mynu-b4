import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { QrManager } from "@/components/admin/qr-manager";
import { sampleTables } from "@/lib/admin/fixtures/operations";
import { demoRestaurant } from "@/lib/data/demo-data";

export const metadata = { title: "QR Management" };

export default function AdminQrManagementPage() {
  return (
    <>
      <PageHeader title="QR management" description="Generate, print and revoke the QR code on each table." />
      <SampleDataNotice>Tokens are fixtures. Real tokens must be issued and stored by your backend.</SampleDataNotice>
      <QrManager initialTables={sampleTables} restaurant={{ name: demoRestaurant.name, logoUrl: demoRestaurant.logoUrl }} />
    </>
  );
}
