export function StockBadge({ stock, subtle = false }: { stock: number; subtle?: boolean }) {
  const [dot, text, label] =
    stock <= 0
      ? ["bg-muted", "text-muted", "Sold out"]
      : stock <= 5
        ? ["bg-clay", "text-clay", `Only ${stock} left`]
        : ["bg-forest", "text-forest", "In stock"];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${text} ${
        subtle ? "" : "rounded-full bg-white/90 px-2.5 py-1 shadow-sm backdrop-blur"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
