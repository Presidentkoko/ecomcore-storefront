import type { Metadata } from "next";
import { CartView } from "./cart-view";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const products = await getProducts();
  return <CartView products={products} />;
}
