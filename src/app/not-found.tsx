import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link href="/" className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white">
        Back to products
      </Link>
    </div>
  );
}
