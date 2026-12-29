/**
 * Data contracts for the customer experience.
 * Monetary values are integers in minor units (e.g. paise for INR).
 * The backend is expected to supply data in these shapes.
 */

export type DietaryType = "veg" | "non-veg" | "vegan" | "egg";

export interface TaxRule {
  id: string;
  label: string;
  /** Percentage applied to the subtotal, e.g. 2.5 */
  ratePercent: number;
}

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  welcomeMessage: string;
  logoUrl: string;
  coverImageUrl: string;
  currency: string;
  locale: string;
  taxes: TaxRule[];
  acceptedPaymentMethods: PaymentMethod[];
}

export interface TableSession {
  token: string;
  restaurantSlug: string;
  tableId: string;
  tableLabel: string;
}

export interface MenuCategory {
  id: string;
  label: string;
}

export type IngredientKind =
  | "vegetable"
  | "herb"
  | "grain"
  | "dairy"
  | "egg"
  | "meat"
  | "seafood"
  | "nut"
  | "spice"
  | "fruit"
  | "legume"
  | "liquid"
  | "other";

export interface Ingredient {
  name: string;
  kind: IngredientKind;
}

export interface CustomizationOption {
  id: string;
  label: string;
  /** Price added to the base price, minor units. Can be 0. */
  priceDelta: number;
  isDefault?: boolean;
}

export interface CustomizationGroup {
  id: string;
  label: string;
  kind: "portion" | "spice" | "addon" | "extra";
  selection: "single" | "multiple";
  required: boolean;
  maxSelections?: number;
  options: CustomizationOption[];
}

export interface DishModelAssets {
  /** GLB/glTF used by the 3D viewer and Android/WebXR AR. */
  modelUrl: string;
  /** Optional USDZ used for iOS Quick Look. */
  iosModelUrl?: string;
  posterUrl?: string;
  arEnabled: boolean;
  /** Real-world scale multiplier applied to the model, e.g. "1 1 1". */
  physicalScale?: string;
  /** Marks fixture assets that are not the real dish model. */
  isSampleAsset?: boolean;
}

export interface Dish {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  /** Base price in minor units. */
  price: number;
  imageUrl: string;
  categoryIds: string[];
  dietary: DietaryType;
  prepTimeMinutes?: number;
  ingredients: Ingredient[];
  /**
   * Allergens declared by the restaurant. `null` means the restaurant has
   * not supplied allergen information — never treat it as allergen-free.
   */
  allergens: string[] | null;
  customizations: CustomizationGroup[];
  allowsSpecialInstructions: boolean;
  isAvailable: boolean;
  tags: DishTag[];
  model?: DishModelAssets;
}

export type DishTag = "chefs-special" | "popular-today" | "customer-favourite";

export interface Menu {
  categories: MenuCategory[];
  dishes: Dish[];
}

/** Selected option ids keyed by customization group id. */
export type CustomizationSelection = Record<string, string[]>;

export interface CartLine {
  lineId: string;
  dishId: string;
  name: string;
  imageUrl: string;
  dietary: DietaryType;
  selection: CustomizationSelection;
  selectionLabels: string[];
  instructions?: string;
  /** Display snapshot. The server recalculates prices at checkout. */
  unitPrice: number;
  quantity: number;
}

export type PaymentMethod = "pay-at-counter" | "cash" | "upi";

export type PaymentStatus = "unpaid" | "pending-verification" | "paid";

export type OrderStatus = "received" | "accepted" | "preparing" | "ready" | "served";

export interface OrderLine {
  dishId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  selectionLabels: string[];
  instructions?: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  restaurantSlug: string;
  tableLabel: string;
  customerName: string;
  lines: OrderLine[];
  subtotal: number;
  taxes: { id: string; label: string; amount: number }[];
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  history: OrderStatusEvent[];
  estimatedPrepMinutes?: number;
  createdAt: string;
  /** True for UI fixtures that were never sent to a kitchen. */
  isSample?: boolean;
}

export interface PlaceOrderLineInput {
  dishId: string;
  quantity: number;
  selection: CustomizationSelection;
  instructions?: string;
}

export interface PlaceOrderInput {
  restaurantSlug: string;
  tableToken: string;
  customerName: string;
  email?: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  lines: PlaceOrderLineInput[];
}

export type PlaceOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; code: "validation" | "ordering-unavailable" | "unknown"; message: string };
