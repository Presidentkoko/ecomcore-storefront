import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCart, type Product } from "./pricing.ts";

const catalog: Product[] = [
  { sku: "A", name: "Beans", category: "", description: "", image: "", regularPrice: 10000, memberPrice: 8000, stock: 5 },
  { sku: "B", name: "Mug", category: "", description: "", image: "", regularPrice: 5000, memberPrice: 4500, stock: 0 },
  { sku: "C", name: "Filters", category: "", description: "", image: "", regularPrice: 2000, memberPrice: 1500, stock: 10 },
];

test("uses regular prices for non-members", () => {
  const cart = priceCart([{ sku: "A", quantity: 2 }, { sku: "C", quantity: 1 }], catalog, false);
  assert.equal(cart.subtotal, 22000);
  assert.equal(cart.memberSavings, 0);
  assert.equal(cart.potentialSavings, 4500);
  assert.deepEqual(cart.errors, []);
});

test("uses member prices for members", () => {
  const cart = priceCart([{ sku: "A", quantity: 2 }, { sku: "C", quantity: 1 }], catalog, true);
  assert.equal(cart.subtotal, 17500);
  assert.equal(cart.memberSavings, 4500);
  assert.equal(cart.lines[0].unitPrice, 8000);
});

test("rejects out-of-stock products", () => {
  const cart = priceCart([{ sku: "B", quantity: 1 }], catalog, false);
  assert.equal(cart.lines.length, 0);
  assert.match(cart.errors[0], /out of stock/);
});

test("rejects quantities above stock, including duplicate lines", () => {
  const cart = priceCart([{ sku: "A", quantity: 3 }, { sku: "A", quantity: 3 }], catalog, false);
  assert.equal(cart.lines.length, 0);
  assert.match(cart.errors[0], /Only 5/);
});

test("rejects unknown SKUs and invalid quantities", () => {
  const cart = priceCart(
    [{ sku: "Z", quantity: 1 }, { sku: "A", quantity: 0 }, { sku: "C", quantity: 1.5 }],
    catalog,
    false,
  );
  assert.equal(cart.lines.length, 0);
  assert.equal(cart.errors.length, 3);
});
