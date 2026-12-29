import { Suspense } from "react";
import { notFound } from "next/navigation";
import { OrderTracker } from "@/components/order-tracker";
import { RestaurantHeader } from "@/components/restaurant-header";
import { LoadingState } from "@/components/states";
import { repository } from "@/lib/data/repository";

export const metadata = { title: "Track order" };

async function Tracking({ params }: { params: Promise<{ restaurantSlug: string; orderId: string }> }) {
  const { restaurantSlug, orderId } = await params;
  const [restaurant, order] = await Promise.all([
    repository.getRestaurant(restaurantSlug),
    repository.getOrder(restaurantSlug, orderId),
  ]);
  if (!restaurant || !order) notFound();
  return (
    <div className="mx-auto min-h-dvh max-w-2xl">
      <RestaurantHeader
        restaurant={restaurant}
        backHref={`/r/${restaurant.slug}/order/${order.id}`}
        title="Order status"
      />
      <main className="px-5 pb-10 pt-2">
        <OrderTracker initialOrder={order} locale={restaurant.locale} />
      </main>
    </div>
  );
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/order/[orderId]/track">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" label="Checking with the kitchen" />}>
      <Tracking params={props.params} />
    </Suspense>
  );
}
