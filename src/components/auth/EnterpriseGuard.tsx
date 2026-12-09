"use client"

import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { SubscriptionLockScreen } from "@/components/auth/SubscriptionLockScreen"
import { Sidebar } from "@/components/layout/Sidebar"
import { enterpriseMe, getEnterpriseSession, type EnterpriseSubscription } from "@/lib/enterprise-api"

type Gate =
  | { state: "checking" }
  | { state: "ready" }
  | { state: "locked"; subscription: EnterpriseSubscription; orgName: string }

// every dashboard page renders only with a live enterprise session;
// otherwise the user is sent to /login and brought back afterwards.
// an unpaid subscription keeps the sidebar but locks the content area
// behind the pay panel.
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
    // an unpaid subscription locks the content behind the pay panel.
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

  if (gate.state !== "ready") {
    const locked = gate.state === "locked"
    return (
      <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
        <Sidebar />
        <main className="grid min-w-0 flex-1 place-items-center p-gutter-lg lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:p-page-margin">
          {locked ? (
            <SubscriptionLockScreen
              subscription={gate.subscription}
              orgName={gate.orgName}
              onPaid={() => {
                setGate({ state: "checking" })
                setRound((n) => n + 1)
              }}
            />
          ) : (
            <BrandLoader label="Checking sign-in" />
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
      <Sidebar />
      <main className="min-w-0 flex-1 p-gutter-lg lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:p-page-margin">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg">{children}</div>
      </main>
    </div>
  )
}
