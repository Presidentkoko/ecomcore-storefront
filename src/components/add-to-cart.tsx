"use client";

import { useState } from "react";
import { cartActions, quantityInCart, useCart } from "@/lib/cart-store";
import { MAX_QUANTITY_PER_LINE } from "@/lib/pricing";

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
  const [added, setAdded] = useState(false);

  const maxStock = Math.min(stock, MAX_QUANTITY_PER_LINE);
  const inCart = quantityInCart(cart, sku);
  const remaining = Math.max(maxStock - inCart, 0);
  const soldOut = stock <= 0;
  const disabled = soldOut || remaining === 0;
  const qty = Math.min(quantity, Math.max(remaining, 1));

  const label = soldOut
    ? "Out of stock"
    : remaining === 0
      ? "All in cart"
      : added
        ? "Added ✓"
        : "Add to cart";

  function add() {
    if (disabled) return;
    cartActions.add(sku, compact ? 1 : qty, maxStock);
    setQuantity(1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  const button = (
    <button
      type="button"
      onClick={add}
      disabled={disabled}
      className="h-11 flex-1 rounded-full bg-stone-900 px-5 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
    >
      {label}
    </button>
  );

  if (compact) return <div className="flex">{button}</div>;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-3">
        <div className="flex h-11 items-center rounded-full border border-stone-300">
          <button
            type="button"
            aria-label="Decrease quantity"
            className="h-11 w-11 text-lg disabled:text-stone-300"
            disabled={disabled || qty <= 1}
            onClick={() => setQuantity(qty - 1)}
          >
            −
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">
            {disabled ? 0 : qty}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            className="h-11 w-11 text-lg disabled:text-stone-300"
            disabled={disabled || qty >= remaining}
            onClick={() => setQuantity(qty + 1)}
          >
            +
          </button>
        </div>
        {button}
      </div>
      {inCart > 0 && (
        <p className="text-sm text-stone-500">
          {inCart} in your cart{remaining === 0 && !soldOut ? " (all available stock)" : ""}
        </p>
      )}
    </div>
  );
}
