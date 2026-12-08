"use client"

import type { ComponentProps } from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useOverviewStore, type Lens } from "@/stores/overview-store"

type LensCardProps = ComponentProps<typeof Card> & {
  groups: Exclude<Lens, "all">[]
}

export function LensCard({ groups, className, ...props }: LensCardProps) {
  const lens = useOverviewStore((state) => state.lens)
  const inLens = lens === "all" || groups.includes(lens)
  const highlighted = lens !== "all" && inLens

  return (
    <Card
      className={cn(
        "h-full transition-colors duration-120",
        highlighted && "border-light-primary",
        !inLens && "opacity-50",
        className
      )}
      {...props}
    />
  )
}
