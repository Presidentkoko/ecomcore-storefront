import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { PriceTag } from "@/components/price-tag";
import { StockBadge } from "@/components/stock-badge";
import { getProduct, getProducts } from "@/lib/products";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ sku: p.sku }));
}

export async function generateMetadata({ params }: PageProps<"/products/[sku]">): Promise<Metadata> {
  const { sku } = await params;
  const product = await getProduct(sku);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[sku]">) {
  const { sku } = await params;
  const product = await getProduct(sku);
  if (!product) notFound();

  const soldOut = product.stock <= 0;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/" className="text-sm text-stone-600 hover:underline">
        ← All products
      </Link>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-stone-200 bg-stone-100">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className={`object-cover ${soldOut ? "opacity-50 grayscale" : ""}`}
          />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="text-sm uppercase tracking-wide text-stone-500">{product.category}</p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{product.name}</h1>
            <p className="text-xs text-stone-500">SKU {product.sku}</p>
          </div>

          <PriceTag regularPrice={product.regularPrice} memberPrice={product.memberPrice} size="lg" />

          <div>
            <StockBadge stock={product.stock} />
          </div>

          <AddToCart sku={product.sku} stock={product.stock} />

          {soldOut && (
            <p className="text-sm text-stone-600">
              This product is sold out right now and can&apos;t be added to the cart.
            </p>
          )}

          <p className="leading-relaxed text-stone-700">{product.description}</p>
        </div>
      </div>
    </div>
  );
}
