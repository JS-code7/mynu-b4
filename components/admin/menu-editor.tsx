"use client";

import Image from "next/image";
import { Box, ImageUp, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DietaryType } from "@/lib/types";
import type { AdminMenuCategory, AdminMenuItem, Ingredient, MenuItemInput, RecipeLine } from "@/lib/admin/types";
import { FoodModelViewer } from "../food-model-viewer";
import { Button } from "./button";
import { Field, TagInput, inputClass } from "./fields";
import { Modal } from "./modal";
import { RecipeEditor } from "./recipe-editor";

const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_MODEL = 25 * 1024 * 1024;

interface MenuEditorProps {
  open: boolean;
  item: AdminMenuItem | null;
  categories: AdminMenuCategory[];
  ingredients: Ingredient[];
  onClose: () => void;
  onSave: (input: MenuItemInput) => void;
}

export function MenuEditor({ open, item, ...rest }: MenuEditorProps) {
  return (
    <Modal
      open={open}
      onClose={rest.onClose}
      title={item ? `Edit ${item.name}` : "Add food item"}
      description="Details shown to guests, kitchen and inventory."
      className="max-w-3xl"
    >
      {open ? <EditorForm key={item?.id ?? "new"} item={item} {...rest} /> : null}
    </Modal>
  );
}

/** Holds a picked file and a preview URL created in the event handler, revoked on replace and unmount. */
function usePickedFile() {
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const urlRef = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );
  const pick = (file: File) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    setPicked({ file, url });
  };
  return [picked, pick] as const;
}

