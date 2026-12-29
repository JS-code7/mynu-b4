"use client";

import { useEffect, useState } from "react";
import type { Order } from "@/lib/types";

export type OrderSubscription = (orderId: string, onUpdate: (patch: Partial<Order>) => void) => () => void;

/**
 * Replace with a real-time subscription (e.g. a Supabase channel on the
 * orders table) once the backend is connected. Sample orders never change.
 */
const noopSubscription: OrderSubscription = () => () => {};

export function useOrderUpdates(initial: Order, subscribe: OrderSubscription = noopSubscription) {
  const [order, setOrder] = useState(initial);

  useEffect(() => {
    if (initial.isSample) return;
    return subscribe(initial.id, (patch) => setOrder((prev) => ({ ...prev, ...patch })));
  }, [initial.id, initial.isSample, subscribe]);

  return order;
}
