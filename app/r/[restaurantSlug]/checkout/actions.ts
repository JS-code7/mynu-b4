"use server";

import { OrderingUnavailableError, repository } from "@/lib/data/repository";
import { computeTotals, selectionLabels, unitPriceFor, validateSelection } from "@/lib/pricing";
import type { OrderLine, PaymentMethod, PlaceOrderInput, PlaceOrderResult } from "@/lib/types";

const MAX_LINES = 40;
const MAX_QTY_PER_DISH = 20;
const MAX_ORDER_ITEMS = 60;
const PAYMENT_METHODS: PaymentMethod[] = ["pay-at-counter", "cash", "upi"];

const fail = (message: string, code: "validation" | "ordering-unavailable" | "unknown" = "validation"): PlaceOrderResult => ({
  ok: false,
  code,
  message,
});

const isString = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;

/**
 * Validates the order and recomputes every price from the server-side menu.
 * Client-supplied prices are never read.
 */
export async function placeOrder(raw: unknown): Promise<PlaceOrderResult> {
  if (typeof raw !== "object" || raw === null) return fail("Invalid order.");
  const input = raw as Partial<PlaceOrderInput>;

  if (!isString(input.restaurantSlug, 80) || !isString(input.tableToken, 120)) return fail("Invalid table.");
  const customerName = isString(input.customerName, 60) ? input.customerName.trim() : "";
  if (customerName.length < 1) return fail("Please tell us your name.");
  const email = isString(input.email, 120) ? input.email.trim() : "";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("That email address doesn't look right.");
  const notes = isString(input.notes, 280) ? input.notes.trim() : "";
  if (!PAYMENT_METHODS.includes(input.paymentMethod as PaymentMethod)) return fail("Choose a payment method.");
  if (!Array.isArray(input.lines) || input.lines.length === 0) return fail("Your cart is empty.");
  if (input.lines.length > MAX_LINES) return fail("That's a lot of lines — please ask staff to help with large orders.");

  const [session, restaurant, menu] = await Promise.all([
    repository.getTableSession(input.tableToken),
    repository.getRestaurant(input.restaurantSlug),
    repository.getMenu(input.restaurantSlug),
  ]);
  if (!session || session.restaurantSlug !== input.restaurantSlug || !restaurant || !menu) {
    return fail("This table link is no longer valid. Please scan the QR code on your table again.");
  }
  const paymentMethod = input.paymentMethod as PaymentMethod;
  if (!restaurant.acceptedPaymentMethods.includes(paymentMethod)) return fail("That payment method isn't accepted here.");

  const perDish = new Map<string, number>();
  const lines: OrderLine[] = [];
  for (const rawLine of input.lines) {
    if (typeof rawLine !== "object" || rawLine === null) return fail("Invalid item in cart.");
    const { dishId, quantity, selection, instructions } = rawLine;
    const dish = menu.dishes.find((d) => d.id === dishId);
    if (!dish) return fail("An item in your cart is no longer on the menu.");
    if (!dish.isAvailable) return fail(`${dish.name} is sold out. Please remove it from your cart.`);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY_PER_DISH) return fail("Invalid quantity.");
    if (typeof selection !== "object" || selection === null || Array.isArray(selection)) return fail("Invalid options.");
    for (const v of Object.values(selection)) {
      if (!Array.isArray(v) || v.some((id) => typeof id !== "string")) return fail("Invalid options.");
    }
    const selectionError = validateSelection(dish, selection);
    if (selectionError) return fail(`${dish.name}: ${selectionError}`);
    if (instructions !== undefined && !isString(instructions, 140)) return fail("Kitchen notes are too long.");
    if (instructions && !dish.allowsSpecialInstructions) return fail(`${dish.name} doesn't take special instructions.`);

    const total = (perDish.get(dish.id) ?? 0) + quantity;
    if (total > MAX_QTY_PER_DISH) return fail(`You can order up to ${MAX_QTY_PER_DISH} of ${dish.name}.`);
    perDish.set(dish.id, total);

    lines.push({
      dishId: dish.id,
      name: dish.name,
      quantity,
      unitPrice: unitPriceFor(dish, selection),
      selectionLabels: selectionLabels(dish, selection),
      instructions: instructions?.trim() || undefined,
    });
  }
  const itemCount = [...perDish.values()].reduce((a, b) => a + b, 0);
  if (itemCount > MAX_ORDER_ITEMS) return fail("That's a large order — please ask our staff to help.");

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const { taxLines, total } = computeTotals(subtotal, restaurant.taxes);

  try {
    const orderId = await repository.createOrder(
      {
        restaurantSlug: restaurant.slug,
        tableLabel: session.tableLabel,
        customerName,
        lines,
        subtotal,
        taxes: taxLines,
        total,
        paymentMethod,
        paymentStatus: paymentMethod === "upi" ? "pending-verification" : "unpaid",
        status: "received",
        estimatedPrepMinutes: undefined,
      },
      session.token,
    );
    return { ok: true, orderId };
  } catch (error) {
    if (error instanceof OrderingUnavailableError) {
      return fail(
        "Online ordering isn't connected to this kitchen yet, so nothing was sent. Please order with your server.",
        "ordering-unavailable",
      );
    }
    console.error("[placeOrder] failed", error);
    return fail("We couldn't place your order. Please try again or ask your server.", "unknown");
  }
}
