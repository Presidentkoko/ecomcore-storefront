"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cartActions, useCart } from "@/lib/cart-store";
import { MAX_QUANTITY_PER_LINE, formatPrice, priceCart, type Product } from "@/lib/pricing";

export function CartView({ products }: { products: Product[] }) {
  const cart = useCart();
  const priced = priceCart(cart.lines, products, cart.member);
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: cart.lines, member: cart.member }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout failed.");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed.");
      setStatus("idle");
    }
  }

  if (cart.lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Link href="/" className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Cart</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="flex flex-col gap-4">
          {priced.errors.length > 0 && (
            <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Some items need your attention:</p>
              <ul className="mt-1 list-disc pl-5">
                {priced.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <button
                type="button"
                className="mt-2 font-semibold underline"
                onClick={() => {
                  // Keep only the lines that priced cleanly.
                  const valid = new Set(priced.lines.map((l) => l.product.sku));
                  cart.lines.filter((l) => !valid.has(l.sku)).forEach((l) => cartActions.remove(l.sku));
                }}
              >
                Remove unavailable items
              </button>
            </div>
          )}

          <ul className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
            {priced.lines.map(({ product, quantity, unitPrice, lineTotal }) => {
              const max = Math.min(product.stock, MAX_QUANTITY_PER_LINE);
              return (
                <li key={product.sku} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
                  <Link
                    href={`/products/${product.sku}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:h-24 sm:w-24"
                  >
                    <Image src={product.image} alt={product.name} fill sizes="96px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/products/${product.sku}`} className="font-semibold leading-snug hover:underline">
                          {product.name}
                        </Link>
                        <p className="text-sm text-stone-500">
                          {formatPrice(unitPrice)} each
                          {cart.member && (
                            <span className="ml-1 text-stone-400 line-through">
                              {formatPrice(product.regularPrice)}
                            </span>
                          )}
                        </p>
                      </div>
                      <p className="shrink-0 font-semibold tabular-nums">{formatPrice(lineTotal)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 items-center rounded-full border border-stone-300">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="h-9 w-9 disabled:text-stone-300"
                          disabled={quantity <= 1}
                          onClick={() => cartActions.setQuantity(product.sku, quantity - 1)}
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-sm tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          className="h-9 w-9 disabled:text-stone-300"
                          disabled={quantity >= max}
                          onClick={() => cartActions.setQuantity(product.sku, quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="text-sm text-stone-500 underline hover:text-stone-900"
                        onClick={() => cartActions.remove(product.sku)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <label
            className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition ${
              cart.member ? "border-emerald-600 bg-emerald-50" : "border-stone-200 bg-white hover:border-stone-400"
            }`}
          >
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 shrink-0 accent-emerald-700"
              checked={cart.member}
              onChange={(e) => cartActions.setMember(e.target.checked)}
            />
            <span className="flex flex-col gap-1">
              <span className="font-semibold">Become a member (free)</span>
              <span className="text-sm text-stone-600">
                {cart.member
                  ? `You're saving ${formatPrice(priced.memberSavings)} with member prices.`
                  : `Pay member prices and save ${formatPrice(priced.potentialSavings)} on this order.`}
              </span>
            </span>
          </label>

          <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4">
            <dl className="flex flex-col gap-2 text-sm">
              {cart.member && (
                <>
                  <div className="flex justify-between text-stone-500">
                    <dt>Regular price</dt>
                    <dd className="tabular-nums">{formatPrice(priced.subtotal + priced.memberSavings)}</dd>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <dt>Member discount</dt>
                    <dd className="tabular-nums">−{formatPrice(priced.memberSavings)}</dd>
                  </div>
                </>
              )}
              <div className="flex justify-between text-stone-500">
                <dt>Shipping</dt>
                <dd>Free</dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(priced.subtotal)}</dd>
              </div>
              <p className="text-xs text-stone-500">Prices in DKK.</p>
            </dl>

            <button
              type="button"
              onClick={checkout}
              disabled={status === "loading" || priced.lines.length === 0 || priced.errors.length > 0}
              className="h-12 rounded-full bg-stone-900 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              {status === "loading" ? "Redirecting to Stripe…" : "Checkout"}
            </button>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <p className="text-xs text-stone-500">
              Stripe test mode: pay with card 4242 4242 4242 4242, any future date and any CVC.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
