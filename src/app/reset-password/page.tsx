"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react"
import { BrandLoader } from "@/components/BrandLoader"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import {
  clearEnterpriseSession,
  enterpriseUpdatePassword,
  getEnterpriseSession,
  setEnterpriseSession,
} from "@/lib/enterprise-api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

// first sign-in with a mailed temporary password lands here: nothing else on
// the dashboard is reachable until the password is replaced
function ResetForm() {
  const router = useRouter()
  const [hasSession] = useState(() => !!getEnterpriseSession())
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!hasSession) router.replace("/login?next=/reset-password")
  }, [hasSession, router])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) return setError("Use at least 8 characters for your new password.")
    if (password !== confirm) return setError("The two passwords don't match. Type them again.")
    setLoading(true)
    try {
      const res = await enterpriseUpdatePassword({ password })
      if (!res?.success || !res?.data?.token) throw new Error("Couldn't save your password. Try again.")
      const current = getEnterpriseSession()
      setEnterpriseSession({ token: res.data.token, expiresAt: res.data.expiresAt, user: current?.user, org: current?.org })
      router.push("/overview")
      router.refresh()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Couldn't save your password. Try again."
      setError(msg)
      if (/sign in/i.test(msg)) {
        clearEnterpriseSession()
        router.replace("/login?next=/reset-password")
      }
    } finally {
      setLoading(false)
    }
  }

  if (!hasSession) return <BrandLoader label="Checking sign-in" />

  return (
    <main className="relative grid min-h-screen place-items-center bg-light-surface px-4 py-10">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5" aria-hidden="true">
            <Image src="/icon.png" alt="" fill sizes="112px" className="object-contain p-[16%]" priority />
          </span>
          <div className="mt-3 text-lg font-semibold text-foreground">NairaClinic</div>
          <div className="text-xs text-muted-foreground">Enterprise</div>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Set your password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You signed in with a temporary password. Choose your own now — it takes effect immediately on all your sessions.
        </p>

        <form className="mt-8 grid gap-5" onSubmit={submit} noValidate>
          {error ? (
            <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-light-on-surface">
              {error}
            </div>
          ) : null}
          <div className="grid gap-1.5">
            <label htmlFor="ent-new-password" className="font-label text-label-md text-light-on-surface">
              New password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="ent-new-password"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-xl bg-card px-10 text-base sm:text-sm"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="ent-confirm-password" className="font-label text-label-md text-light-on-surface">
              Confirm new password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="ent-confirm-password"
                type={show ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="h-12 rounded-xl bg-card pl-10 text-base sm:text-sm"
                placeholder="Type it again"
                autoComplete="new-password"
                required
              />
            </div>
          </div>
          <Button type="submit" className="group mt-1 h-12 rounded-xl text-sm font-semibold" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : null}
            Save password and continue
            {!loading ? <ArrowRight className="transition-transform group-hover:translate-x-0.5" /> : null}
          </Button>
        </form>

        <div className="mt-8 flex items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-primary" />
          <span>Your emailed login link stops working the moment you save this password.</span>
        </div>
      </div>
    </main>
  )
}

export default function EnterpriseResetPasswordPage() {
  return (
    <Suspense fallback={<BrandLoader label="Loading" />}>
      <ResetForm />
    </Suspense>
  )
}
