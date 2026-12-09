import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/common/EmptyState"

export function FunnelCard() {
  return (
    <Card className="justify-between gap-gutter-lg">
      <CardHeader>
        <div>
          <CardTitle>Employee adoption funnel</CardTitle>
          <CardDescription>Conversion from eligible seats to repeat virtual care</CardDescription>
        </div>
      </CardHeader>
      <EmptyState
        icon="filter_alt"
        title="No funnel data yet"
        text="The funnel fills in once employee enrollment and visit events flow in from your HRIS and care providers."
      />
    </Card>
  )
}
