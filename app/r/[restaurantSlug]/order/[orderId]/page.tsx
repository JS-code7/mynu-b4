import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OrderConfirmation } from "@/components/order-confirmation";
import { LoadingState } from "@/components/states";
import { repository } from "@/lib/data/repository";

export const metadata = { title: "Order placed" };

async function Confirmation({ params }: { params: Promise<{ restaurantSlug: string; orderId: string }> }) {
  const { restaurantSlug, orderId } = await params;
  const [restaurant, order] = await Promise.all([
    repository.getRestaurant(restaurantSlug),
    repository.getOrder(restaurantSlug, orderId),
  ]);
  if (!restaurant || !order) notFound();
  return <OrderConfirmation order={order} restaurant={restaurant} />;
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/order/[orderId]">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" label="Finding your order" />}>
      <Confirmation params={props.params} />
    </Suspense>
  );
}
