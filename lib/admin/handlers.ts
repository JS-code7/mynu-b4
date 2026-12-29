/**
 * Event-handler contracts for connecting the admin UI to existing services.
 *
 * Every workspace accepts an optional `actions` prop. When a handler is supplied
 * the UI calls it with plain data; when it is missing the UI only updates its own
 * local state and tells the user the change was not saved. Nothing here talks to a backend.
 */
import type {
  AdminOrderStatus,
  IngredientInput,
  KotStatus,
  MenuItemInput,
  RecordPaymentInput,
  StockAdjustmentInput,
  TableInput,
  RecipeLine,
  BillAdjustment,
} from "./types";

type Result = void | Promise<void>;

export interface TableActions {
  openTable?: (tableId: string, guests: number) => Result;
  addOrder?: (tableId: string) => Result;
  moveOrder?: (fromTableId: string, toTableId: string) => Result;
  mergeTables?: (sourceTableId: string, targetTableId: string) => Result;
  closeSession?: (tableId: string) => Result;
  markCleaned?: (tableId: string) => Result;
  saveTable?: (input: TableInput) => Result;
}

export interface OrderActions {
  updateStatus?: (orderId: string, status: AdminOrderStatus) => Result;
  cancelOrder?: (orderId: string, reason: string) => Result;
  printKot?: (orderId: string) => Result;
}

export interface MenuActions {
  saveItem?: (input: MenuItemInput) => Result;
  setAvailability?: (itemId: string, isAvailable: boolean) => Result;
  deactivateItem?: (itemId: string) => Result;
  saveCategory?: (input: { id?: string; label: string }) => Result;
  deleteCategory?: (categoryId: string) => Result;
}

export interface KitchenActions {
  updateTicketStatus?: (ticketId: string, status: KotStatus) => Result;
  setItemReady?: (ticketId: string, itemId: string, ready: boolean) => Result;
}

export interface BillingActions {
  generateInvoice?: (tableId: string, orderIds: string[], adjustments: { discount: number; charges: BillAdjustment[] }) => Result;
  recordPayment?: (input: RecordPaymentInput) => Result;
  printReceipt?: (tableId: string) => Result;
  downloadInvoice?: (invoiceId: string) => Result;
}

export interface InventoryActions {
  saveIngredient?: (input: IngredientInput) => Result;
  adjustStock?: (input: StockAdjustmentInput) => Result;
  saveRecipe?: (dishId: string, lines: RecipeLine[]) => Result;
}

export interface QrActions {
  generate?: (tableId: string) => Result;
  regenerateToken?: (tableId: string) => Result;
  revoke?: (tableId: string) => Result;
}
