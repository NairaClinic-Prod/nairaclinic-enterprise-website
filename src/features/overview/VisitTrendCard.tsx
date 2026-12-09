import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LensCard } from "@/features/overview/LensCard"
import { EmptyState } from "@/components/common/EmptyState"

export function VisitTrendCard() {
  return (
    <LensCard
      groups={["hr", "finance", "leadership"]}
      className="justify-between gap-gutter-md"
    >
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>Visit trend</CardTitle>
          <CardDescription>Completed visits per month this year</CardDescription>
        </div>
      </CardHeader>
      <EmptyState
        icon="trending_up"
        title="No visit history yet"
        text="Monthly visit bars appear once visit events flow in from your care providers."
      />
    </LensCard>
  )
}
