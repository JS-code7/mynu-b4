import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RestaurantWelcome } from "@/components/restaurant-welcome";
import { ErrorState, LoadingState } from "@/components/states";
import { repository } from "@/lib/data/repository";

export const metadata = { title: "Welcome" };

async function Welcome({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const session = await repository.getTableSession(token);
  if (!session) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center px-5">
        <ErrorState
          title="This table code isn't active"
          description="The QR code may have been replaced. Please ask a member of staff for help."
        />
      </main>
    );
  }
  const restaurant = await repository.getRestaurant(session.restaurantSlug);
  if (!restaurant) notFound();
  return <RestaurantWelcome restaurant={restaurant} session={session} />;
}

export default function Page(props: PageProps<"/q/[token]">) {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh" />}>
      <Welcome params={props.params} />
    </Suspense>
  );
}
