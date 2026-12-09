"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { BrandLoader } from "@/components/BrandLoader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  enterpriseDisableTwoFactor,
  enterpriseSetupTwoFactor,
  enterpriseUpdatePassword,
  enterpriseVerifyTwoFactor,
  getEnterpriseSession,
  setEnterpriseSession,
} from "@/lib/enterprise-api"
import { useEnterpriseProfile } from "@/hooks/use-enterprise-queries"

function PasswordForm({ mustReset }: { mustReset: boolean }) {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaved(false)
    if (!mustReset && !current) return setError("Enter your current password.")
    if (next.length < 8) return setError("Use at least 8 characters for the new password.")
    if (next !== confirm) return setError("The two passwords don't match.")
    setLoading(true)
    try {
      const res = await enterpriseUpdatePassword({ password: next, ...(mustReset ? {} : { currentPassword: current }) })
      if (!res?.success || !res?.data?.token) throw new Error("Couldn't save. Try again.")
      const session = getEnterpriseSession()
      setEnterpriseSession({ token: res.data.token, expiresAt: res.data.expiresAt, user: session?.user, org: session?.org })
      setCurrent("")
      setNext("")
      setConfirm("")
      setSaved(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Couldn't save. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-sm">
      <h3 className="font-title text-title-md text-light-on-surface">Password</h3>
      {!mustReset ? (
        <div className="grid gap-1.5">
          <label htmlFor="profile-current" className="font-label text-label-md text-light-on-surface">Current password</label>
          <Input id="profile-current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" className="h-11 max-w-96 rounded-xl" />
        </div>
      ) : null}
      <div className="grid gap-1.5">
        <label htmlFor="profile-new" className="font-label text-label-md text-light-on-surface">New password</label>
        <Input id="profile-new" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" className="h-11 max-w-96 rounded-xl" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="profile-confirm" className="font-label text-label-md text-light-on-surface">Confirm new password</label>
        <Input id="profile-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" className="h-11 max-w-96 rounded-xl" />
      </div>
      {error ? <p role="alert" className="font-body text-body-sm text-light-error">{error}</p> : null}
      {saved ? <p className="font-body text-body-sm text-light-primary">Password saved. Other sessions were signed out.</p> : null}
      <div>
        <Button type="submit" disabled={loading}>{loading ? "Saving…" : "Change password"}</Button>
      </div>
    </form>
  )
}

function TwoFactorPanel({ enabled, require2fa, email }: { enabled: boolean; require2fa: boolean; email: string }) {
  const queryClient = useQueryClient()
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string; qrSvg: string } | null>(null)
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [backup, setBackup] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["enterprise", "profile"] })
    queryClient.invalidateQueries({ queryKey: ["enterprise", "roster"] })
  }

  const start = async () => {
    setError(null)
    setLoading(true)
    try {
      const res = await enterpriseSetupTwoFactor()
      if (!res?.success) throw new Error("Couldn't start setup. Try again.")
      setSetup(res.data.setup)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Couldn't start setup. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await enterpriseVerifyTwoFactor({ code: code.replace(/\s+/g, "") })
      if (!res?.success || !res?.data?.token) throw new Error("That code is not right. Try again.")
      const session = getEnterpriseSession()
      setEnterpriseSession({ token: res.data.token, expiresAt: res.data.expiresAt, user: session?.user, org: session?.org })
      setBackup(res.data.backupCodes)
      setSetup(null)
      setCode("")
      refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "That code is not right. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const disable = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!password) return setError("Enter your password to switch two-factor off.")
    setLoading(true)
    try {
      const res = await enterpriseDisableTwoFactor({ password })
      if (!res?.success || !res?.data?.token) throw new Error("That password is not right.")
      const session = getEnterpriseSession()
      setEnterpriseSession({ token: res.data.token, expiresAt: res.data.expiresAt, user: session?.user, org: session?.org })
      setPassword("")
      refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "That password is not right.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <h3 className="font-title text-title-md text-light-on-surface">Two-factor authentication</h3>
        <Badge variant={enabled ? "success" : "neutral"}>{enabled ? "On" : "Off"}</Badge>
      </div>
      <p className="font-body text-body-sm text-light-on-surface-variant">
        {email} · {require2fa ? "Your organization requires two-factor, so the next sign-in asks to set it up again." : "Optional for your organization."}
      </p>

      {!enabled && !setup && !backup ? (
        <div>
          <Button onClick={start} disabled={loading}>{loading ? "Starting…" : "Set up authenticator"}</Button>
        </div>
      ) : null}

      {setup ? (
        <form onSubmit={verify} className="flex flex-col gap-gutter-sm rounded-xl bg-light-surface-container-low p-gutter-md">
          <div className="mx-auto w-fit rounded-xl bg-white p-3" dangerouslySetInnerHTML={{ __html: setup.qrSvg }} />
          <p className="text-center font-mono text-mono-sm text-light-on-surface-variant">Manual key: {setup.secret}</p>
          <div className="grid gap-1.5">
            <label htmlFor="profile-2fa-code" className="font-label text-label-md text-light-on-surface">6-digit code</label>
            <Input id="profile-2fa-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} inputMode="numeric" autoComplete="one-time-code" autoFocus className="h-11 max-w-64 rounded-xl text-center font-mono text-mono-lg tracking-[0.3em]" />
          </div>
          {error ? <p role="alert" className="font-body text-body-sm text-light-error">{error}</p> : null}
          <div>
            <Button type="submit" disabled={loading || !code}>{loading ? "Verifying…" : "Verify and switch on"}</Button>
          </div>
        </form>
      ) : null}

      {backup ? (
        <div className="rounded-xl bg-light-surface-container-low p-gutter-md">
          <p className="font-label text-label-md text-light-on-surface">Backup codes — save them now</p>
          <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-mono-md text-light-on-surface tabular-nums">
            {backup.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </div>
      ) : null}

      {enabled ? (
        <form onSubmit={disable} className="flex flex-col gap-gutter-sm">
          <div className="grid gap-1.5">
            <label htmlFor="profile-2fa-off" className="font-label text-label-md text-light-on-surface">Password to switch off</label>
            <Input id="profile-2fa-off" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="h-11 max-w-96 rounded-xl" />
          </div>
          {error && !setup ? <p role="alert" className="font-body text-body-sm text-light-error">{error}</p> : null}
          <div>
            <Button type="submit" variant="secondary" disabled={loading}>{loading ? "Switching off…" : "Switch off"}</Button>
          </div>
        </form>
      ) : null}
    </div>
  )
}

export function SecurityCard() {
  const { data, isLoading } = useEnterpriseProfile()

  if (isLoading) {
    return (
      <Card>
        <BrandLoader overlay={false} size={48} label="Loading security…" />
      </Card>
    )
  }

  if (!data) return null

  return (
    <Card className="gap-gutter-lg">
      <div>
        <h2 className="font-title text-title-lg text-light-on-surface">Password &amp; sign-in</h2>
        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
          Signed in as {data.me.email}. Changing either signs every other session out.
        </p>
      </div>
      <PasswordForm mustReset={data.me.mustResetPassword} />
      <div className="border-t border-border" />
      <TwoFactorPanel enabled={data.me.twoFactorEnabled} require2fa={data.org.require2fa} email={data.me.email} />
    </Card>
  )
}
