"use client";

import { openCartDrawer, useCart } from "@/lib/cart-store";
import { BagIcon } from "./icons";

export function CartLink() {
  const { lines } = useCart();
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <button
      type="button"
      onClick={openCartDrawer}
      className="relative flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium transition hover:bg-sand"
      aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
    >
      <BagIcon className="h-5 w-5" />
      <span className="hidden sm:inline">Cart</span>
      <span
        className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums transition ${
          count > 0 ? "bg-ink text-white" : "bg-sand text-muted"
        }`}
      >
        {count}
      </span>
    </button>
  );
}
