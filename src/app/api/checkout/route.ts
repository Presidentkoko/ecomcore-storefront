import { NextResponse, type NextRequest } from "next/server";
import { priceCart, type CartLine } from "@/lib/pricing";
import { getProducts } from "@/lib/products";
import { getStripe } from "@/lib/stripe";

type CheckoutBody = { lines?: unknown; member?: unknown };

function parseLines(value: unknown): CartLine[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) return null;
  const lines: CartLine[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return null;
    const { sku, quantity } = item as Record<string, unknown>;
    if (typeof sku !== "string" || typeof quantity !== "number") return null;
    lines.push({ sku, quantity });
  }
  return lines;
}

export async function POST(request: NextRequest) {
  let body: CheckoutBody;
  try {
    body = (await request.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const lines = parseLines(body.lines);
  if (!lines) {
    return NextResponse.json({ error: "Your cart is empty or invalid." }, { status: 400 });
  }
  const member = body.member === true;

  // Never trust prices or stock from the browser: re-price against the catalog.
  const cart = priceCart(lines, await getProducts(), member);
  if (cart.errors.length > 0 || cart.lines.length === 0) {
    return NextResponse.json({ error: cart.errors.join(" ") || "Your cart is empty." }, { status: 409 });
  }

  let stripe;
  try {
    stripe = getStripe();
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  if (!stripe) {
    return NextResponse.json(
      { error: "Checkout isn't configured: set STRIPE_SECRET_KEY to a Stripe test key." },
      { status: 503 },
    );
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: cart.lines.map(({ product, quantity, unitPrice }) => ({
        quantity,
        price_data: {
          currency: "dkk",
          unit_amount: unitPrice,
          product_data: {
            name: member ? `${product.name} (member price)` : product.name,
            metadata: { sku: product.sku },
          },
        },
      })),
      metadata: {
        member: String(member),
        skus: cart.lines.map((l) => `${l.product.sku}x${l.quantity}`).join(",").slice(0, 500),
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });

    if (!session.url) throw new Error("Stripe did not return a checkout URL.");
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Stripe checkout failed", e);
    return NextResponse.json({ error: "Could not start checkout. Please try again." }, { status: 502 });
  }
}
