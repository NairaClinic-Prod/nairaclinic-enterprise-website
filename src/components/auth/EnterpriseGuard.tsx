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
// an unpaid subscription — including an org that has never made any payment,
// whether or not the admin has set a price — keeps the sidebar but locks
// the content area behind the pay panel.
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
    if (gate.state !== "locked") {
      return (
        <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
          <Sidebar />
          <main className="grid min-w-0 flex-1 place-items-center p-gutter-lg lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:p-page-margin">
            <BrandLoader label="Checking sign-in" />
          </main>
        </div>
      )
    }
    // the real dashboard renders underneath, blurred and inert, so the lock
    // panel sits over a preview of the product instead of a plain background.
    // the backdrop never scrolls: the fixed panel owns the only scroll here
    return (
      <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-hidden px-gutter-lg pt-gutter-lg pb-gutter-md lg:h-screen lg:min-h-0 lg:px-page-margin lg:pt-page-margin lg:pb-gutter-md">
          <div inert aria-hidden="true" className="pointer-events-none mx-auto flex max-h-screen max-w-7xl select-none flex-col gap-gutter-lg overflow-hidden blur-sm">
            {children}
          </div>
          <div className="fixed inset-0 z-[60] flex overflow-y-auto bg-background/60 p-gutter-lg lg:left-60">
            <div className="m-auto w-full max-w-md">
              <SubscriptionLockScreen
                subscription={gate.subscription}
                orgName={gate.orgName}
                onPaid={() => {
                  setGate({ state: "checking" })
                  setRound((n) => n + 1)
                }}
              />
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
      <Sidebar />
      <main className="min-w-0 flex-1 px-gutter-lg pt-gutter-lg pb-gutter-md lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-page-margin lg:pt-page-margin lg:pb-gutter-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg">{children}</div>
      </main>
    </div>
  )
}
