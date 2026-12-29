import "server-only";

import type { Dish, Menu, Order, Restaurant, TableSession } from "../types";
import { demoMenu, demoRestaurant, demoTableSessions, sampleOrder } from "./demo-data";

/**
 * Single seam between the customer UI and the restaurant backend.
 *
 * Every page reads through this interface. While MENU_DATA_SOURCE is unset
 * (or "demo") the UI fixtures are used; set it to "backend" once
 * `backendRepository` is implemented against the existing Supabase project.
 */
export interface CustomerRepository {
  getTableSession(token: string): Promise<TableSession | null>;
  getRestaurant(slug: string): Promise<Restaurant | null>;
  getMenu(slug: string): Promise<Menu | null>;
  getOrder(slug: string, orderId: string): Promise<Order | null>;
  /** Persists a fully validated, server-priced order. Returns the new order id. */
  createOrder(order: Omit<Order, "id" | "orderNumber" | "history" | "createdAt">, tableToken: string): Promise<string>;
}

export class OrderingUnavailableError extends Error {
  constructor() {
    super("Ordering is not connected to a kitchen backend yet.");
    this.name = "OrderingUnavailableError";
  }
}

const demoRepository: CustomerRepository = {
  async getTableSession(token) {
    return demoTableSessions.find((s) => s.token === token) ?? null;
  },
  async getRestaurant(slug) {
    return slug === demoRestaurant.slug ? demoRestaurant : null;
  },
  async getMenu(slug) {
    return slug === demoRestaurant.slug ? demoMenu : null;
  },
  async getOrder(slug, orderId) {
    return slug === sampleOrder.restaurantSlug && orderId === sampleOrder.id ? sampleOrder : null;
  },
  async createOrder() {
    throw new OrderingUnavailableError();
  },
};

const backendRepository: CustomerRepository = {
  async getTableSession() {
    throw new Error("backendRepository.getTableSession is not implemented");
  },
  async getRestaurant() {
    throw new Error("backendRepository.getRestaurant is not implemented");
  },
  async getMenu() {
    throw new Error("backendRepository.getMenu is not implemented");
  },
  async getOrder() {
    throw new Error("backendRepository.getOrder is not implemented");
  },
  async createOrder() {
    throw new OrderingUnavailableError();
  },
};

export const repository: CustomerRepository =
  process.env.MENU_DATA_SOURCE === "backend" ? backendRepository : demoRepository;

export const isDemoData = process.env.MENU_DATA_SOURCE !== "backend";

export async function getDish(slug: string, dishId: string): Promise<{ restaurant: Restaurant; dish: Dish } | null> {
  const [restaurant, menu] = await Promise.all([repository.getRestaurant(slug), repository.getMenu(slug)]);
  const dish = menu?.dishes.find((d) => d.id === dishId);
  return restaurant && dish ? { restaurant, dish } : null;
}
