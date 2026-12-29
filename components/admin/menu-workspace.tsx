"use client";

import { Pencil, Plus, Search, Tags, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { MenuActions } from "@/lib/admin/handlers";
import type { AdminMenuCategory, AdminMenuItem, Ingredient, MenuItemInput } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Segmented, inputClass } from "./fields";
import { MenuEditor } from "./menu-editor";
import { MenuItemCard } from "./menu-item-card";
import { Modal } from "./modal";
import { EmptyRow } from "./page-header";
import { UNSAVED_NOTICE, useToast } from "./toast";

interface MenuWorkspaceProps {
  initialItems: AdminMenuItem[];
  initialCategories: AdminMenuCategory[];
  ingredients: Ingredient[];
  actions?: MenuActions;
}

type AvailabilityFilter = "all" | "available" | "sold-out" | "inactive";

export function MenuWorkspace({ initialItems, initialCategories, ingredients, actions = {} }: MenuWorkspaceProps) {
  const { notify } = useToast();
  const [items, setItems] = useState(initialItems);
  const [categories, setCategories] = useState(initialCategories);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [editing, setEditing] = useState<AdminMenuItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [toDeactivate, setToDeactivate] = useState<AdminMenuItem | null>(null);

  const categoryLabel = (id: string) => categories.find((c) => c.id === id)?.label ?? "Uncategorised";
  const saved = () => notify(UNSAVED_NOTICE);

  const counts = (id: string) => items.filter((i) => i.isActive && (id === "all" || i.categoryIds.includes(id))).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (categoryId !== "all" && !i.categoryIds.includes(categoryId)) return false;
      if (q && !i.name.toLowerCase().includes(q) && !i.description.toLowerCase().includes(q)) return false;
      if (availability === "available") return i.isActive && i.isAvailable;
      if (availability === "sold-out") return i.isActive && !i.isAvailable;
      if (availability === "inactive") return !i.isActive;
      return i.isActive;
    });
  }, [items, query, categoryId, availability]);

  const saveItem = (input: MenuItemInput) => {
    setItems((list) => {
      const base: AdminMenuItem = {
        id: input.id ?? `new-${list.length + 1}`,
        name: input.name,
        description: input.description,
        categoryId: input.categoryId,
        categoryIds: [input.categoryId],
        price: input.price,
        prepTimeMinutes: input.prepTimeMinutes,
        dietary: input.dietary,
        ingredients: input.ingredients,
        allergens: input.allergens,
        portion: input.portion,
        customizations: input.customizations,
        recipe: input.recipe,
        imageUrl: "/images/restaurant-logo.png",
        hasGlb: Boolean(input.glbFile),
        hasUsdz: Boolean(input.usdzFile),
        isAvailable: true,
        isActive: true,
      };
      if (!input.id) return [base, ...list];
      return list.map((i) =>
        i.id === input.id
          ? {
              ...i,
              ...base,
              categoryIds: i.categoryId === input.categoryId ? i.categoryIds : [input.categoryId],
              imageUrl: i.imageUrl,
              hasGlb: i.hasGlb || base.hasGlb,
              hasUsdz: i.hasUsdz || base.hasUsdz,
              isAvailable: i.isAvailable,
            }
          : i,
      );
    });
    void actions.saveItem?.(input);
    saved();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-60">
          <label htmlFor="menu-search" className="sr-only">
            Search dishes
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id="menu-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dishes"
            className="min-h-10 w-full rounded-full border border-border bg-card pr-4 pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Availability"
            value={availability}
            onChange={setAvailability}
            options={[
              { value: "all", label: "Active" },
              { value: "available", label: "Available" },
              { value: "sold-out", label: "Sold out" },
              { value: "inactive", label: "Inactive" },
            ]}
            className="max-w-full overflow-x-auto no-scrollbar"
          />
          <Button onClick={() => setCategoriesOpen(true)}>
            <Tags className="size-4" aria-hidden /> Categories
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
          >
            <Plus className="size-4" aria-hidden /> Add food item
          </Button>
        </div>
      </div>

      <div role="tablist" aria-label="Filter by category" className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0">
        {[{ id: "all", label: "All", itemCount: 0 }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={categoryId === c.id}
            onClick={() => setCategoryId(c.id)}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition",
              categoryId === c.id ? "border-cocoa bg-cocoa text-primary-foreground" : "border-border bg-card hover:bg-muted",
            )}
          >
            {c.label}
            <span className={cn("rounded-full px-1.5 text-xs tabular-nums", categoryId === c.id ? "bg-soft-white/20" : "bg-muted text-muted-foreground")}>{counts(c.id)}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyRow>No dishes match these filters.</EmptyRow>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {visible.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              categoryLabel={categoryLabel(item.categoryId)}
              onEdit={(i) => {
                setEditing(i);
                setEditorOpen(true);
              }}
              onToggleAvailability={(i, available) => {
                setItems((list) => list.map((x) => (x.id === i.id ? { ...x, isAvailable: available } : x)));
                void actions.setAvailability?.(i.id, available);
                saved();
              }}
              onDeactivate={setToDeactivate}
            />
          ))}
        </div>
      )}

      {availability === "inactive" ? (
        <p className="text-sm text-muted-foreground">Inactive dishes are hidden from guests. Reactivate one by editing it.</p>
      ) : null}

      <MenuEditor
        open={editorOpen}
        item={editing}
        categories={categories}
        ingredients={ingredients}
        onClose={() => setEditorOpen(false)}
        onSave={saveItem}
      />

      <Modal
        open={Boolean(toDeactivate)}
        onClose={() => setToDeactivate(null)}
        title={toDeactivate ? `Deactivate ${toDeactivate.name}?` : ""}
        description="The dish is hidden from the customer menu. Order history and recipes are kept."
        footer={
          <>
            <Button onClick={() => setToDeactivate(null)}>Keep active</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (toDeactivate) {
                  setItems((list) => list.map((i) => (i.id === toDeactivate.id ? { ...i, isActive: false } : i)));
                  void actions.deactivateItem?.(toDeactivate.id);
                  saved();
                }
                setToDeactivate(null);
              }}
            >
              Deactivate
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">You can bring it back at any time from the Inactive filter.</p>
      </Modal>

      <CategoryManager
        open={categoriesOpen}
        categories={categories}
        itemCounts={(id) => items.filter((i) => i.categoryIds.includes(id)).length}
        onClose={() => setCategoriesOpen(false)}
        onSave={(next, change) => {
          setCategories(next);
          if (change.kind === "save") void actions.saveCategory?.(change.input);
          else void actions.deleteCategory?.(change.id);
          saved();
        }}
      />
    </div>
  );
}

