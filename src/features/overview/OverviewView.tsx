"use client"

import Link from "next/link"
import { DateRangeChip } from "@/components/common/DateRangeChip"
import { FilterChips } from "@/components/common/FilterChips"
import { Icon } from "@/components/common/Icon"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { PlanPriceNotice } from "@/features/overview/PlanPriceNotice"
import { SpendBreakdownCard } from "@/features/overview/SpendBreakdownCard"
import { DepartmentTable } from "@/features/overview/DepartmentTable"
import { EligibilityCard } from "@/features/overview/EligibilityCard"
import { EligibilityDrawer } from "@/features/overview/EligibilityDrawer"
import { HeroCards } from "@/features/overview/HeroCards"
import { VisitTrendCard } from "@/features/overview/VisitTrendCard"
import { reportingPeriod } from "@/data/navigation"
import { lensCaptions, lensOptions, overviewHeader } from "@/data/overview"
import { useOverviewStore } from "@/stores/overview-store"

export function OverviewView() {
  const lens = useOverviewStore((state) => state.lens)
  const setLens = useOverviewStore((state) => state.setLens)

  return (
    <>
      <PageHeader
        title={overviewHeader.title}
        description={overviewHeader.description}
        actions={
          <>
            {/* <DateRangeChip label={reportingPeriod} /> */}
            {/* <Button variant="secondary" render={<Link href="/eligibility" />}>
              Manage eligibility
            </Button> */}
            <Button>
              <Icon name="download" className="text-[18px]" />
              Export Q4 report
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
          <FilterChips
            label="Stakeholder view filter"
            options={lensOptions}
            value={lens}
            onChange={setLens}
          />
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {lensCaptions[lens]}
          </p>
        </div>
      </PageHeader>

      <PlanPriceNotice />

      <HeroCards />

      <section
        aria-label="Utilization, spend breakdown, and eligibility"
        className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3"
      >
        <VisitTrendCard />
        <SpendBreakdownCard />
        <EligibilityCard />
      </section>

      <DepartmentTable />
      <EligibilityDrawer />
    </>
  )
}
