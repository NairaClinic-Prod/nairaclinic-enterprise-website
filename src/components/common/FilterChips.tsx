"use client"

import { cn } from "@/lib/utils"

type ChipOption<T extends string> = {
  value: T
  label: string
}

type FilterChipsProps<T extends string> = {
  options: ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
}

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
}: FilterChipsProps<T>) {
  return (
    <div
      className="flex flex-wrap items-center gap-gutter-sm"
      role="group"
      aria-label={label}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md transition-colors duration-120 outline-none focus-visible:ring-2 focus-visible:ring-light-primary/40",
              selected
                ? "bg-light-primary text-light-on-primary"
                : "border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
