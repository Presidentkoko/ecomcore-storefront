"use client";

import { useState } from "react";
import { cartActions, openCartDrawer, quantityInCart, useCart } from "@/lib/cart-store";
import { MAX_QUANTITY_PER_LINE } from "@/lib/pricing";
import { QuantityStepper } from "./quantity-stepper";

export function AddToCart({
  sku,
  stock,
  compact = false,
}: {
  sku: string;
  stock: number;
  compact?: boolean;
}) {
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);

  const maxStock = Math.min(stock, MAX_QUANTITY_PER_LINE);
  const inCart = quantityInCart(cart, sku);
  const remaining = Math.max(maxStock - inCart, 0);
  const soldOut = stock <= 0;
  const disabled = soldOut || remaining === 0;
  const qty = Math.min(quantity, Math.max(remaining, 1));

  const label = soldOut ? "Sold out" : remaining === 0 ? "All stock in cart" : "Add to cart";

  function add() {
    if (disabled) return;
    cartActions.add(sku, compact ? 1 : qty, maxStock);
    setQuantity(1);
    openCartDrawer();
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={add}
        disabled={disabled}
        className="h-10 w-full rounded-full border border-ink text-sm font-medium transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent"
      >
        {label}
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <QuantityStepper
          label="Quantity"
          value={disabled ? 0 : qty}
          max={remaining}
          onChange={setQuantity}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={add}
          disabled={disabled}
          className="h-12 flex-1 rounded-full bg-ink px-6 text-sm font-medium text-white transition hover:bg-forest disabled:cursor-not-allowed disabled:bg-sand disabled:text-muted"
        >
          {label}
        </button>
      </div>
      {inCart > 0 && (
        <p className="text-sm text-muted">
          {inCart} already in your cart{remaining === 0 && !soldOut ? " (that's all we have)" : ""}.
        </p>
      )}
    </div>
  );
}
