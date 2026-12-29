import { OverviewDashboard } from "@/components/admin/overview-dashboard";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { sampleIngredients } from "@/lib/admin/fixtures/ingredients";
import { getOverview } from "@/lib/admin/fixtures/insights";
import { SAMPLE_NOW, sampleOrders, sampleTables } from "@/lib/admin/fixtures/operations";
import { isExpiringSoon, isLowStock } from "@/lib/admin/stock";

export const metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  const overviews = {
    today: getOverview("today"),
    yesterday: getOverview("yesterday"),
    "7d": getOverview("7d"),
    "30d": getOverview("30d"),
  };
  const alerts = sampleIngredients.filter((i) => isLowStock(i) || isExpiringSoon(i, SAMPLE_NOW));
  const recent = [...sampleOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <>
      <PageHeader title="Overview" description="Service status, sales and stock for Saffron & Clay." />
      <SampleDataNotice />
      <OverviewDashboard overviews={overviews} recentOrders={recent} tables={sampleTables} alerts={alerts} referenceNow={SAMPLE_NOW} />
    </>
  );
}
