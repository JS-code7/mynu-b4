import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArView } from "@/components/immersive-views";
import { LoadingState } from "@/components/states";
import { getDish } from "@/lib/data/repository";

export const metadata = { title: "View in AR" };

async function View({ params }: { params: Promise<{ restaurantSlug: string; dishId: string }> }) {
  const { restaurantSlug, dishId } = await params;
  const found = await getDish(restaurantSlug, dishId);
  if (!found) notFound();
  return <ArView restaurant={found.restaurant} dish={found.dish} />;
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/dish/[dishId]/ar">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" label="Checking your device" />}>
      <View params={props.params} />
    </Suspense>
  );
}
