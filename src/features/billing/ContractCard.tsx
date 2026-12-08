import { Metric } from "@/components/common/Metric"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { contract } from "@/data/billing"

export function ContractCard() {
  return (
    <Card className="h-full justify-between gap-gutter-lg lg:col-span-2">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader className="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div>
            <CardTitle>{contract.title}</CardTitle>
            <CardDescription>{contract.subtitle}</CardDescription>
          </div>
          <Badge className="px-3 py-1">{contract.status}</Badge>
        </CardHeader>

        <div className="grid grid-cols-2 gap-gutter-md border-t border-light-outline-variant/40 pt-gutter-sm sm:grid-cols-4">
          {contract.metrics.map((metric) => (
            <Metric key={metric.label} {...metric} />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Included care lines:
          </span>
          {contract.careLines.map((line) => (
            <span
              key={line}
              className="rounded-full bg-light-surface-container-low px-3 py-1 font-label text-label-sm text-light-on-surface"
            >
              {line}
            </span>
          ))}
        </div>
      </div>

      <CardFooter className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {contract.footnote}
        </p>
        <Button variant="tonal">Adjust seat tier</Button>
      </CardFooter>
    </Card>
  )
}
