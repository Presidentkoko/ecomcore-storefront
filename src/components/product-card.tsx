import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/pricing";
import { AddToCart } from "./add-to-cart";
import { PriceTag } from "./price-tag";
import { StockBadge } from "./stock-badge";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock <= 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <Link href={`/products/${product.sku}`} className="group relative block aspect-square bg-stone-100">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={`object-cover transition group-hover:scale-[1.02] ${soldOut ? "opacity-50 grayscale" : ""}`}
        />
        <span className="absolute left-2 top-2">
          <StockBadge stock={product.stock} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500">{product.category}</p>
          <h2 className="mt-0.5 text-sm font-semibold leading-snug sm:text-base">
            <Link href={`/products/${product.sku}`} className="hover:underline">
              {product.name}
            </Link>
          </h2>
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <PriceTag regularPrice={product.regularPrice} memberPrice={product.memberPrice} />
          <AddToCart sku={product.sku} stock={product.stock} compact />
        </div>
      </div>
    </article>
  );
}
