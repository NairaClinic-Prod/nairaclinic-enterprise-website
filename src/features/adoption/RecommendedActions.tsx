"use client"

import Link from "next/link"
import { SectionHeading } from "@/components/common/SectionHeading"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useEnterpriseRoster } from "@/hooks/use-enterprise-queries"

export function RecommendedActions() {
  const { data: staff } = useEnterpriseRoster()
  const list = staff ?? []
  const locked = list.filter((m) => m.locked)
  const pending2fa = list.filter((m) => m.membershipActive && m.accountActive && !m.locked && !m.twoFactorEnabled)
  const disabled = list.filter((m) => !m.membershipActive || !m.accountActive)

  const actions = [
    ...(locked.length
      ? [{
          tag: "Security",
          tagTone: "error" as const,
          meta: `${locked.length} seat${locked.length === 1 ? "" : "s"}`,
          title: "Unlock locked seats",
          text: "These accounts are locked after too many failed sign-ins. Review them on the roster and re-enable whoever should be back in.",
          impact: `${locked.length} locked`,
          action: "Review roster",
          primary: true,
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
          primary: locked.length === 0,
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
          primary: locked.length === 0 && pending2fa.length === 0,
        }]
      : []),
  ]

  return (
    <section
      aria-label="Recommended company actions"
      className="flex flex-col gap-gutter-md"
    >
      <SectionHeading
        title="Recommended actions"
        description="Generated from your live staff roster"
        aside={
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {actions.length} open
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
                <Button variant={item.primary ? "primary" : "tonal"} className="px-3.5 py-1.5 text-label-sm" render={<Link href="/eligibility" />}>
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
