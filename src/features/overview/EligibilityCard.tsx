"use client"

import { Button } from "@/components/ui/button"
import { CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { LensCard } from "@/features/overview/LensCard"
import { eligibilitySummary } from "@/data/overview"
import { textToneClass } from "@/lib/tones"
import { cn } from "@/lib/utils"
import { useOverviewStore } from "@/stores/overview-store"

export function EligibilityCard() {
  const setDrawerOpen = useOverviewStore((state) => state.setDrawerOpen)

  return (
    <LensCard groups={["hr", "finance"]} className="justify-between gap-gutter-md">
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>{eligibilitySummary.title}</CardTitle>
          <CardDescription>{eligibilitySummary.subtitle}</CardDescription>
        </div>
        <span className="font-mono text-mono-sm text-light-primary tabular-nums">
          {eligibilitySummary.enrolled}
        </span>
      </CardHeader>

      <div className="flex flex-col gap-gutter-sm">
        {eligibilitySummary.rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between border-b border-light-outline-variant/40 py-2 last:border-b-0"
          >
            <span className="font-body text-body-md text-light-on-surface-variant">
              {row.label}
            </span>
            <span
              className={cn(
                "font-mono text-mono-md tabular-nums",
                textToneClass[row.tone ?? "default"]
              )}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <Button variant="tonal" onClick={() => setDrawerOpen(true)}>
          Review 48 pending
        </Button>
        <Button variant="ghost">Remind 242</Button>
      </CardFooter>
    </LensCard>
  )
}
