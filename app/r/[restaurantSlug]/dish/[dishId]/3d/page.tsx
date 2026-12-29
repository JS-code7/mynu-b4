import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ThreeDView } from "@/components/immersive-views";
import { LoadingState } from "@/components/states";
import { getDish } from "@/lib/data/repository";

export const metadata = { title: "View in 3D" };

async function View({ params }: { params: Promise<{ restaurantSlug: string; dishId: string }> }) {
  const { restaurantSlug, dishId } = await params;
  const found = await getDish(restaurantSlug, dishId);
  if (!found) notFound();
  return <ThreeDView restaurant={found.restaurant} dish={found.dish} />;
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/dish/[dishId]/3d">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" label="Preparing the 3D view" />}>
      <View params={props.params} />
    </Suspense>
  );
}
