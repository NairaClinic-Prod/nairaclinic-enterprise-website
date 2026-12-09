"use client"

import Link from "next/link"
import { SectionHeading } from "@/components/common/SectionHeading"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useEnterpriseAnalytics, useEnterpriseRoster } from "@/hooks/use-enterprise-queries"

type Action = {
  tag: string
  tagTone: "success" | "warning" | "error" | "neutral"
  meta: string
  title: string
  text: string
  impact: string
  action: string
  href: string
  primary: boolean
}

const CAPACITY_ADVICE: Record<string, string> = {
  "Anxiety & stress management": "Expand evening therapy capacity",
  "Upper respiratory & seasonal flu": "Push seasonal triage reminders",
  "Dermatology & skin consults": "Add dermatology review slots",
  "Sleep & burnout support": "Promote a sleep hygiene program",
  "Preventive labs & chronic Rx": "Promote zero-copay lab panels",
  "General care": "Add general consultation capacity",
}

// up to three recommendations derived from this quarter's real numbers, then
// the standing staff-hygiene checks
function useClinicalActions(): Action[] {
  const { data } = useEnterpriseAnalytics()
  const a = data?.adoption
  const s = data?.summary
  const buckets = data?.buckets ?? []
  if (!a || !s) return []

  const actions: Action[] = []
  const top = a.topCategories[0]
  let waitCovered = false

  if (top && (top.qoqPct ?? 0) >= 10) {
    const wait = s.medianWaitMins
    actions.push({
      tag: `High impact · +${top.qoqPct!.toFixed(0)}% QoQ`,
      tagTone: "success",
      meta: wait == null ? `${top.visits} visits` : `${wait}m wait`,
      title: CAPACITY_ADVICE[top.category] ?? `Add ${top.category} capacity`,
      text: `${top.category} visits are up ${top.qoqPct!.toFixed(0)}% this quarter (${top.visits} visits).${
        wait == null ? "" : ` Median wait sits at ${wait} minutes — extra slots would bring it down.`
      }`,
      impact: `${top.visits} visits this quarter`,
      action: "View trend",
      href: "/overview",
      primary: true,
    })
    waitCovered = s.medianWaitMins != null
  }

  if (a.invitedPending > 0) {
    actions.push({
      tag: "Activation",
      tagTone: "warning",
      meta: `${a.invitedPending} pending`,
      title: `Activate ${a.invitedPending} invited employee${a.invitedPending === 1 ? "" : "s"}`,
      text: `${a.invitedPending} invited employee${a.invitedPending === 1 ? " has" : "s have"} not activated an account yet. A reminder nudge lifts activation toward the 95% target.`,
      impact: "Target: 95% activation",
      action: "Review invites",
      href: "/eligibility",
      primary: actions.length === 0,
    })
  }

  if (actions.length < 3 && a.invitedPending === 0) {
    const total = buckets.reduce((n, b) => n + b.creditKobo, 0)
    const lowest = [...buckets].sort((x, y) => x.creditKobo - y.creditKobo)[0]
    const share = total && lowest ? (lowest.creditKobo / total) * 100 : 100
    if (lowest && share < 25 && total > 0) {
      actions.push({
        tag: `Opportunity · ${share.toFixed(1)}%`,
        tagTone: "neutral",
        meta: `${lowest.visits} visits`,
        title: `Promote ${lowest.label.toLowerCase()}`,
        text: `${lowest.label} is the lowest-utilized care line at ${share.toFixed(1)}% of spend. Featuring it in onboarding lifts uptake.`,
        impact: "Included in plan",
        action: "View billing",
        href: "/plan-billing",
        primary: actions.length === 0,
      })
    }
  }

  if (s.medianWaitMins != null && s.medianWaitMins >= 10 && actions.length < 3 && !waitCovered) {
    actions.push({
      tag: "Experience",
      tagTone: "warning",
      meta: `${s.medianWaitMins}m wait`,
      title: "Bring waits under 10 minutes",
      text: `The median wait is ${s.medianWaitMins} minutes across ${s.quarterVisits} visits this quarter. Staggering start times cuts the queue without adding doctors.`,
      impact: `${s.quarterVisits} visits this quarter`,
      action: "View visits",
      href: "/overview",
      primary: actions.length === 0,
    })
  }

  return actions.slice(0, 3)
}

export function RecommendedActions() {
  const { data: staff } = useEnterpriseRoster()
  const clinical = useClinicalActions()
  const list = staff ?? []
  const locked = list.filter((m) => m.locked)
  const pending2fa = list.filter((m) => m.membershipActive && m.accountActive && !m.locked && !m.twoFactorEnabled)
  const disabled = list.filter((m) => !m.membershipActive || !m.accountActive)

  const staffActions: Action[] = [
    ...(locked.length
      ? [{
          tag: "Security",
          tagTone: "error" as const,
          meta: `${locked.length} seat${locked.length === 1 ? "" : "s"}`,
          title: "Unlock locked seats",
          text: "These accounts are locked after too many failed sign-ins. Review them on the roster and re-enable whoever should be back in.",
          impact: `${locked.length} locked`,
          action: "Review roster",
          href: "/eligibility",
          primary: false,
        }]
      : []),
    ...(pending2fa.length
      ? [{
          tag: "Security",
          tagTone: "warning" as const,
          meta: `${pending2fa.length} seat${pending2fa.length === 1 ? "" : "s"}`,
          title: "Push two-factor setup",
          text: "These staff can sign in but haven't set up their authenticator yet. Nudge them before your next review.",
          impact: `${pending2fa.length} pending 2FA`,
          action: "Review roster",
          href: "/eligibility",
          primary: false,
        }]
      : []),
    ...(disabled.length
      ? [{
          tag: "Roster",
          tagTone: "neutral" as const,
          meta: `${disabled.length} seat${disabled.length === 1 ? "" : "s"}`,
          title: "Clean up disabled seats",
          text: "Disabled seats can't sign in. Remove people who left so the roster stays accurate.",
          impact: `${disabled.length} disabled`,
          action: "Review roster",
          href: "/eligibility",
          primary: false,
        }]
      : []),
  ]

  // at most three: clinical signals first, staff hygiene fills what's left
  const actions = [...clinical, ...staffActions].slice(0, 3)

  return (
    <section
      aria-label="Recommended company actions"
      className="flex flex-col gap-gutter-md"
    >
      <SectionHeading
        title="Recommended company actions"
        description="Targeted benefit and workplace actions derived from your clinical trends"
        aside={
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {actions.length} recommendation{actions.length === 1 ? "" : "s"}
          </span>
        }
      />

      {actions.length ? (
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3">
          {actions.map((item) => (
            <Card key={item.title} className="h-full justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <Badge variant={item.tagTone}>{item.tag}</Badge>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {item.meta}
                  </span>
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {item.text}
                </p>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {item.impact}
                </span>
                <Button variant={item.primary ? "primary" : "tonal"} className="px-3.5 py-1.5 text-label-sm" render={<Link href={item.href} />}>
                  {item.action}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="items-center gap-gutter-sm p-gutter-lg text-center">
          <p className="font-title text-title-md text-light-on-surface">Nothing needs attention</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Every seat is active, two-factor is set up everywhere, and nothing is locked.
          </p>
        </Card>
      )}
    </section>
  )
}
