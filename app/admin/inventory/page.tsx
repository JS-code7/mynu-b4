import { InventoryWorkspace } from "@/components/admin/inventory-workspace";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { sampleIngredients, sampleMovements } from "@/lib/admin/fixtures/ingredients";
import { sampleMenuItems } from "@/lib/admin/fixtures/menu";
import { SAMPLE_NOW } from "@/lib/admin/fixtures/operations";

export const metadata = { title: "Inventory" };

export default function AdminInventoryPage() {
  return (
    <>
      <PageHeader title="Inventory" description="Ingredient stock, reservations, purchases, waste and recipe mapping." />
      <SampleDataNotice />
      <InventoryWorkspace initialIngredients={sampleIngredients} initialMovements={sampleMovements} dishes={sampleMenuItems} now={SAMPLE_NOW} />
    </>
  );
}
