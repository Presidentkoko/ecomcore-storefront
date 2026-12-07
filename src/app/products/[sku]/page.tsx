import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { LockIcon, ReturnIcon, TruckIcon } from "@/components/icons";
import { PriceTag } from "@/components/price-tag";
import { ProductCard } from "@/components/product-card";
import { StockBadge } from "@/components/stock-badge";
import { formatPrice } from "@/lib/pricing";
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
  const saving = product.regularPrice - product.memberPrice;
  // Same category first, then fill up with other products.
  const others = (await getProducts()).filter((p) => p.sku !== product.sku);
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/#shop" className="hover:text-ink">
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-14">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-sand md:aspect-[4/5]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className={`object-cover ${soldOut ? "opacity-60 grayscale" : ""}`}
          />
        </div>

        <div className="flex flex-col gap-6 md:sticky md:top-28 md:self-start">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">{product.category}</p>
            <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">{product.name}</h1>
            <div className="flex items-center gap-4 text-xs text-muted">
              <StockBadge stock={product.stock} subtle />
              <span>SKU {product.sku}</span>
            </div>
          </div>

          <PriceTag regularPrice={product.regularPrice} memberPrice={product.memberPrice} size="lg" />

          <p className="leading-relaxed text-muted">{product.description}</p>

          {!soldOut && (
            <div className="rounded-2xl border border-forest/20 bg-forest-soft px-4 py-3 text-sm text-forest">
              Members save <strong>{formatPrice(saving)}</strong> on this item. Join for free in your cart.
            </div>
          )}

          <AddToCart sku={product.sku} stock={product.stock} />

          {soldOut && (
            <p className="text-sm text-muted">This product is sold out right now and can&apos;t be added to the cart.</p>
          )}

          <ul className="flex flex-col divide-y divide-line border-y border-line text-sm">
            {[
              { Icon: TruckIcon, text: "Free shipping in Denmark" },
              { Icon: ReturnIcon, text: "Easy returns" },
              { Icon: LockIcon, text: "Secure checkout with Stripe" },
            ].map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-3 py-3 text-muted">
                  <Icon className="h-5 w-5 text-forest" />
                  {text}
                </li>
              ))}
          </ul>
        </div>
      </div>

      <section className="pt-24">
        <h2 className="mb-8 font-display text-3xl tracking-tight sm:text-4xl">You might also like</h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {related.map((p) => (
            <li key={p.sku} className="flex">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
