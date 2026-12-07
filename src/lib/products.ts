import "server-only";
import data from "@/data/products.json";
import type { Product } from "./pricing";

// The "mock API": products come from a JSON file. Swapping this for a real
// backend only means changing these two functions.
const products: Product[] = data;

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProduct(sku: string): Promise<Product | undefined> {
  return products.find((p) => p.sku === sku);
}
