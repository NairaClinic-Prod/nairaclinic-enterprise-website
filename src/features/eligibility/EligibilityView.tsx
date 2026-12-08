"use client"

import { DateRangeChip } from "@/components/common/DateRangeChip"
import { Icon } from "@/components/common/Icon"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { RosterTable } from "@/features/eligibility/RosterTable"
import { UsageTiers } from "@/features/eligibility/UsageTiers"
import { eligibilityHeader } from "@/data/eligibility"
import { reportingPeriod } from "@/data/navigation"

export function EligibilityView() {
  return (
    <>
      <PageHeader
        title={eligibilityHeader.title}
        description={eligibilityHeader.description}
        actions={
          <>
            <DateRangeChip label={reportingPeriod} />
            <Button variant="secondary">Remind 242 unactivated</Button>
            <Button>
              <Icon name="download" className="text-[18px]" />
              Export usage CSV
            </Button>
          </>
        }
      />

      <UsageTiers />
      <RosterTable />
    </>
  )
}