function EditorForm({ item, categories, ingredients, onClose, onSave }: Omit<MenuEditorProps, "open">) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? categories[0]?.id ?? "");
  const [price, setPrice] = useState(item ? String(item.price / 100) : "");
  const [prep, setPrep] = useState(String(item?.prepTimeMinutes ?? 15));
  const [dietary, setDietary] = useState<DietaryType>(item?.dietary ?? "veg");
  const [portion, setPortion] = useState(item?.portion ?? "Single serving");
  const [dishIngredients, setDishIngredients] = useState(item?.ingredients ?? []);
  const [declareAllergens, setDeclareAllergens] = useState(item ? item.allergens !== null : true);
  const [allergens, setAllergens] = useState(item?.allergens ?? []);
  const [customizations, setCustomizations] = useState(item?.customizations ?? []);
  const [recipe, setRecipe] = useState<RecipeLine[]>(item?.recipe ?? []);
  const [image, pickImage] = usePickedFile();
  const [glb, pickGlb] = usePickedFile();
  const [usdz, pickUsdz] = usePickedFile();
  const [errors, setErrors] = useState<string[]>([]);
  const imageFile = image?.file ?? null;
  const glbFile = glb?.file ?? null;
  const usdzFile = usdz?.file ?? null;
  const imageUrl = image?.url ?? null;
  const glbUrl = glb?.url ?? null;

  const pickFile = (file: File | undefined, kind: "image" | "glb" | "usdz") => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (kind === "image" && !/^image\/(png|jpe?g|webp|avif)$/.test(file.type)) return setErrors(["Choose a PNG, JPG, WebP or AVIF image."]);
    if (kind === "image" && file.size > MAX_IMAGE) return setErrors(["Images must be 5 MB or smaller."]);
    if (kind === "glb" && !lower.endsWith(".glb")) return setErrors(["The 3D model must be a .glb file."]);
    if (kind === "usdz" && !lower.endsWith(".usdz")) return setErrors(["The iOS model must be a .usdz file."]);
    if (kind !== "image" && file.size > MAX_MODEL) return setErrors(["3D models must be 25 MB or smaller."]);
    setErrors([]);
    if (kind === "image") pickImage(file);
    if (kind === "glb") pickGlb(file);
    if (kind === "usdz") pickUsdz(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const problems: string[] = [];
    const rupees = Number(price);
    const minutes = Number(prep);
    if (!name.trim()) problems.push("Enter a dish name.");
    if (!categoryId) problems.push("Choose a category.");
    if (!Number.isFinite(rupees) || rupees <= 0) problems.push("Enter a price greater than zero.");
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) problems.push("Preparation time must be 1–180 minutes.");
    if (recipe.some((r) => !(r.quantity > 0))) problems.push("Every recipe quantity must be greater than zero.");
    if (problems.length) return setErrors(problems);

    onSave({
      id: item?.id,
      name: name.trim(),
      description: description.trim(),
      categoryId,
      price: Math.round(rupees * 100),
      prepTimeMinutes: minutes,
      dietary,
      ingredients: dishIngredients,
      allergens: declareAllergens ? allergens : null,
      portion: portion.trim() || "Single serving",
      customizations,
      recipe,
      imageFile,
      glbFile,
      usdzFile,
    });
    onClose();
  };

  const previewModel = glbUrl ?? item?.modelUrl;
  const previewImage = imageUrl ?? item?.imageUrl;

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Dish name" htmlFor="me-name">
          <input id="me-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} autoFocus />
        </Field>
        <Field label="Category" htmlFor="me-cat">
          <select id="me-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Description" htmlFor="me-desc" className="md:col-span-2">
          <textarea id="me-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputClass} py-2`} />
        </Field>
        <Field label="Price (₹)" htmlFor="me-price" hint="Base price before customisations and tax.">
          <input id="me-price" type="number" inputMode="decimal" min={0} step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Preparation time (minutes)" htmlFor="me-prep">
          <input id="me-prep" type="number" inputMode="numeric" min={1} max={180} value={prep} onChange={(e) => setPrep(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Dietary information" htmlFor="me-diet">
          <select id="me-diet" value={dietary} onChange={(e) => setDietary(e.target.value as DietaryType)} className={inputClass}>
            <option value="veg">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="egg">Contains egg</option>
            <option value="non-veg">Non-vegetarian</option>
          </select>
        </Field>
        <Field label="Portion size" htmlFor="me-portion" hint="e.g. Regular / Large, or 250 g.">
          <input id="me-portion" value={portion} onChange={(e) => setPortion(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Ingredients (guest-facing)" htmlFor="me-ingredients" className="md:col-span-2" hint="Press Enter to add each one.">
          <TagInput id="me-ingredients" value={dishIngredients} onChange={setDishIngredients} placeholder="Paneer, bell peppers…" />
        </Field>
        <div className="flex flex-col gap-2 md:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="me-allergens" className="text-sm font-medium">
              Allergens
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={declareAllergens} onChange={(e) => setDeclareAllergens(e.target.checked)} className="size-4 accent-[var(--cocoa)]" />
              Allergens declared
            </label>
          </div>
          <TagInput id="me-allergens" value={allergens} onChange={setAllergens} disabled={!declareAllergens} placeholder={declareAllergens ? "Milk, gluten… (leave empty if none)" : "Not declared"} />
          {!declareAllergens ? (
            <p className="text-xs text-honey-ink">Guests will see that allergen information is not available. It will not be shown as allergen-free.</p>
          ) : null}
        </div>
        <Field label="Customizations" htmlFor="me-custom" className="md:col-span-2" hint="Option groups guests can choose from, e.g. Portion, Spice level.">
          <TagInput id="me-custom" value={customizations} onChange={setCustomizations} placeholder="Spice level, Add-ons…" />
        </Field>
      </div>

      <section aria-labelledby="me-recipe" className="flex flex-col gap-3">
        <div>
          <h3 id="me-recipe" className="font-serif text-lg">
            Recipe mapping
          </h3>
          <p className="text-xs text-muted-foreground">Stock used per portion. Drives reserved stock and AI forecasts.</p>
        </div>
        <RecipeEditor idPrefix="me" lines={recipe} ingredients={ingredients} onChange={setRecipe} />
      </section>

      <section aria-labelledby="me-media" className="flex flex-col gap-3">
        <h3 id="me-media" className="font-serif text-lg">
          Media
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <UploadRow id="me-image" label="Food image" accept="image/png,image/jpeg,image/webp,image/avif" file={imageFile} existing={item?.imageUrl ? "Current image kept" : undefined} icon={ImageUp} onPick={(f) => pickFile(f, "image")} />
            <UploadRow id="me-glb" label="3D model (GLB)" accept=".glb,model/gltf-binary" file={glbFile} existing={item?.hasGlb ? "Current model kept" : undefined} icon={Box} onPick={(f) => pickFile(f, "glb")} />
            <UploadRow id="me-usdz" label="iOS AR model (USDZ, optional)" accept=".usdz,model/vnd.usdz+zip" file={usdzFile} existing={item?.hasUsdz ? "Current model kept" : undefined} icon={Upload} onPick={(f) => pickFile(f, "usdz")} />
            <p className="text-xs text-muted-foreground">Files are validated here but only uploaded when your save handler sends them to storage.</p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">3D preview</p>
            <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
              {previewModel ? (
                <FoodModelViewer
                  key={previewModel}
                  model={{ modelUrl: previewModel, arEnabled: false, posterUrl: previewImage }}
                  dishName={name || "dish"}
                  fallbackImageUrl={previewImage ?? "/images/restaurant-logo.png"}
                  showControls={false}
                  className="size-full"
                />
              ) : previewImage ? (
                <div className="relative size-full">
                  <Image src={previewImage} alt="" fill unoptimized={Boolean(imageUrl)} sizes="320px" className="object-cover opacity-60" />
                  <p className="absolute inset-x-0 bottom-0 bg-ink/70 px-3 py-2 text-center text-xs text-soft-white">Upload a GLB model to preview it in 3D</p>
                </div>
              ) : (
                <p className="flex size-full items-center justify-center px-6 text-center text-sm text-muted-foreground">Upload an image or GLB model to preview it.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {errors.length > 0 ? (
        <ul role="alert" className="list-disc rounded-lg bg-terracotta/15 py-2 pr-3 pl-7 text-sm text-terracotta-ink">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}

      <div className="sticky bottom-0 -mx-5 -mb-4 flex justify-end gap-2 border-t border-border bg-card px-5 py-3">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">
          {item ? "Save changes" : "Add item"}
        </Button>
      </div>
    </form>
  );
}

function UploadRow({
  id,
  label,
  accept,
  file,
  existing,
  icon: Icon,
  onPick,
}: {
  id: string;
  label: string;
  accept: string;
  file: File | null;
  existing?: string;
  icon: typeof Upload;
  onPick: (file: File | undefined) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <label
        htmlFor={id}
        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border bg-background px-3 py-2 text-sm transition hover:bg-muted has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
      >
        <Icon className="size-5 shrink-0 text-cocoa" aria-hidden />
        <span className="min-w-0 flex-1 truncate">{file ? file.name : (existing ?? "Choose a file")}</span>
        <span className="text-xs font-medium text-cocoa">{file || existing ? "Replace" : "Browse"}</span>
        <input id={id} type="file" accept={accept} className="sr-only" onChange={(e) => onPick(e.target.files?.[0])} />
      </label>
    </div>
  );
}
