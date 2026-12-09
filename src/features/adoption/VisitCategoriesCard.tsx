import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/common/EmptyState"

export function VisitCategoriesCard() {
  return (
    <Card className="h-full justify-between gap-gutter-lg lg:col-span-2">
      <CardHeader>
        <div>
          <CardTitle>Visits by category</CardTitle>
          <CardDescription>Where employee visits are going</CardDescription>
        </div>
      </CardHeader>
      <EmptyState
        icon="pie_chart"
        title="No visit data yet"
        text="Category breakdowns appear once visit events flow in from your care providers."
      />
    </Card>
  )
}
