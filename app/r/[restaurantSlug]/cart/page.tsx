import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CartContents } from "@/components/cart-drawer";
import { RestaurantHeader } from "@/components/restaurant-header";
import { LoadingState } from "@/components/states";
import { repository } from "@/lib/data/repository";

export const metadata = { title: "Your order" };

async function Cart({ params }: { params: Promise<{ restaurantSlug: string }> }) {
  const { restaurantSlug } = await params;
  const restaurant = await repository.getRestaurant(restaurantSlug);
  if (!restaurant) notFound();
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      <RestaurantHeader restaurant={restaurant} backHref={`/r/${restaurant.slug}/menu`} title="Your order" />
      <main className="flex flex-1 flex-col px-5 pb-8 pt-2">
        <CartContents
          restaurantSlug={restaurant.slug}
          currency={restaurant.currency}
          locale={restaurant.locale}
          taxes={restaurant.taxes}
          className="flex-1"
        />
      </main>
    </div>
  );
}

export default function Page(props: PageProps<"/r/[restaurantSlug]/cart">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" />}>
      <Cart params={props.params} />
    </Suspense>
  );
}
