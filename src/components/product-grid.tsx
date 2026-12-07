"use client";

import { useState, type ReactNode } from "react";
import type { Product } from "@/lib/pricing";

// Client-side category filter. The cards are rendered on the server and passed
// in, so filtering just hides/shows them without refetching anything.
export function ProductGrid({
  products,
  cards,
}: {
  products: Pick<Product, "sku" | "category">[];
  cards: Record<string, ReactNode>;
}) {
  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  const [active, setActive] = useState("All");
  const visible = products.filter((p) => active === "All" || p.category === active);

  return (
    <div className="flex flex-col gap-8">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by category">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={active === c}
            onClick={() => setActive(c)}
            className={`h-9 shrink-0 rounded-full border px-4 text-sm transition ${
              active === c ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
        {visible.map((p) => (
          <li key={p.sku} className="flex">
            {cards[p.sku]}
          </li>
        ))}
      </ul>
    </div>
  );
}
