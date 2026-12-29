import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FoodDetail } from "@/components/food-detail";
import { LoadingState } from "@/components/states";
import { getDish } from "@/lib/data/repository";

export const metadata = { title: "Dish" };

async function Detail({ params }: { params: Promise<{ restaurantSlug: string; dishId: string }> }) {
  const { restaurantSlug, dishId } = await params;
  const found = await getDish(restaurantSlug, dishId);
  if (!found) notFound();
  return <FoodDetail restaurant={found.restaurant} dish={found.dish} />;
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/dish/[dishId]">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" label="Plating your dish" />}>
      <Detail params={props.params} />
    </Suspense>
  );
}
