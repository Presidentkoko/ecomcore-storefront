"use client";

export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  label,
  size = "md",
  disabled = false,
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
  size?: "sm" | "md";
  disabled?: boolean;
}) {
  const h = size === "sm" ? "h-9 w-9" : "h-12 w-12";
  return (
    <div
      className={`inline-flex items-center rounded-full border border-line bg-white ${disabled ? "opacity-50" : ""}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        className={`${h} rounded-full text-lg text-ink transition hover:bg-cream disabled:text-line disabled:hover:bg-transparent`}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span className="w-7 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={`${h} rounded-full text-lg text-ink transition hover:bg-cream disabled:text-line disabled:hover:bg-transparent`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
