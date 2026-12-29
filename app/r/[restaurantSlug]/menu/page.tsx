import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MenuExperience } from "@/components/menu-experience";
import { MenuSkeleton } from "@/components/states";
import { isDemoData, repository } from "@/lib/data/repository";

export const metadata = { title: "Menu" };

async function Menu({ params }: { params: Promise<{ restaurantSlug: string }> }) {
  const { restaurantSlug } = await params;
  const [restaurant, menu] = await Promise.all([
    repository.getRestaurant(restaurantSlug),
    repository.getMenu(restaurantSlug),
  ]);
  if (!restaurant || !menu) notFound();
  return <MenuExperience restaurant={restaurant} menu={menu} isDemoData={isDemoData} />;
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/menu">) {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <Menu params={props.params} />
    </Suspense>
  );
}
