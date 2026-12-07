"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CheckIcon, LockIcon } from "@/components/icons";
import { QuantityStepper } from "@/components/quantity-stepper";
import { cartActions, useCart } from "@/lib/cart-store";
import { MAX_QUANTITY_PER_LINE, formatPrice, priceCart, type Product } from "@/lib/pricing";

export function CartView({ products }: { products: Product[] }) {
  const cart = useCart();
  const priced = priceCart(cart.lines, products, cart.member);
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const count = priced.lines.reduce((s, l) => s + l.quantity, 0);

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
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-4 py-24 text-center">
        <h1 className="font-display text-5xl">Your cart is empty</h1>
        <p className="text-muted">Find something you like in the collection.</p>
        <Link
          href="/#shop"
          className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-forest"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h1 className="font-display text-5xl tracking-tight">Cart</h1>
        <Link href="/#shop" className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
          Continue shopping
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-4">
          {priced.errors.length > 0 && (
            <div role="alert" className="rounded-2xl border border-clay/30 bg-clay/5 p-4 text-sm text-clay">
              <p className="font-semibold">Some items need your attention:</p>
              <ul className="mt-1 list-disc pl-5">
                {priced.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <button
                type="button"
                className="mt-2 font-semibold underline underline-offset-4"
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

          <div className="hidden grid-cols-[1fr_auto_100px] gap-6 border-b border-line pb-3 text-xs font-medium uppercase tracking-[0.15em] text-muted sm:grid">
            <span>Product</span>
            <span>Quantity</span>
            <span className="text-right">Total</span>
          </div>

          <ul className="divide-y divide-line">
            {priced.lines.map(({ product, quantity, unitPrice, lineTotal }) => (
              <li key={product.sku} className="grid grid-cols-[auto_1fr] gap-4 py-5 sm:grid-cols-[1fr_auto_100px] sm:items-center sm:gap-6">
                <div className="contents sm:flex sm:items-center sm:gap-4">
                  <Link
                    href={`/products/${product.sku}`}
                    className="relative row-span-2 h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand"
                  >
                    <Image src={product.image} alt={product.name} fill sizes="96px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-col gap-1">
                    <Link href={`/products/${product.sku}`} className="font-medium leading-snug underline-offset-4 hover:underline">
                      {product.name}
                    </Link>
                    <p className="text-sm text-muted">
                      <span className={cart.member ? "text-forest" : ""}>{formatPrice(unitPrice)}</span>
                      {cart.member && <span className="ml-2 line-through">{formatPrice(product.regularPrice)}</span>}
                    </p>
                    <p className="text-xs text-muted">SKU {product.sku}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-center sm:gap-1">
                  <QuantityStepper
                    size="sm"
                    label={`Quantity of ${product.name}`}
                    value={quantity}
                    max={Math.min(product.stock, MAX_QUANTITY_PER_LINE)}
                    onChange={(q) => cartActions.setQuantity(product.sku, q)}
                  />
                  <button
                    type="button"
                    className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline"
                    onClick={() => cartActions.remove(product.sku)}
                  >
                    Remove
                  </button>
                </div>
                <p className="col-start-2 text-right font-medium tabular-nums sm:col-start-auto">
                  {formatPrice(lineTotal)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-28">
          <label
            className={`flex cursor-pointer gap-4 rounded-3xl border p-5 transition ${
              cart.member ? "border-forest bg-forest text-white" : "border-line bg-white hover:border-ink/40"
            }`}
          >
            <input
              type="checkbox"
              className="peer sr-only"
              checked={cart.member}
              onChange={(e) => cartActions.setMember(e.target.checked)}
            />
            <span
              aria-hidden
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-forest peer-focus-visible:ring-offset-2 ${
                cart.member ? "border-white bg-white text-forest" : "border-ink/30 bg-white"
              }`}
            >
              {cart.member && <CheckIcon className="h-4 w-4" strokeWidth={2.4} />}
            </span>
            <span className="flex flex-col gap-1">
              <span className="font-medium">Become a member, it&apos;s free</span>
              <span className={`text-sm ${cart.member ? "text-white/80" : "text-muted"}`}>
                {cart.member
                  ? `Member prices applied. You save ${formatPrice(priced.memberSavings)}.`
                  : `Get member prices and save ${formatPrice(priced.potentialSavings)} on this order.`}
              </span>
            </span>
          </label>

          <div className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Order summary</h2>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">
                  Subtotal ({count} {count === 1 ? "item" : "items"})
                </dt>
                <dd className="tabular-nums">{formatPrice(priced.subtotal + priced.memberSavings)}</dd>
              </div>
              {cart.member && (
                <div className="flex justify-between text-forest">
                  <dt>Member discount</dt>
                  <dd className="tabular-nums">−{formatPrice(priced.memberSavings)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd>Free</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <dt className="font-medium">Total</dt>
                <dd className="text-2xl font-semibold tabular-nums">{formatPrice(priced.subtotal)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={checkout}
              disabled={status === "loading" || priced.lines.length === 0 || priced.errors.length > 0}
              className="flex h-13 items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-white transition hover:bg-forest disabled:cursor-not-allowed disabled:bg-sand disabled:text-muted"
            >
              <LockIcon className="h-4 w-4" />
              {status === "loading" ? "Redirecting to Stripe…" : "Checkout securely"}
            </button>
            {error && (
              <p role="alert" className="rounded-xl bg-clay/5 px-3 py-2 text-sm text-clay">
                {error}
              </p>
            )}
            <p className="text-center text-xs leading-relaxed text-muted">
              Stripe test mode. Use card <span className="font-mono">4242 4242 4242 4242</span>, any future date and
              any CVC.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
