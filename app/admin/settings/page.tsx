import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { SettingsWorkspace, type RestaurantSettings } from "@/components/admin/settings-workspace";
import { sampleStaff } from "@/lib/admin/fixtures/insights";
import { demoRestaurant } from "@/lib/data/demo-data";

export const metadata = { title: "Settings" };

const initial: RestaurantSettings = {
  name: demoRestaurant.name,
  tagline: demoRestaurant.tagline,
  logoUrl: demoRestaurant.logoUrl,
  address: "",
  phone: "",
  currency: demoRestaurant.currency,
  timezone: "Asia/Kolkata",
  gstin: "",
  taxes: demoRestaurant.taxes,
  invoicePrefix: "INV-2026-",
  receiptFooter: "Thank you for dining with us.",
  paymentMethods: { cash: true, upi: true, card: true, "pay-at-counter": true, other: false },
  notifications: { newOrder: true, kitchenDelay: true, lowStock: true, paymentPending: true, dailySummary: false },
};

export default function AdminSettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Restaurant profile, tax, billing, notifications, staff and permissions." />
      <SampleDataNotice>Staff and settings shown here are placeholders. Saving is not connected until you supply handlers.</SampleDataNotice>
      <SettingsWorkspace initial={initial} staff={sampleStaff} />
    </>
  );
}
