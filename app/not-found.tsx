import { EmptyState } from "@/components/states";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md items-center px-5">
      <EmptyState
        title="We couldn't find that page"
        description="The link may be out of date. Scan the QR code on your table to start again."
        action={{ href: "/", label: "Go to start" }}
      />
    </main>
  );
}
