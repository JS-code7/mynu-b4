/**
 * Data contracts for the admin / POS experience.
 * Monetary values are integers in minor units (paise). Timestamps are ISO strings.
 * Stock quantities are decimals in the ingredient's own unit.
 */
import type { DietaryType } from "../types";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

/* ---------------------------------- Tables --------------------------------- */

export type TableStatus = "available" | "occupied" | "reserved" | "needs-cleaning";
export type TableShape = "round" | "square" | "booth";
export type QrStatus = "active" | "revoked" | "not-generated";

export interface AdminTable {
  id: string;
  label: string;
  capacity: number;
  zone: string;
  shape: TableShape;
  status: TableStatus;
  /** Position on the floor plan, percent of the plan area. */
  position: { x: number; y: number };
  qrToken: string | null;
  qrStatus: QrStatus;
  session?: {
    startedAt: string;
    guests: number;
    customerName?: string;
    customerPhone?: string;
    orderIds: string[];
    billAmount: number;
  };
  reservation?: { name: string; at: string; guests: number };
}

export interface TableInput {
  id?: string;
  label: string;
  capacity: number;
  zone: string;
  shape: TableShape;
}

/* ---------------------------------- Orders --------------------------------- */

export type AdminOrderStatus =
  | "new"
  | "accepted"
  | "preparing"
  | "ready"
  | "served"
  | "completed"
  | "cancelled";

export type AdminPaymentStatus = "unpaid" | "pending-verification" | "paid" | "refunded";
export type AdminPaymentMethod = "cash" | "upi" | "card" | "pay-at-counter" | "other";

export interface AdminOrderLine {
  id: string;
  dishId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  modifiers: string[];
  instructions?: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  kotNumber: string;
  tableLabel: string;
  customerName?: string;
  lines: AdminOrderLine[];
  subtotal: number;
  taxes: { id: string; label: string; amount: number }[];
  total: number;
  status: AdminOrderStatus;
  paymentStatus: AdminPaymentStatus;
  paymentMethod?: AdminPaymentMethod;
  createdAt: string;
  history: { status: AdminOrderStatus; at: string; by?: string }[];
  note?: string;
}

/* ----------------------------------- Menu ---------------------------------- */

export interface RecipeLine {
  ingredientId: string;
  quantity: number;
}

export interface AdminMenuItem {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryIds: string[];
  price: number;
  prepTimeMinutes: number;
  dietary: DietaryType;
  ingredients: string[];
  /** `null` = the restaurant has not declared allergens. Never treat as allergen-free. */
  allergens: string[] | null;
  portion: string;
  customizations: string[];
  recipe: RecipeLine[];
  imageUrl: string;
  hasGlb: boolean;
  hasUsdz: boolean;
  /** Existing GLB location, used only for the editor preview. */
  modelUrl?: string;
  isAvailable: boolean;
  isActive: boolean;
}

export interface AdminMenuCategory {
  id: string;
  label: string;
  itemCount: number;
}

/** Shape submitted by the Add/Edit Food modal. Files are not uploaded by the UI. */
export interface MenuItemInput {
  id?: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  prepTimeMinutes: number;
  dietary: DietaryType;
  ingredients: string[];
  /** `null` when the restaurant has not declared allergens yet. */
  allergens: string[] | null;
  portion: string;
  customizations: string[];
  recipe: RecipeLine[];
  imageFile?: File | null;
  glbFile?: File | null;
  usdzFile?: File | null;
}

/* ---------------------------------- Kitchen -------------------------------- */

export type KotStatus = "new" | "accepted" | "preparing" | "ready" | "served";
export type KotPriority = "normal" | "high" | "rush";

export interface KotItem {
  id: string;
  name: string;
  quantity: number;
  modifiers: string[];
  note?: string;
  ready: boolean;
}

export interface KotTicket {
  id: string;
  kotNumber: string;
  orderNumber: string;
  tableLabel: string;
  createdAt: string;
  status: KotStatus;
  priority: KotPriority;
  /** Target preparation time in minutes — drives delay warnings. */
  targetMinutes: number;
  items: KotItem[];
  instructions?: string;
}

