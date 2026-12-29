import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { demoRestaurant } from "@/lib/data/demo-data";
import { sampleNotifications } from "@/lib/admin/fixtures/insights";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Mynu" },
  description: "Restaurant operations: tables, orders, kitchen, billing, inventory and AI insights.",
  robots: { index: false, follow: false },
};

/**
 * Authentication is intentionally not handled here. Wrap this layout with the
 * project's existing staff session check when connecting the admin to the backend.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminShell
      restaurant={{
        name: demoRestaurant.name,
        logoUrl: demoRestaurant.logoUrl,
        customerMenuHref: `/r/${demoRestaurant.slug}/menu`,
      }}
      notifications={sampleNotifications}
      user={{ name: "Meera Kapoor", role: "Owner" }}
    >
      {children}
    </AdminShell>
  );
}
