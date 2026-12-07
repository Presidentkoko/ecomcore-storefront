import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import { CartLink } from "@/components/cart-link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Nordlys Kaffe", template: "%s · Nordlys Kaffe" },
  description: "Demo coffee storefront with member pricing and Stripe test checkout.",
};

export const viewport: Viewport = { themeColor: "#fafaf9" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        <header className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span aria-hidden className="h-6 w-6 rounded-full bg-gradient-to-br from-emerald-500 to-sky-700" />
              Nordlys Kaffe
            </Link>
            <CartLink />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-10">{children}</main>
        <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">
          Demo store for a technical assignment. Payments run in Stripe test mode, so no real charges.
        </footer>
      </body>
    </html>
  );
}
