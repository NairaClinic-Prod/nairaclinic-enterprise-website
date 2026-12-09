import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/common/EmptyState"

export function ResolutionOutcomesCard() {
  return (
    <Card className="h-full justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>Care resolution outcomes</CardTitle>
        <CardDescription>How employee cases resolve, de-identified</CardDescription>
      </CardHeader>
      <EmptyState
        icon="monitoring"
        title="No outcomes data yet"
        text="Resolution outcomes appear once visit events flow in from your care providers."
      />
    </Card>
  )
}
