import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Returns a Stripe client, or null when STRIPE_SECRET_KEY isn't configured. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim().replace(/^["']|["']$/g, "");
  if (!key) return null;
  // This is a demo store: only test-mode secret or restricted keys are accepted.
  if (!key.startsWith("sk_test_") && !key.startsWith("rk_test_")) {
    throw new Error(describeWrongKey(key));
  }
  client ??= new Stripe(key);
  return client;
}

// Says what kind of value was configured without revealing it.
function describeWrongKey(key: string): string {
  if (key.startsWith("pk_")) return "STRIPE_SECRET_KEY is set to the publishable key (pk_...). Use the secret key (sk_test_...).";
  if (key.includes("_live_")) return "STRIPE_SECRET_KEY is a live key. This demo only accepts test-mode keys (sk_test_...).";
  return "STRIPE_SECRET_KEY must be a Stripe test-mode secret key (sk_test_...).";
}
