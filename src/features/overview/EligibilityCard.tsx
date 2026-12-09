"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BrandLoader } from "@/components/BrandLoader"
import { CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { LensCard } from "@/features/overview/LensCard"
import { useEnterpriseAnalytics, useEnterpriseRoster } from "@/hooks/use-enterprise-queries"

export function EligibilityCard() {
  const { data: roster, isLoading: rosterLoading } = useEnterpriseRoster()
  const { data: analytics, isLoading: analyticsLoading } = useEnterpriseAnalytics()
  const isLoading = rosterLoading || analyticsLoading

  const staff = (roster ?? []).filter((m) => m.membershipActive && m.accountActive)
  const eligibility = analytics?.eligibility
  const enrolled = eligibility?.enrolledVerified ?? 0
  const invited = eligibility?.invitedNotActivated ?? 0
  const review = eligibility?.needsReview ?? 0
  const seats = analytics?.summary.seats ?? enrolled + staff.length
  const enrolledPct = seats ? (enrolled / seats) * 100 : 0

  return (
    <LensCard groups={["hr", "finance"]} className="justify-between gap-gutter-md">
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>Plan eligibility</CardTitle>
          <CardDescription>Roster &amp; seat activation</CardDescription>
        </div>
        {!isLoading ? (
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {enrolledPct.toFixed(1)}% enrolled
          </span>
        ) : null}
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading eligibility…" />
      ) : (
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between border-b border-border py-2">
            <span className="font-body text-body-md text-light-on-surface-variant">Enrolled &amp; verified</span>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {enrolled.toLocaleString("en-NG")}
            </span>
          </div>
          <div className="flex items-center justify-between border-b border-border py-2">
            <span className="font-body text-body-md text-light-on-surface-variant">Invited, not activated</span>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {invited.toLocaleString("en-NG")}
            </span>
          </div>
          <div className="flex items-center justify-between border-b border-border py-2 last:border-b-0">
            <span className="font-body text-body-md text-light-on-surface-variant">Needs review</span>
            <span className="font-mono text-mono-md text-accent tabular-nums">
              {review.toLocaleString("en-NG")}
            </span>
          </div>
        </div>
      )}

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <Button variant="tonal" render={<Link href="/eligibility" />}>
          Review {review} pending
        </Button>
        <Button variant="ghost" render={<Link href="/eligibility" />}>
          Remind {invited}
        </Button>
      </CardFooter>
    </LensCard>
  )
}
