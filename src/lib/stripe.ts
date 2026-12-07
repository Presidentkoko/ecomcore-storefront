import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Returns a Stripe client, or null when STRIPE_SECRET_KEY isn't configured. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  if (!key.startsWith("sk_test_")) {
    // This is a demo store: refuse to run against a live account.
    throw new Error("STRIPE_SECRET_KEY must be a test-mode key (sk_test_...).");
  }
  client ??= new Stripe(key);
  return client;
}
