import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatPrice } from "@/lib/pricing";
import { getStripe } from "@/lib/stripe";
import { ClearCart } from "./clear-cart";

export const metadata: Metadata = { title: "Order confirmed" };

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
        ✓
      </div>
      <h1 className="text-2xl font-semibold">Thank you for your order</h1>
      <Suspense fallback={<p className="text-stone-500">Loading your order…</p>}>
        <OrderSummary searchParams={searchParams} />
      </Suspense>
      <Link href="/" className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white">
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
    return <p className="text-stone-600">We couldn&apos;t confirm this payment. If you were charged, contact us.</p>;
  }

  return (
    <>
      <ClearCart />
      <p className="text-stone-600">
        Payment of <span className="font-semibold text-stone-900">{formatPrice(total ?? 0)}</span> received
        {email ? ` — a receipt goes to ${email}` : ""}.
      </p>
    </>
  );
}
