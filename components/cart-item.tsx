"use client";

import { cartActions, MAX_QUANTITY_PER_DISH } from "@/lib/cart-store";
import type { CartLine } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { DietaryMarker } from "./dietary-marker";
import { PlateImage } from "./plate-image";
import { QuantitySelector } from "./quantity-selector";

export function CartItem({ line, currency, locale }: { line: CartLine; currency: string; locale: string }) {
  return (
    <li className="flex gap-4 py-4">
      <PlateImage src={line.imageUrl} alt="" sizes="80px" className="size-20 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="flex items-center gap-2 font-serif text-lg leading-snug text-foreground">
              <DietaryMarker type={line.dietary} />
              <span className="truncate">{line.name}</span>
            </h3>
            {line.selectionLabels.length > 0 && (
              <p className="text-sm leading-relaxed text-muted-foreground">{line.selectionLabels.join(" · ")}</p>
            )}
            {line.instructions && (
              <p className="text-sm italic leading-relaxed text-muted-foreground">&ldquo;{line.instructions}&rdquo;</p>
            )}
          </div>
          <p className="shrink-0 font-semibold tabular-nums text-foreground">
            {formatMoney(line.unitPrice * line.quantity, currency, locale)}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{formatMoney(line.unitPrice, currency, locale)} each</p>
          <QuantitySelector
            size="sm"
            removable
            min={0}
            max={MAX_QUANTITY_PER_DISH}
            value={line.quantity}
            onChange={(q) => cartActions.setQuantity(line.lineId, q)}
            label={`Quantity of ${line.name}`}
          />
        </div>
      </div>
    </li>
  );
}
