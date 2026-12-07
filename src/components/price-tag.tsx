"use client";

import { useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/pricing";

// Shows both prices. Once the shopper has chosen membership in the cart, the
// member price is shown as the active one everywhere.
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

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span
          className={
            member
              ? `text-stone-400 line-through ${big ? "text-lg" : "text-sm"}`
              : `font-semibold text-stone-900 ${big ? "text-2xl" : "text-base"}`
          }
        >
          {formatPrice(regularPrice)}
        </span>
        {member && (
          <span className={`font-semibold text-emerald-700 ${big ? "text-2xl" : "text-base"}`}>
            {formatPrice(memberPrice)}
          </span>
        )}
      </div>
      {!member && (
        <span className={`text-emerald-700 ${big ? "text-base" : "text-sm"}`}>
          Members: <span className="font-semibold">{formatPrice(memberPrice)}</span>
        </span>
      )}
      {member && <span className="text-xs font-medium text-emerald-700">Member price</span>}
    </div>
  );
}
