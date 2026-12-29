"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, Menu, Search, Settings, UserRound } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ADMIN_NAV } from "@/lib/admin/nav";
import type { AdminNotification } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { NotificationCenter } from "./notification-center";

interface AdminHeaderProps {
  notifications: AdminNotification[];
  user: { name: string; role: string };
  onOpenNav: () => void;
}

function Breadcrumbs() {
  const pathname = usePathname();
  const current = ADMIN_NAV.find((n) => n.href !== "/admin" && pathname.startsWith(n.href));
  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
      <Link href="/admin" className="text-muted-foreground hover:text-foreground">
        Admin
      </Link>
      <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
      <span aria-current="page" className="truncate font-medium text-foreground">
        {current?.label ?? "Overview"}
      </span>
    </nav>
  );
}

function GlobalSearch() {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ADMIN_NAV.filter(
      (n) => n.label.toLowerCase().includes(q) || n.keywords.some((k) => k.includes(q)) || n.description.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <div ref={rootRef} className="relative w-full max-w-md">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0]) go(results[0].href);
        }}
      >
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search admin modules
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          id={`${listId}-input`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder="Jump to a module…"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={open && results.length > 0}
          className="min-h-10 w-full rounded-full border border-border bg-card pr-4 pl-10 text-sm placeholder:text-muted-foreground"
        />
      </form>
      {open && query.trim() ? (
        <ul
          id={listId}
          className="absolute top-full z-30 mt-2 w-full overflow-hidden rounded-lg border border-border bg-card py-1 shadow-plate"
        >
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted-foreground">No module matches “{query}”.</li>
          ) : (
            results.map(({ href, label, description, icon: Icon }) => (
              <li key={href}>
                <button
                  type="button"
                  onClick={() => go(href)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted"
                >
                  <Icon className="size-4 shrink-0 text-cocoa" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{description}</span>
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}

function ProfileMenu({ user }: { user: AdminHeaderProps["user"] }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.name}`}
        className="flex size-10 items-center justify-center rounded-full bg-cocoa text-sm font-semibold text-soft-white transition hover:bg-cocoa/90"
      >
        {initials}
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 z-30 mt-2 w-60 overflow-hidden rounded-lg border border-border bg-card shadow-plate animate-rise">
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.role}</p>
          </div>
          <Link role="menuitem" href="/admin/settings" onClick={() => setOpen(false)} className={cn("flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted")}>
            <Settings className="size-4" aria-hidden /> Settings
          </Link>
          <Link role="menuitem" href="/admin/settings#staff" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted">
            <UserRound className="size-4" aria-hidden /> Staff & roles
          </Link>
          <p className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
            Sign-in and sign-out are handled by your existing auth layer.
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function AdminHeader({ notifications, user, onOpenNav }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center gap-3 border-b border-border bg-background/90 px-3 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label="Open navigation"
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card lg:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>
      <Breadcrumbs />
      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:flex-none sm:gap-3">
        <GlobalSearch />
        <NotificationCenter notifications={notifications} />
        <ProfileMenu user={user} />
      </div>
    </header>
  );
}
