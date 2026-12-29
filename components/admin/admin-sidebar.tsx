"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { ADMIN_NAV, isNavActive } from "@/lib/admin/nav";
import { cn } from "@/lib/utils";

export interface SidebarRestaurant {
  name: string;
  logoUrl: string;
  customerMenuHref: string;
}

interface SidebarContentProps {
  restaurant: SidebarRestaurant;
  collapsed?: boolean;
  onNavigate?: () => void;
}

function SidebarContent({ restaurant, collapsed = false, onNavigate }: SidebarContentProps) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <Link
        href="/admin"
        onClick={onNavigate}
        className={cn("flex items-center gap-3 px-4 py-5", collapsed && "justify-center px-0")}
      >
        <Image
          src={restaurant.logoUrl}
          alt=""
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-full bg-soft-white object-cover"
        />
        {collapsed ? <span className="sr-only">{restaurant.name} admin</span> : (
          <span className="min-w-0">
            <span className="block truncate font-serif text-lg leading-tight text-soft-white">{restaurant.name}</span>
            <span className="block text-xs text-soft-white/70">Restaurant admin</span>
          </span>
        )}
      </Link>

      <nav aria-label="Admin modules" className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <ul className="flex flex-col gap-1">
          {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
            const active = isNavActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? label : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-honey text-ink"
                      : "text-soft-white/80 hover:bg-soft-white/10 hover:text-soft-white",
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  {collapsed ? <span className="sr-only">{label}</span> : <span className="truncate">{label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-soft-white/10 p-3">
        <Link
          href={restaurant.customerMenuHref}
          onClick={onNavigate}
          title={collapsed ? "Open customer menu" : undefined}
          className={cn(
            "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-soft-white/80 transition hover:bg-soft-white/10 hover:text-soft-white",
            collapsed && "justify-center px-0",
          )}
        >
          <ExternalLink className="size-4 shrink-0" aria-hidden />
          {collapsed ? <span className="sr-only">Open customer menu</span> : "Open customer menu"}
        </Link>
      </div>
    </div>
  );
}

interface AdminSidebarProps {
  restaurant: SidebarRestaurant;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function AdminSidebar({ restaurant, collapsed, onToggleCollapsed }: AdminSidebarProps) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col bg-ink transition-[width] duration-200 lg:flex",
        collapsed ? "w-[4.5rem]" : "w-64",
      )}
    >
      <div className="min-h-0 flex-1">
        <SidebarContent restaurant={restaurant} collapsed={collapsed} />
      </div>
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-pressed={collapsed}
        className="mx-3 mb-3 flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm text-soft-white/70 transition hover:bg-soft-white/10 hover:text-soft-white"
      >
        {collapsed ? <PanelLeftOpen className="size-5" aria-hidden /> : (
          <>
            <PanelLeftClose className="size-5" aria-hidden />
            Collapse
          </>
        )}
      </button>
    </aside>
  );
}

interface MobileNavProps {
  restaurant: SidebarRestaurant;
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ restaurant, open, onClose }: MobileNavProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label="Admin navigation"
      className="m-0 mr-auto h-dvh max-h-none w-72 max-w-[85vw] bg-ink p-0 text-soft-white lg:hidden"
    >
      <div className="relative h-full">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="absolute top-4 right-3 z-10 flex size-9 items-center justify-center rounded-full text-soft-white/80 hover:bg-soft-white/10"
        >
          <X className="size-5" aria-hidden />
        </button>
        {open ? <SidebarContent restaurant={restaurant} onNavigate={onClose} /> : null}
      </div>
    </dialog>
  );
}
