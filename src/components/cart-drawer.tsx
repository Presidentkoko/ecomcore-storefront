"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CART_OPEN_EVENT, cartActions, useCart } from "@/lib/cart-store";
import { MAX_QUANTITY_PER_LINE, formatPrice, priceCart, type Product } from "@/lib/pricing";
import { BagIcon, CloseIcon } from "./icons";
import { QuantityStepper } from "./quantity-stepper";

// Slide-over mini cart. Uses a native <dialog>, so focus trapping, Escape to
// close and the backdrop come from the browser.
export function CartDrawer({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const cart = useCart();
  const priced = priceCart(cart.lines, products, cart.member);
  const pathname = usePathname();
  const count = priced.lines.reduce((s, l) => s + l.quantity, 0);

  useEffect(() => {
    const open = () => {
      // On the cart page itself the drawer would only duplicate what's shown.
      if (window.location.pathname !== "/cart") ref.current?.showModal();
    };
    window.addEventListener(CART_OPEN_EVENT, open);
    return () => window.removeEventListener(CART_OPEN_EVENT, open);
  }, []);

  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      className="drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-md bg-cream p-0 text-ink shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-2xl">
            Your cart <span className="font-sans text-sm text-muted">({count})</span>
          </h2>
          <button type="button" onClick={close} aria-label="Close cart" className="rounded-full p-2 hover:bg-sand">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {priced.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand">
              <BagIcon className="h-6 w-6 text-muted" />
            </span>
            <p className="text-muted">Your cart is empty.</p>
            <button
              type="button"
              onClick={close}
              className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white hover:bg-forest"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {priced.lines.map(({ product, quantity, lineTotal }) => (
                <li key={product.sku} className="flex gap-4 py-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div className="flex justify-between gap-3">
                      <p className="text-sm font-medium leading-snug">{product.name}</p>
                      <p className="shrink-0 text-sm font-medium tabular-nums">{formatPrice(lineTotal)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <QuantityStepper
                        size="sm"
                        label={`Quantity of ${product.name}`}
                        value={quantity}
                        max={Math.min(product.stock, MAX_QUANTITY_PER_LINE)}
                        onChange={(q) => cartActions.setQuantity(product.sku, q)}
                      />
                      <button
                        type="button"
                        onClick={() => cartActions.remove(product.sku)}
                        className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-4 border-t border-line bg-white px-5 py-5">
              {!cart.member && priced.potentialSavings > 0 && (
                <p className="rounded-xl bg-forest-soft px-4 py-3 text-sm text-forest">
                  Become a member for free and save <strong>{formatPrice(priced.potentialSavings)}</strong> on this order.
                </p>
              )}
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">{cart.member ? "Subtotal (member prices)" : "Subtotal"}</span>
                <span className="text-lg font-semibold tabular-nums">{formatPrice(priced.subtotal)}</span>
              </div>
              <Link
                href="/cart"
                onClick={close}
                className="flex h-12 items-center justify-center rounded-full bg-ink text-sm font-medium text-white transition hover:bg-forest"
              >
                Go to checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
