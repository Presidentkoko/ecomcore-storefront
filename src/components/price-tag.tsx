"use client";

import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/pricing";

// Shows both prices. Once the shopper has chosen membership in the cart, the
// member price becomes the active one everywhere.
export function PriceTag({
  regularPrice,
  memberPrice,
  size = "md",
}: {
  regularPrice: number;
  memberPrice: number;
  size?: "md" | "lg";
}) {
  const { member } = useCart();
  const big = size === "lg";
  const main = big ? "text-3xl" : "text-base";
  const sub = big ? "text-base" : "text-[13px]";

  if (member) {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className={`font-semibold text-forest tabular-nums ${main}`}>{formatPrice(memberPrice)}</span>
          <span className={`text-muted line-through tabular-nums ${sub}`}>{formatPrice(regularPrice)}</span>
        </div>
        <span className="text-xs font-medium text-forest">Your member price</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <span className={`font-semibold tabular-nums ${main}`}>{formatPrice(regularPrice)}</span>
      <span className={`flex flex-wrap items-center gap-x-1.5 text-forest ${sub}`}>
        <span className="font-semibold tabular-nums">{formatPrice(memberPrice)}</span>
        <span className="text-forest/80">for members</span>
      </span>
    </div>
  );
}
