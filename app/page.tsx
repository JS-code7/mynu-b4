import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LayoutDashboard, QrCode } from "lucide-react";
import { demoRestaurant, demoTableSessions } from "@/lib/data/demo-data";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center gap-8 px-5 py-12">
      <div className="flex items-center gap-4">
        <Image src={demoRestaurant.logoUrl} alt="" width={56} height={56} className="size-14 rounded-full object-cover" priority />
        <div>
          <h1 className="font-serif text-3xl text-balance">{demoRestaurant.name}</h1>
          <p className="text-sm text-muted-foreground">Smart Restaurant Ecosystem · demo</p>
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        <li>
          <Link href={`/q/${demoTableSessions[0].token}`} className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-soft transition hover:border-cocoa/40">
            <QrCode className="size-6 text-cocoa" aria-hidden />
            <span className="font-serif text-xl">Customer experience</span>
            <span className="text-sm text-muted-foreground">Scan a table QR, browse the menu, view dishes in 3D and order.</span>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-cocoa">
              Open table 12 <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </li>
        <li>
          <Link href="/admin" className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-soft transition hover:border-cocoa/40">
            <LayoutDashboard className="size-6 text-cocoa" aria-hidden />
            <span className="font-serif text-xl">Restaurant admin</span>
            <span className="text-sm text-muted-foreground">Tables, orders, kitchen display, billing, inventory and AI insights.</span>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-cocoa">
              Open dashboard <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
