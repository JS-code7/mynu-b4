/** UI FIXTURES ONLY — not read from the restaurant database. */
import type { Ingredient, StockMovement } from "../types";

export const sampleIngredients: Ingredient[] = [
  { id: "paneer", name: "Paneer", category: "dairy", unit: "kg", currentStock: 2.0, reservedStock: 0.3, minThreshold: 3, unitCost: 38000, supplier: "Sunrise Dairy", expiresOn: "2027-01-03" },
  { id: "chicken-thigh", name: "Chicken thigh", category: "meat", unit: "kg", currentStock: 8.5, reservedStock: 1.2, minThreshold: 5, unitCost: 24000, supplier: "Harbour Poultry", expiresOn: "2027-01-01" },
  { id: "lamb", name: "Lamb shoulder", category: "meat", unit: "kg", currentStock: 3.2, reservedStock: 0.8, minThreshold: 4, unitCost: 78000, supplier: "Harbour Poultry", expiresOn: "2026-12-31" },
  { id: "prawns", name: "Tiger prawns", category: "seafood", unit: "kg", currentStock: 2.0, reservedStock: 0.4, minThreshold: 3, unitCost: 120000, supplier: "Blue Tide Fisheries", expiresOn: "2026-12-30" },
  { id: "basmati", name: "Basmati rice", category: "dry", unit: "kg", currentStock: 14, reservedStock: 1.5, minThreshold: 8, unitCost: 14000, supplier: "Grain & Co." },
  { id: "butter", name: "Butter", category: "dairy", unit: "kg", currentStock: 2.4, reservedStock: 0.3, minThreshold: 2, unitCost: 52000, supplier: "Sunrise Dairy", expiresOn: "2027-01-20" },
  { id: "cream", name: "Fresh cream", category: "dairy", unit: "L", currentStock: 3.0, reservedStock: 0.5, minThreshold: 2, unitCost: 32000, supplier: "Sunrise Dairy", expiresOn: "2027-01-02" },
  { id: "milk", name: "Whole milk", category: "dairy", unit: "L", currentStock: 18, reservedStock: 2.5, minThreshold: 10, unitCost: 6400, supplier: "Sunrise Dairy", expiresOn: "2026-12-31" },
  { id: "tomato", name: "Tomato", category: "produce", unit: "kg", currentStock: 6, reservedStock: 0.8, minThreshold: 5, unitCost: 5000, supplier: "Green Row Market", expiresOn: "2027-01-02" },
  { id: "onion", name: "Red onion", category: "produce", unit: "kg", currentStock: 12, reservedStock: 1, minThreshold: 6, unitCost: 3600, supplier: "Green Row Market" },
  { id: "cashew", name: "Cashew", category: "dry", unit: "kg", currentStock: 0.6, reservedStock: 0.1, minThreshold: 1, unitCost: 90000, supplier: "Grain & Co." },
  { id: "pistachio", name: "Pistachio", category: "dry", unit: "kg", currentStock: 0.9, reservedStock: 0.1, minThreshold: 0.5, unitCost: 160000, supplier: "Grain & Co." },
  { id: "saffron", name: "Saffron", category: "spice", unit: "g", currentStock: 18, reservedStock: 2, minThreshold: 10, unitCost: 30000, supplier: "Kesar House" },
  { id: "burrata", name: "Burrata", category: "dairy", unit: "pcs", currentStock: 6, reservedStock: 2, minThreshold: 6, unitCost: 28000, supplier: "La Casa Formaggi", expiresOn: "2026-12-31" },
  { id: "avocado", name: "Avocado", category: "produce", unit: "pcs", currentStock: 10, reservedStock: 1, minThreshold: 6, unitCost: 11000, supplier: "Green Row Market", expiresOn: "2026-12-31" },
  { id: "mushroom", name: "Mushroom", category: "produce", unit: "kg", currentStock: 3, reservedStock: 0.4, minThreshold: 2, unitCost: 22000, supplier: "Green Row Market", expiresOn: "2027-01-01" },
  { id: "arborio", name: "Arborio rice", category: "dry", unit: "kg", currentStock: 5, reservedStock: 0.4, minThreshold: 3, unitCost: 26000, supplier: "Grain & Co." },
  { id: "mango-pulp", name: "Mango pulp", category: "beverage", unit: "kg", currentStock: 0, reservedStock: 0, minThreshold: 2, unitCost: 18000, supplier: "Orchard Foods" },
  { id: "tea", name: "Assam tea leaves", category: "beverage", unit: "kg", currentStock: 2.5, reservedStock: 0.2, minThreshold: 1, unitCost: 48000, supplier: "Grain & Co." },
  { id: "noodles", name: "Hakka noodles", category: "dry", unit: "kg", currentStock: 4, reservedStock: 0.6, minThreshold: 3, unitCost: 9000, supplier: "Grain & Co." },
  { id: "lentils", name: "Black lentils", category: "dry", unit: "kg", currentStock: 7, reservedStock: 0.8, minThreshold: 4, unitCost: 15000, supplier: "Grain & Co." },
  { id: "mascarpone", name: "Mascarpone", category: "dairy", unit: "kg", currentStock: 1.2, reservedStock: 0.4, minThreshold: 1, unitCost: 88000, supplier: "La Casa Formaggi", expiresOn: "2027-01-05" },
];

export const sampleMovements: StockMovement[] = [
  { id: "mv-1", ingredientId: "paneer", type: "consumption", quantity: -1.6, reason: "Paneer Tikka · yesterday service", at: "2026-12-28T16:30:00.000Z", by: "Auto · recipe mapping" },
  { id: "mv-2", ingredientId: "paneer", type: "purchase", quantity: 5, reason: "Invoice SD-2291", at: "2026-12-26T05:00:00.000Z", by: "Meera Kapoor" },
  { id: "mv-3", ingredientId: "paneer", type: "waste", quantity: -0.4, reason: "Expired batch discarded", at: "2026-12-27T15:10:00.000Z", by: "Dev Malhotra" },
  { id: "mv-4", ingredientId: "paneer", type: "adjustment", quantity: -0.2, reason: "Weekly stock count", at: "2026-12-28T17:00:00.000Z", by: "Meera Kapoor" },
  { id: "mv-5", ingredientId: "lamb", type: "consumption", quantity: -2.1, reason: "Saffron Lamb Biryani · yesterday service", at: "2026-12-28T16:30:00.000Z", by: "Auto · recipe mapping" },
  { id: "mv-6", ingredientId: "lamb", type: "purchase", quantity: 6, reason: "Invoice HP-0912", at: "2026-12-27T04:30:00.000Z", by: "Meera Kapoor" },
  { id: "mv-7", ingredientId: "prawns", type: "waste", quantity: -0.3, reason: "Quality check failed", at: "2026-12-28T10:00:00.000Z", by: "Dev Malhotra" },
  { id: "mv-8", ingredientId: "prawns", type: "consumption", quantity: -1.2, reason: "Chilli Prawns · yesterday service", at: "2026-12-28T16:30:00.000Z", by: "Auto · recipe mapping" },
  { id: "mv-9", ingredientId: "cashew", type: "consumption", quantity: -0.4, reason: "Butter Chicken gravy", at: "2026-12-28T16:30:00.000Z", by: "Auto · recipe mapping" },
  { id: "mv-10", ingredientId: "mango-pulp", type: "consumption", quantity: -2.0, reason: "Mango Lassi · last batch", at: "2026-12-28T14:00:00.000Z", by: "Auto · recipe mapping" },
];
