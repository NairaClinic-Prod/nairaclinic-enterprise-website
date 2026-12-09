"use client"

import { cn } from "@/lib/utils"

// Nigerian phone field with a fixed +234 prefix, matching the patient login.
// The value is the full international number ("+2348031234567") or "";
// anything pasted in (080…, 234…, +234…) is normalized to that form.
export function toFullNgPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "")
  const local =
    digits.length > 10 && digits.startsWith("234")
      ? digits.slice(3)
      : digits.startsWith("0")
        ? digits.slice(1)
        : digits
  const trimmed = local.slice(0, 10)
  return trimmed ? `+234${trimmed}` : ""
}

export function PhoneField({
  id,
  value,
  onChange,
  placeholder = "803 123 4567",
  disabled = false,
  className,
}: {
  id: string
  value: string
  onChange: (full: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}) {
  const digits = value.replace(/\D/g, "")
  const local = (
    digits.length > 10 && digits.startsWith("234")
      ? digits.slice(3)
      : digits.startsWith("0")
        ? digits.slice(1)
        : digits
  ).slice(0, 10)

  return (
    <div
      className={cn(
        "flex h-11 w-full items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest transition-colors focus-within:border-light-primary focus-within:outline-none focus-within:ring-1 focus-within:ring-light-primary",
        disabled && "opacity-60",
        className,
      )}
    >
      <span aria-hidden="true" className="shrink-0 border-r border-light-outline-variant py-2 pr-3 pl-4 font-body text-body-md font-semibold text-light-on-surface">
        +234
      </span>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={local}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(toFullNgPhone(e.target.value))}
        className="min-w-0 flex-1 bg-transparent px-3 font-body text-body-md text-light-on-surface tabular-nums outline-none placeholder:text-light-on-surface-variant"
      />
    </div>
  )
}
