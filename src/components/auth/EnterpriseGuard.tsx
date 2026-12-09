"use client"

import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { enterpriseMe, getEnterpriseSession } from "@/lib/enterprise-api"

// every dashboard page renders only with a live enterprise session;
// otherwise the user is sent to /login and brought back afterwards
export function EnterpriseGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    const session = getEnterpriseSession()
    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
      return
    }
    // the token may have been revoked server-side (reset, disabled org);
    // a quiet check keeps a dead session from ever rendering the dashboard
    enterpriseMe(session.token).then(
      () => alive && setReady(true),
      () => alive && router.replace(`/login?next=${encodeURIComponent(pathname)}`),
    )
    return () => {
      alive = false
    }
  }, [router, pathname])

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-surface" role="status" aria-label="Checking sign-in">
        <span className="size-8 animate-spin rounded-full border-2 border-light-outline-variant border-t-light-primary" aria-hidden="true" />
      </div>
    )
  }

  return <>{children}</>
}
