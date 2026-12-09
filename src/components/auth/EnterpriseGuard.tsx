"use client"

import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { SubscriptionLockScreen } from "@/components/auth/SubscriptionLockScreen"
import { enterpriseMe, getEnterpriseSession, type EnterpriseSubscription } from "@/lib/enterprise-api"

type Gate =
  | { state: "checking" }
  | { state: "ready" }
  | { state: "locked"; subscription: EnterpriseSubscription; orgName: string }

// every dashboard page renders only with a live enterprise session;
// otherwise the user is sent to /login and brought back afterwards.
// an unpaid subscription locks the whole dashboard behind a pay screen.
export function EnterpriseGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [gate, setGate] = useState<Gate>({ state: "checking" })
  const [round, setRound] = useState(0)

  useEffect(() => {
    let alive = true
    const session = getEnterpriseSession()
    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    // the token may have been revoked server-side (reset, disabled org);
    // a quiet check keeps a dead session from ever rendering the dashboard.
    // first-timers with a temporary password are sent to replace it instead.
    // an unpaid subscription locks everything behind the pay screen.
    enterpriseMe(session.token).then(
      (res) => {
        if (!alive || !res?.success) {
          if (alive) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
          return
        }
        if (res.data?.mustResetPassword) {
          router.replace("/reset-password")
          return
        }
        const sub = res.data?.subscription
        const user = (res.data?.user ?? {}) as { orgName?: string | null }
        if (sub?.required && !sub.paid) {
          setGate({ state: "locked", subscription: sub, orgName: user.orgName ?? "Your organization" })
          return
        }
        setGate({ state: "ready" })
      },
      () => alive && router.replace(`/login?next=${encodeURIComponent(pathname)}`),
    )
    return () => {
      alive = false
    }
  }, [router, pathname, round])

  if (gate.state === "locked") {
    return (
      <SubscriptionLockScreen
        subscription={gate.subscription}
        orgName={gate.orgName}
        onPaid={() => {
          setGate({ state: "checking" })
          setRound((n) => n + 1)
        }}
      />
    )
  }

  if (gate.state !== "ready") {
    return <BrandLoader label="Checking sign-in" />
  }

  return <>{children}</>
}
