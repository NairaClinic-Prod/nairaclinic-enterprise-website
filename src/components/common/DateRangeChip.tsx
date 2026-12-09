"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Icon } from "@/components/common/Icon"
import { rangeLabel, todayKey, toKey, type DayKey } from "@/lib/date-range"
import { useDateRangeStore } from "@/stores/date-range-store"
import { cn } from "@/lib/utils"

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const sameDay = (a: DayKey, b: DayKey) => a === b

// Every instance reads and writes the shared reporting range, so picking dates
// on one page updates the chip label on all of them.
export function DateRangeChip({ label }: { label: string }) {
  const start = useDateRangeStore((s) => s.start)
  const end = useDateRangeStore((s) => s.end)
  const setRange = useDateRangeStore((s) => s.setRange)
  const setStart = useDateRangeStore((s) => s.setStart)
  const clearRange = useDateRangeStore((s) => s.clearRange)
  const [open, setOpen] = useState(false)
  const today = todayKey()
  const [view, setView] = useState(() => {
    const anchor = end ?? start ?? today
    const y = Number(anchor.slice(0, 4))
    const m = Number(anchor.slice(5, 7)) - 1
    return { year: y, month: m }
  })
  const listId = useId()
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open ])

  const pick = (key: DayKey) => {
    if (!start || (start && end)) {
      setStart(key)
      return
    }
    if (key < start) {
      setStart(key)
      return
    }
    setRange(start, key)
    setOpen(false)
  }

  // Monday-first grid for the viewed month
  const first = new Date(view.year, view.month, 1)
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate()
  const cells: (DayKey | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => toKey(new Date(view.year, view.month, i + 1))),
  ]

  const shown = start && end ? rangeLabel(start, end) : label

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-md text-light-on-surface transition-colors duration-120 outline-none hover:bg-light-surface-container-low focus-visible:ring-2 focus-visible:ring-light-primary/40"
      >
        <Icon name="calendar_today" className="text-[16px] text-light-primary" />
        <span>{shown}</span>
      </button>

      {open ? (
        <div
          id={listId}
          role="dialog"
          aria-label="Choose a date range"
          className="absolute top-full right-0 z-50 mt-2 w-[320px] rounded-xl border border-border bg-card p-4 shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setView((v) => (v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 }))}
              className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Icon name="chevron_left" className="text-[20px]" />
            </button>
            <span className="font-title text-title-md text-light-on-surface">
              {MONTHS[view.month]} {view.year}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setView((v) => (v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 }))}
              className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Icon name="chevron_right" className="text-[20px]" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-label text-label-sm text-light-on-surface-variant" aria-hidden="true">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1" role="group" aria-label="Days">
            {cells.map((key, i) =>
              !key ? (
                <span key={`blank-${i}`} />
              ) : (
                <button
                  key={key}
                  type="button"
                  disabled={key > today}
                  onClick={() => pick(key)}
                  aria-pressed={(start && sameDay(key, start)) || (end && sameDay(key, end)) || false}
                  className={cn(
                    "grid size-9 place-items-center rounded-full font-body text-body-sm tabular-nums transition-colors",
                    key > today && "cursor-not-allowed opacity-30",
                    start && sameDay(key, start) && "bg-primary font-semibold text-primary-foreground",
                    end && sameDay(key, end) && "bg-primary font-semibold text-primary-foreground",
                    start && end && key > start && key < end && "rounded-md bg-primary/15 text-foreground",
                    !(start && sameDay(key, start)) &&
                      !(end && sameDay(key, end)) &&
                      !(start && end && key > start && key < end) &&
                      key <= today &&
                      "text-light-on-surface hover:bg-muted",
                  )}
                >
                  {Number(key.slice(8))}
                </button>
              ),
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="text-[13px] text-muted-foreground">
              {start && end ? rangeLabel(start, end) : start ? "Pick an end date…" : "Pick a start date…"}
            </span>
            <button
              type="button"
              onClick={clearRange}
              className="rounded-full px-3 py-1.5 font-label text-label-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
