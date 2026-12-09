"use client"

import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { BrandLoader } from "@/components/BrandLoader"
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
    // a quiet check keeps a dead session from ever rendering the dashboard.
    // first-timers with a temporary password are sent to replace it instead.
    enterpriseMe(session.token).then(
      (res) => {
        if (!alive) return
        if (res?.data?.mustResetPassword) {
          router.replace("/reset-password")
          return
        }
        setReady(true)
      },
      () => alive && router.replace(`/login?next=${encodeURIComponent(pathname)}`),
    )
    return () => {
      alive = false
    }
  }, [router, pathname])

  if (!ready) {
    return <BrandLoader label="Checking sign-in" />
  }

  return <>{children}</>
}
