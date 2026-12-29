import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { RestaurantHeader } from "@/components/restaurant-header";
import { LoadingState } from "@/components/states";
import { repository } from "@/lib/data/repository";

export const metadata = { title: "Checkout" };

async function Checkout({ params }: { params: Promise<{ restaurantSlug: string }> }) {
  const { restaurantSlug } = await params;
  const restaurant = await repository.getRestaurant(restaurantSlug);
  if (!restaurant) notFound();
  return (
    <div className="mx-auto min-h-dvh max-w-2xl">
      <RestaurantHeader restaurant={restaurant} backHref={`/r/${restaurant.slug}/cart`} title="Checkout" />
      <main className="px-5 pb-10 pt-2">
        <CheckoutForm restaurant={restaurant} />
      </main>
    </div>
  );
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/checkout">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" />}>
      <Checkout params={props.params} />
    </Suspense>
  );
}