type CategoryChange = { kind: "save"; input: { id?: string; label: string } } | { kind: "delete"; id: string };

function CategoryManager({
  open,
  categories,
  itemCounts,
  onClose,
  onSave,
}: {
  open: boolean;
  categories: AdminMenuCategory[];
  itemCounts: (id: string) => number;
  onClose: () => void;
  onSave: (next: AdminMenuCategory[], change: CategoryChange) => void;
}) {
  const [draft, setDraft] = useState("");
  const [renaming, setRenaming] = useState<{ id: string; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const exists = (label: string, ignoreId?: string) => categories.some((c) => c.id !== ignoreId && c.label.toLowerCase() === label.toLowerCase());

  return (
    <Modal open={open} onClose={onClose} title="Categories" description="Group dishes so guests can browse the menu quickly.">
      <div className="flex flex-col gap-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const label = draft.trim();
            if (!label) return setError("Enter a category name.");
            if (exists(label)) return setError("That category already exists.");
            const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
            onSave([...categories, { id, label, itemCount: 0 }], { kind: "save", input: { label } });
            setDraft("");
            setError(null);
          }}
        >
          <label htmlFor="cat-new" className="sr-only">
            New category name
          </label>
          <input id="cat-new" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="New category" className={inputClass} />
          <Button type="submit" variant="primary">
            Add
          </Button>
        </form>
        {error ? (
          <p role="alert" className="text-sm text-terracotta-ink">
            {error}
          </p>
        ) : null}

        <ul className="divide-y divide-border rounded-lg border border-border">
          {categories.map((c) => {
            const count = itemCounts(c.id);
            const isRenaming = renaming?.id === c.id;
            return (
              <li key={c.id} className="flex items-center gap-2 px-3 py-2">
                {isRenaming ? (
                  <form
                    className="flex flex-1 gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const label = renaming.label.trim();
                      if (!label || exists(label, c.id)) return setError("Choose a unique, non-empty name.");
                      onSave(
                        categories.map((x) => (x.id === c.id ? { ...x, label } : x)),
                        { kind: "save", input: { id: c.id, label } },
                      );
                      setRenaming(null);
                      setError(null);
                    }}
                  >
                    <label htmlFor={`cat-${c.id}`} className="sr-only">
                      Rename {c.label}
                    </label>
                    <input id={`cat-${c.id}`} autoFocus value={renaming.label} onChange={(e) => setRenaming({ id: c.id, label: e.target.value })} className={inputClass} />
                    <Button type="submit" size="sm" variant="primary">
                      Save
                    </Button>
                  </form>
                ) : (
                  <>
                    <span className="flex-1 text-sm font-medium">{c.label}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{count} dishes</span>
                    <button type="button" aria-label={`Rename ${c.label}`} onClick={() => setRenaming({ id: c.id, label: c.label })} className="flex size-9 items-center justify-center rounded-full hover:bg-muted">
                      <Pencil className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={count > 0 ? `${c.label} has dishes and cannot be deleted` : `Delete ${c.label}`}
                      disabled={count > 0}
                      title={count > 0 ? "Move or deactivate its dishes first" : undefined}
                      onClick={() => onSave(categories.filter((x) => x.id !== c.id), { kind: "delete", id: c.id })}
                      className="flex size-9 items-center justify-center rounded-full hover:bg-terracotta/15 disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Modal>
  );
}
