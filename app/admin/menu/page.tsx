import { MenuWorkspace } from "@/components/admin/menu-workspace";
import { PageHeader, SampleDataNotice } from "@/components/admin/page-header";
import { sampleIngredients } from "@/lib/admin/fixtures/ingredients";
import { sampleMenuCategories, sampleMenuItems } from "@/lib/admin/fixtures/menu";

export const metadata = { title: "Menu" };

export default function AdminMenuPage() {
  return (
    <>
      <PageHeader title="Menu" description="Dishes, categories, availability, recipes and 3D assets." />
      <SampleDataNotice>These dishes mirror the customer demo menu and are not read from your database.</SampleDataNotice>
      <MenuWorkspace initialItems={sampleMenuItems} initialCategories={sampleMenuCategories} ingredients={sampleIngredients} />
    </>
  );
}
