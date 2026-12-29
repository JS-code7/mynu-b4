/** UI FIXTURES ONLY — derived from the customer demo menu so both apps show the same dishes. */
import { demoMenu } from "@/lib/data/demo-data";
import type { AdminMenuCategory, AdminMenuItem, RecipeLine } from "../types";

const recipes: Record<string, RecipeLine[]> = {
  "butter-chicken": [
    { ingredientId: "chicken-thigh", quantity: 0.22 },
    { ingredientId: "tomato", quantity: 0.12 },
    { ingredientId: "butter", quantity: 0.03 },
    { ingredientId: "cream", quantity: 0.04 },
    { ingredientId: "cashew", quantity: 0.015 },
  ],
  "lamb-biryani": [
    { ingredientId: "lamb", quantity: 0.25 },
    { ingredientId: "basmati", quantity: 0.18 },
    { ingredientId: "saffron", quantity: 0.2 },
    { ingredientId: "onion", quantity: 0.08 },
  ],
  "pistachio-kulfi": [
    { ingredientId: "milk", quantity: 0.25 },
    { ingredientId: "pistachio", quantity: 0.02 },
    { ingredientId: "saffron", quantity: 0.05 },
  ],
  "avocado-chaat": [
    { ingredientId: "avocado", quantity: 1 },
    { ingredientId: "onion", quantity: 0.03 },
  ],
  "paneer-tikka": [
    { ingredientId: "paneer", quantity: 0.2 },
    { ingredientId: "onion", quantity: 0.05 },
  ],
  burrata: [
    { ingredientId: "burrata", quantity: 1 },
    { ingredientId: "tomato", quantity: 0.15 },
  ],
  "chilli-prawns": [
    { ingredientId: "prawns", quantity: 0.2 },
    { ingredientId: "onion", quantity: 0.05 },
  ],
  "dal-makhani": [
    { ingredientId: "lentils", quantity: 0.12 },
    { ingredientId: "butter", quantity: 0.03 },
    { ingredientId: "cream", quantity: 0.05 },
  ],
  "mushroom-risotto": [
    { ingredientId: "arborio", quantity: 0.12 },
    { ingredientId: "mushroom", quantity: 0.15 },
    { ingredientId: "butter", quantity: 0.02 },
  ],
  "hakka-noodles": [
    { ingredientId: "noodles", quantity: 0.18 },
    { ingredientId: "onion", quantity: 0.04 },
  ],
  tiramisu: [{ ingredientId: "mascarpone", quantity: 0.08 }],
  "masala-chai": [
    { ingredientId: "tea", quantity: 0.008 },
    { ingredientId: "milk", quantity: 0.15 },
  ],
  "mango-lassi": [
    { ingredientId: "mango-pulp", quantity: 0.12 },
    { ingredientId: "milk", quantity: 0.1 },
  ],
};

export const sampleMenuItems: AdminMenuItem[] = demoMenu.dishes.map((dish) => {
  const portionGroup = dish.customizations.find((g) => g.kind === "portion");
  return {
    id: dish.id,
    name: dish.name,
    description: dish.shortDescription,
    categoryId:
      dish.categoryIds.find((c) => ["starters", "main-course", "desserts", "beverages"].includes(c)) ??
      dish.categoryIds[0],
    categoryIds: dish.categoryIds,
    price: dish.price,
    prepTimeMinutes: dish.prepTimeMinutes ?? 15,
    dietary: dish.dietary,
    ingredients: dish.ingredients.map((i) => i.name),
    allergens: dish.allergens,
    portion: portionGroup ? portionGroup.options.map((o) => o.label).join(" / ") : "Single serving",
    customizations: dish.customizations.map((g) => g.label),
    recipe: recipes[dish.id] ?? [],
    imageUrl: dish.imageUrl,
    hasGlb: Boolean(dish.model),
    hasUsdz: Boolean(dish.model?.iosModelUrl),
    modelUrl: dish.model?.modelUrl,
    isAvailable: dish.isAvailable,
    isActive: true,
  };
});

const countByCategory = (id: string) => sampleMenuItems.filter((d) => d.categoryIds.includes(id)).length;

export const sampleMenuCategories: AdminMenuCategory[] = demoMenu.categories
  .filter((c) => c.id !== "all")
  .map((c) => ({ id: c.id, label: c.label, itemCount: countByCategory(c.id) }));
