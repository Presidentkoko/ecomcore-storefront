import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/pricing";
import { AddToCart } from "./add-to-cart";
import { PriceTag } from "./price-tag";
import { StockBadge } from "./stock-badge";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock <= 0;
  const savingPct = Math.round((1 - product.memberPrice / product.regularPrice) * 100);

  return (
    <article className="group flex w-full flex-col gap-4">
      <Link
        href={`/products/${product.sku}`}
        className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-sand"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={`object-cover transition duration-500 ease-out group-hover:scale-[1.04] ${
            soldOut ? "opacity-60 grayscale" : ""
          }`}
        />
        <span className="absolute left-3 top-3">
          <StockBadge stock={product.stock} />
        </span>
        {!soldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-forest px-2 py-1 text-[11px] font-semibold text-white">
            −{savingPct}% members
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 px-0.5">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">{product.category}</p>
          <h3 className="text-[15px] font-medium leading-snug">
            <Link href={`/products/${product.sku}`} className="underline-offset-4 hover:underline">
              {product.name}
            </Link>
          </h3>
        </div>
        <div className="mt-auto flex flex-col gap-3">
          <PriceTag regularPrice={product.regularPrice} memberPrice={product.memberPrice} />
          <AddToCart sku={product.sku} stock={product.stock} compact />
        </div>
      </div>
    </article>
  );
}
