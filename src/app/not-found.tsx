import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-4 py-24 text-center">
      <p className="font-display text-7xl text-forest">404</p>
      <h1 className="font-display text-4xl">Page not found</h1>
      <Link href="/" className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-forest">
        Back to the shop
      </Link>
    </div>
  );
}
