// Pure pricing and cart-validation logic. No imports, so it runs the same in the
// browser, in the checkout route and under `node --test`.

export type Product = {
  sku: string;
  name: string;
  category: string;
  description: string;
  image: string;
  /** Prices are integers in øre (1/100 DKK) to avoid floating-point rounding. */
  regularPrice: number;
  memberPrice: number;
  stock: number;
};

export type CartLine = { sku: string; quantity: number };

export type PricedLine = {
  product: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type PricedCart = {
  lines: PricedLine[];
  subtotal: number;
  /** What the customer saves with member prices (0 when not a member). */
  memberSavings: number;
  /** What the customer would save by becoming a member. */
  potentialSavings: number;
  errors: string[];
};

export const MAX_QUANTITY_PER_LINE = 99;

export function unitPrice(product: Product, member: boolean): number {
  return member ? product.memberPrice : product.regularPrice;
}

/**
 * Prices a cart against the catalog. Invalid lines (unknown SKU, bad quantity,
 * out of stock, more than in stock) are dropped and reported in `errors`, so the
 * caller decides whether to reject (server) or just show a warning (client).
 */
export function priceCart(
  cart: CartLine[],
  catalog: Product[],
  member: boolean,
): PricedCart {
  const bySku = new Map(catalog.map((p) => [p.sku, p]));
  const merged = new Map<string, number>();
  const errors: string[] = [];

  for (const line of cart) {
    if (!Number.isInteger(line.quantity) || line.quantity < 1) {
      errors.push(`Invalid quantity for ${line.sku}.`);
      continue;
    }
    merged.set(line.sku, (merged.get(line.sku) ?? 0) + line.quantity);
  }

  const lines: PricedLine[] = [];
  let regularTotal = 0;
  let memberTotal = 0;

  for (const [sku, quantity] of merged) {
    const product = bySku.get(sku);
    if (!product) {
      errors.push(`Unknown product ${sku}.`);
      continue;
    }
    if (product.stock <= 0) {
      errors.push(`${product.name} is out of stock.`);
      continue;
    }
    if (quantity > product.stock || quantity > MAX_QUANTITY_PER_LINE) {
      errors.push(
        `Only ${Math.min(product.stock, MAX_QUANTITY_PER_LINE)} of ${product.name} available.`,
      );
      continue;
    }
    const price = unitPrice(product, member);
    lines.push({ product, quantity, unitPrice: price, lineTotal: price * quantity });
    regularTotal += product.regularPrice * quantity;
    memberTotal += product.memberPrice * quantity;
  }

  return {
    lines,
    subtotal: member ? memberTotal : regularTotal,
    memberSavings: member ? regularTotal - memberTotal : 0,
    potentialSavings: regularTotal - memberTotal,
    errors,
  };
}

const dkk = new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK" });

export function formatPrice(oere: number): string {
  return dkk.format(oere / 100);
}
