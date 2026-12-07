import { ProductCard } from "@/components/product-card";
import { getProducts } from "@/lib/products";

export default async function ProductListPage() {
  const products = await getProducts();

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-800 to-sky-900 px-5 py-8 text-white sm:px-10 sm:py-12">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">Coffee and brewing gear</h1>
        <p className="mt-2 max-w-xl text-sm text-emerald-50 sm:text-base">
          Members get lower prices on everything. Become a member for free in your cart.
        </p>
      </section>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.sku} className="flex">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
