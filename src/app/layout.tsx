import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Instrument_Serif } from "next/font/google";
import { CartDrawer } from "@/components/cart-drawer";
import { CartLink } from "@/components/cart-link";
import { getProducts } from "@/lib/products";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Nordlys Kaffe: Coffee & brewing gear", template: "%s · Nordlys Kaffe" },
  description: "Demo coffee storefront with member pricing and Stripe test checkout.",
};

export const viewport: Viewport = { themeColor: "#f6f3ee" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const products = await getProducts();

  return (
    <html lang="en" className={`${geistSans.variable} ${instrumentSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <div className="bg-forest px-4 py-2 text-center text-xs tracking-wide text-white/90">
          Free shipping in Denmark<span className="hidden sm:inline"> · Members save up to 20% on everything</span>
        </div>

        <header className="sticky top-0 z-20 border-b border-line/80 bg-cream/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
            <Link href="/" className="flex items-baseline gap-1.5" aria-label="Nordlys Kaffe, home">
              <span className="font-display text-2xl leading-none tracking-tight">Nordlys</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">Kaffe</span>
            </Link>
            <nav className="hidden items-center gap-8 text-sm text-muted md:flex" aria-label="Main">
              <Link href="/#shop" className="transition hover:text-ink">
                Shop
              </Link>
              <Link href="/#membership" className="transition hover:text-ink">
                Membership
              </Link>
            </nav>
            <CartLink />
          </div>
        </header>

        <main className="w-full flex-1">{children}</main>

        <footer className="mt-24 border-t border-line bg-sand/50">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
            <div className="flex max-w-sm flex-col gap-3">
              <span className="font-display text-2xl">Nordlys Kaffe</span>
              <p className="text-sm leading-relaxed text-muted">
                Small-batch coffee and honest brewing gear, roasted and packed in Copenhagen.
              </p>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p className="font-semibold">Shop</p>
              <Link href="/#shop" className="text-muted hover:text-ink">
                All products
              </Link>
              <Link href="/cart" className="text-muted hover:text-ink">
                Cart
              </Link>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p className="font-semibold">About this demo</p>
              <p className="text-muted">Built for a technical assignment. Payments run in Stripe test mode, so no real charges.</p>
            </div>
          </div>
          <div className="border-t border-line py-5 text-center text-xs text-muted">
            Nordlys Kaffe is a fictional demo store.
          </div>
        </footer>

        <CartDrawer products={products} />
      </body>
    </html>
  );
}