/* --------------------------------- Inventory ------------------------------- */

export type IngredientCategory = "dairy" | "produce" | "meat" | "seafood" | "dry" | "spice" | "beverage";
export type StockStatus = "in-stock" | "low" | "critical" | "out" | "expiring";
export type MovementType = "purchase" | "consumption" | "waste" | "adjustment";

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategory;
  unit: "kg" | "L" | "pcs" | "g";
  currentStock: number;
  reservedStock: number;
  minThreshold: number;
  /** Cost per unit, minor units. */
  unitCost: number;
  supplier: string;
  expiresOn?: string;
}

export interface StockMovement {
  id: string;
  ingredientId: string;
  type: MovementType;
  /** Signed quantity: positive adds stock, negative removes it. */
  quantity: number;
  reason: string;
  at: string;
  by: string;
}

export interface StockAdjustmentInput {
  ingredientId: string;
  type: MovementType;
  quantity: number;
  reason: string;
  unitCost?: number;
  supplier?: string;
  expiresOn?: string;
}

export interface IngredientInput {
  id?: string;
  name: string;
  category: IngredientCategory;
  unit: Ingredient["unit"];
  currentStock: number;
  minThreshold: number;
  unitCost: number;
  supplier: string;
  expiresOn?: string;
}

/* ------------------------------------ AI ----------------------------------- */

export interface ForecastPoint {
  label: string;
  /** Observed value. Absent for future periods. */
  actual?: number;
  /** Model estimate. Present for future periods and (as backtest) for past ones. */
  forecast?: number;
  low?: number;
  high?: number;
}

export interface AiRecommendation {
  ingredientId: string;
  ingredientName: string;
  unit: Ingredient["unit"];
  currentStock: number;
  reservedStock: number;
  forecastRequirement: number;
  recommendedReplenishment: number;
  horizonLabel: string;
  confidence: "low" | "medium" | "high";
  reason: string;
  drivers: { label: string; share: number }[];
}

export interface WasteRecord {
  ingredientId: string;
  name: string;
  unit: Ingredient["unit"];
  quantity: number;
  cost: number;
  reason: string;
}

export interface DishTrend {
  dishId: string;
  name: string;
  orders: number;
  changePercent: number;
}

/* ---------------------------------- Billing -------------------------------- */

export interface BillAdjustment {
  id: string;
  label: string;
  /** Minor units. Positive for charges. */
  amount: number;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  tableLabel: string;
  issuedAt: string;
  total: number;
  paymentMethod: AdminPaymentMethod;
  status: "paid" | "unpaid" | "void";
}

export interface RecordPaymentInput {
  tableId: string;
  orderIds: string[];
  method: AdminPaymentMethod;
  amount: number;
  reference?: string;
  discount: number;
  additionalCharges: BillAdjustment[];
}

/* ---------------------------------- Others --------------------------------- */

export interface AdminNotification {
  id: string;
  kind: "order" | "kitchen" | "stock" | "payment" | "table";
  title: string;
  body: string;
  at: string;
  read: boolean;
  href?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  visits: number;
  totalSpend: number;
  lastVisit: string;
  favouriteDish: string;
  tag?: "regular" | "new" | "vip";
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: "owner" | "manager" | "cashier" | "kitchen" | "waiter";
  status: "active" | "invited" | "suspended";
}

export interface SeriesPoint {
  label: string;
  value: number;
}

export interface PopularDish {
  dishId: string;
  name: string;
  orders: number;
  revenue: number;
  imageUrl: string;
}

export interface OverviewMetrics {
  revenue: number;
  revenueChangePercent: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  availableTables: number;
  occupiedTables: number;
  lowStockItems: number;
}

export type DateRangeKey = "today" | "yesterday" | "7d" | "30d";

export interface AdminDataset {
  isSample: true;
  referenceNow: string;
}
