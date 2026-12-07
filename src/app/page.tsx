import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, LeafIcon, LockIcon, TruckIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { ProductGrid } from "@/components/product-grid";
import { getProducts } from "@/lib/products";

export default async function ProductListPage() {
  const products = await getProducts();
  const cards = Object.fromEntries(products.map((p) => [p.sku, <ProductCard key={p.sku} product={p} />]));
  const [first, second] = products;

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 md:grid-cols-2 md:pb-20 md:pt-16">
        <div className="flex flex-col gap-6">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted">Roasted in Copenhagen</p>
          <h1 className="font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Coffee worth <em className="text-forest">slowing down</em> for.
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted sm:text-lg">
            Small-batch beans and well-made brewing gear. Members pay less on everything, and membership is free.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="#shop"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-white transition hover:bg-forest"
            >
              Shop the collection <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              href="#membership"
              className="inline-flex h-12 items-center rounded-full border border-ink/20 px-6 text-sm font-medium transition hover:border-ink"
            >
              How membership works
            </Link>
          </div>
        </div>

        <div className="relative grid grid-cols-5 gap-4">
          <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-3xl bg-sand">
            <Image src={first.image} alt={first.name} fill priority sizes="(min-width: 768px) 30vw, 60vw" className="object-cover" />
          </div>
          <div className="col-span-2 flex flex-col gap-4 pt-12">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-sand">
              <Image src={second.image} alt={second.name} fill sizes="(min-width: 768px) 20vw, 40vw" className="object-cover" />
            </div>
            <div className="rounded-3xl bg-forest p-5 text-white">
              <p className="font-display text-4xl leading-none">−20%</p>
              <p className="mt-2 text-xs leading-snug text-white/80">Up to, with free membership</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white/60">
        <ul className="mx-auto grid max-w-7xl gap-4 px-4 py-6 text-sm sm:grid-cols-3 sm:px-6">
          {[
            { Icon: TruckIcon, text: "Free shipping in Denmark" },
            { Icon: LeafIcon, text: "Fresh roasts every week" },
            { Icon: LockIcon, text: "Secure checkout with Stripe" },
          ].map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-muted">
                <Icon className="h-5 w-5 text-forest" />
                {text}
              </li>
            ))}
        </ul>
      </section>

      <section id="shop" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl tracking-tight sm:text-5xl">The collection</h2>
            <p className="mt-2 text-muted">{products.length} products, from beans to brewers.</p>
          </div>
        </div>
        <ProductGrid products={products.map(({ sku, category }) => ({ sku, category }))} cards={cards} />
      </section>

      <section id="membership" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24 sm:px-6">
        <div className="grid gap-10 overflow-hidden rounded-3xl bg-forest px-6 py-12 text-white sm:px-12 md:grid-cols-2 md:py-16">
          <div className="flex flex-col gap-4">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/70">Membership</p>
            <h2 className="font-display text-4xl leading-tight sm:text-5xl">Free to join. Cheaper every time.</h2>
            <p className="max-w-md text-white/80">
              Tick &ldquo;Become a member&rdquo; in your cart and every product switches to member prices right away.
            </p>
          </div>
          <ol className="flex flex-col gap-5 self-center">
            {[
              ["Add products to your cart", "Every product shows its member price."],
              ["Tick “Become a member”", "Your cart switches to member prices."],
              ["Check out securely", "Pay with Stripe. It's free to join."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 font-display text-lg">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-white/70">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
