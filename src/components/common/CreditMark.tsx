import { cn } from "@/lib/utils"

// The credit unit mark: a "C" drawn with the rounded strokes of the NairaClinic
// knot, in brand mint. Used everywhere instead of spelling out "credits".
export function CreditGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("size-[0.52em] shrink-0", className)}
    >
      <path
        d="M17.8 8.2A8.2 8.2 0 1 0 17.8 15.8"
        stroke="#6fd6a6"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
    </svg>
  )
}

function groupWholeCredits(value: number): string {
  return Math.round(value).toLocaleString("en-NG")
}

function compactCredits(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${Math.round(value / 1_000_000)}m`
  if (abs >= 1_000) return `${Math.round(value / 1_000)}k`
  return `${Math.round(value)}`
}

// A credit amount: number plus the credit mark, e.g. 82,650,000 ⌾.
// value is whole credits; sign shows an explicit + for top-ups.
export function Credit({
  value,
  signed = false,
  compact = false,
  className,
}: {
  value: number
  signed?: boolean
  compact?: boolean
  className?: string
}) {
  const shown = value < 0 ? "−" : signed && value > 0 ? "+" : ""
  const text = compact ? compactCredits(Math.abs(value)) : groupWholeCredits(Math.abs(value))
  const spoken = `${value < 0 ? "minus " : signed && value > 0 ? "plus " : ""}${groupWholeCredits(Math.abs(value))} credits`
  // the mark sits on the figures' baseline, like a currency symbol, at any size
  return (
    <span className={cn("inline-flex items-baseline gap-1 tabular-nums", className)}>
      <span aria-hidden="true">
        {shown}
        {text}
      </span>
      <CreditGlyph className="flex pt-[auto]"/>
      <span className="sr-only">{spoken}</span>
    </span>
  )
}
