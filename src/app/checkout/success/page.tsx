import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckIcon } from "@/components/icons";
import { formatPrice } from "@/lib/pricing";
import { getStripe } from "@/lib/stripe";
import { ClearCart } from "./clear-cart";

export const metadata: Metadata = { title: "Order confirmed" };

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest text-white">
        <CheckIcon className="h-8 w-8" strokeWidth={2} />
      </div>
      <h1 className="font-display text-5xl tracking-tight">Thank you</h1>
      <Suspense fallback={<p className="text-muted">Confirming your payment…</p>}>
        <OrderSummary searchParams={searchParams} />
      </Suspense>
      <Link
        href="/"
        className="mt-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-forest"
      >
        Continue shopping
      </Link>
    </div>
  );
}

async function OrderSummary({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : null;

  let total: number | null = null;
  let email: string | null = null;
  let paid = false;

  const stripe = sessionId?.startsWith("cs_") ? getStripe() : null;
  if (stripe && sessionId) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      paid = session.payment_status === "paid";
      total = session.amount_total;
      email = session.customer_details?.email ?? null;
    } catch {
      // Unknown or expired session: show the generic message below.
    }
  }

  if (!paid) {
    return <p className="text-muted">We couldn&apos;t confirm this payment. If you were charged, please contact us.</p>;
  }

  return (
    <>
      <ClearCart />
      <p className="text-lg text-muted">
        Your payment of <span className="font-semibold text-ink">{formatPrice(total ?? 0)}</span> went through.
        {email ? ` A receipt is on its way to ${email}.` : ""}
      </p>
    </>
  );
}
