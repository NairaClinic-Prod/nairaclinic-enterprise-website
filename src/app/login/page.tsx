"use client"

import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Building2, Check, Copy, Eye, EyeOff, KeyRound, Loader2, Lock, Mail, ShieldCheck, UsersRound } from "lucide-react"
import { BrandLoader } from "@/components/BrandLoader"
import { ContactAdminSheet } from "@/components/auth/ContactAdminSheet"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import {
  enterpriseLinkLogin,
  enterpriseLogin,
  enterpriseMfaVerify,
  setEnterpriseSession,
  type EnterpriseLoginStep,
} from "@/lib/enterprise-api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const POINTS = [
  { icon: UsersRound, title: "Your workforce in one place", text: "Eligibility, utilization and visits for every seat on your plan." },
  { icon: Building2, title: "Scoped to your organization", text: "Your org code signs staff into your data and nothing else." },
  { icon: ShieldCheck, title: "Two-factor by default", text: "Authenticator codes protect every staff account, per your policy." },
]

type Stage = { kind: "password" } | { kind: "mfa"; step: EnterpriseLoginStep } | { kind: "backup-codes"; codes: string[]; mustReset: boolean } | { kind: "link"; checking: boolean }

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [code, setCode] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [stage, setStage] = useState<Stage>(() => (params.get("ticket") ? { kind: "link", checking: true } : { kind: "password" }))
  const [authCode, setAuthCode] = useState("")
  const [useBackup, setUseBackup] = useState(false)
  const [copied, setCopied] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)

  const goNext = (mustReset: boolean) => {
    if (mustReset) {
      router.push("/reset-password")
      router.refresh()
      return
    }
    const next = params.get("next")
    router.push(next && next.startsWith("/") && !next.startsWith("/login") ? next : "/overview")
    router.refresh()
  }

  // emailed login link (?ticket=…): exchanges once, then lands on the
  // forced reset screen for first-timers or straight on the dashboard
  const linkRan = useRef(false)
  useEffect(() => {
    if (stage.kind !== "link" || linkRan.current) return
    const ticket = params.get("ticket")
    if (!ticket) return
    linkRan.current = true
    enterpriseLinkLogin({ ticket })
      .then((res) => {
        if (!res?.success || !res?.data?.token) throw new Error("This login link has expired. Sign in with your password instead.")
        setEnterpriseSession({ token: res.data.token, expiresAt: res.data.expiresAt!, user: res.data.user, org: res.data.org })
        goNext(!!res.data.mustResetPassword)
      })
      .catch((err: unknown) => {
        setStage({ kind: "password" })
        setError(err instanceof Error ? err.message : "This login link has expired. Sign in with your password instead.")
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const restart = () => {
    setStage({ kind: "password" })
    setAuthCode("")
    setUseBackup(false)
    setError(null)
    setPassword("")
  }

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!code.trim()) return setError("Enter your organization's login code.")
    if (!email.trim()) return setError("Enter your work email.")
    if (!password) return setError("Enter your password.")
    setLoading(true)
    try {
      const res = await enterpriseLogin({ code: code.trim(), email: email.trim(), password })
      if (!res?.success || !res?.data) throw new Error("Sign-in failed: invalid response from server")
      if (res.data.mfa === "none") {
        if (!res.data.token || !res.data.expiresAt) throw new Error("Sign-in failed: invalid response from server")
        setEnterpriseSession({ token: res.data.token, expiresAt: res.data.expiresAt, user: res.data.user, org: res.data.org })
        goNext(!!res.data.mustResetPassword)
        return
      }
      if (!res.data.ticket) throw new Error("Sign-in failed: invalid response from server")
      setAuthCode("")
      setUseBackup(false)
      setStage({ kind: "mfa", step: res.data })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid code, email or password")
    } finally {
      setLoading(false)
    }
  }

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (stage.kind !== "mfa") return
    setError(null)
    const value = authCode.trim()
    if (!useBackup && !/^\d{6}$/.test(value)) return setError("Enter the 6-digit code from your authenticator app.")
    if (useBackup && value.replace(/[^a-z0-9]/gi, "").length < 8) return setError("Enter one of your backup codes, e.g. ABCD-2345.")
    setLoading(true)
    try {
      const res = await enterpriseMfaVerify({ ticket: stage.step.ticket!, code: value })
      if (!res?.success || !res?.data?.token) throw new Error("Verification failed: invalid response from server")
      setEnterpriseSession({ token: res.data.token, expiresAt: res.data.expiresAt!, user: res.data.user, org: res.data.org })
      if (res.data.backupCodes?.length) {
        setStage({ kind: "backup-codes", codes: res.data.backupCodes, mustReset: !!res.data.mustResetPassword })
      } else {
        goNext(!!res.data.mustResetPassword)
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "That code is not right. Try again."
      setError(msg)
      if (/expired/i.test(msg)) restart()
    } finally {
      setLoading(false)
    }
  }

  const copyCodes = async () => {
    if (stage.kind !== "backup-codes") return
    try {
      await navigator.clipboard.writeText(stage.codes.join("\n"))
      setCopied(true)
    } catch {
      setError("Copy failed. Write the codes down instead.")
    }
  }

  const isSetup = stage.kind === "mfa" && stage.step.mfa === "setup"

  return (
    <main className="grid min-h-screen bg-light-surface lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-sidebar p-12 text-sidebar-foreground lg:flex xl:p-16">
        <div className="pointer-events-none absolute -top-32 -left-32 size-[480px] rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-[120px] -bottom-40 size-[420px] rounded-full bg-[#f4b46e]/10 blur-3xl" aria-hidden="true" />

        <div className="relative flex items-center gap-3">
          <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5" aria-hidden="true">
            <Image src="/icon.png" alt="" fill sizes="96px" className="object-contain p-[16%]" priority />
          </span>
          <div>
            <div className="text-lg font-semibold text-foreground">NairaClinic</div>
            <div className="text-xs text-muted-foreground">Enterprise</div>
          </div>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl leading-tight font-semibold tracking-tight text-foreground xl:text-[2.75rem]">
            Run employee care <span className="text-primary">from one place.</span>
          </h2>
          <ul className="mt-10 grid gap-6">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-primary">
                  <Icon className="size-[18px]" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-foreground">{title}</div>
                  <div className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative m-0 text-xs text-muted-foreground">© {new Date().getFullYear()} NairaClinic. Authorised staff only.</p>
      </section>

      <section className="relative flex items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>
        <div className="pointer-events-none absolute -top-40 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl lg:hidden" aria-hidden="true" />

        <div className="relative w-full max-w-[400px]">
          <div className="mb-10 flex flex-col items-center text-center lg:hidden">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5" aria-hidden="true">
              <Image src="/icon.png" alt="" fill sizes="112px" className="object-contain p-[16%]" priority />
            </span>
            <div className="mt-3 text-lg font-semibold text-foreground">NairaClinic</div>
            <div className="text-xs text-muted-foreground">Enterprise</div>
          </div>

          {stage.kind === "link" ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Signing you in…</h1>
              <p className="mt-2 text-sm text-muted-foreground">Checking your personal login link. This takes a moment.</p>
              <div className="mt-8">
                <BrandLoader overlay={false} size={56} label="Signing in with your login link" />
              </div>
            </>
          ) : null}

          {stage.kind === "password" ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Welcome back</h1>
              <p className="mt-2 text-sm text-muted-foreground">Sign in with your org code and staff account, then confirm with your authenticator app.</p>

              <form className="mt-8 grid gap-5" onSubmit={submitPassword} noValidate>
                {error ? (
                  <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-light-on-surface">
                    {error}
                  </div>
                ) : null}
                <div className="grid gap-1.5">
                  <label htmlFor="ent-code" className="font-label text-label-md text-light-on-surface">
                    Organization code
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="ent-code"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12))}
                      className="h-12 rounded-xl bg-card pl-10 font-mono text-base tracking-widest sm:text-sm"
                      placeholder="ENT-XXXXXX"
                      autoComplete="organization"
                      autoFocus
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">The code your admin shared with your organization.</p>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="ent-email" className="font-label text-label-md text-light-on-surface">
                    Work email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="ent-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 rounded-xl bg-card pl-10 text-base sm:text-sm"
                      placeholder="you@company.com"
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="ent-password" className="font-label text-label-md text-light-on-surface">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="ent-password"
                      type={show ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 rounded-xl bg-card px-10 text-base sm:text-sm"
                      placeholder="Your password"
                      autoComplete="current-password"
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
                <Button type="submit" className="group mt-1 h-12 rounded-xl text-sm font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" /> : null}
                  Continue
                  {!loading ? <ArrowRight className="transition-transform group-hover:translate-x-0.5" /> : null}
                </Button>
              </form>
            </>
          ) : null}

          {stage.kind === "mfa" ? (
            <>
              <button type="button" onClick={restart} className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                <ArrowLeft className="size-4" /> Back
              </button>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{isSetup ? "Set up two-factor authentication" : "Two-factor authentication"}</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {isSetup
                  ? "Your organization requires an authenticator app. Scan the code with Google Authenticator, Microsoft Authenticator, Authy or your password manager, then enter the 6-digit code it shows."
                  : useBackup
                    ? "Enter one of the backup codes you saved when you set up two-factor authentication. Each code works once."
                    : "Open your authenticator app and enter the 6-digit code for NairaClinic Enterprise."}
              </p>

              {isSetup && stage.step.setup ? (
                <div className="mt-6 grid gap-4">
                  <div className="mx-auto w-fit rounded-2xl bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(stage.step.setup.qrSvg)}`} alt="QR code for your authenticator app" width={176} height={176} className="block size-44" />
                  </div>
                  <div className="rounded-xl border border-border bg-card/60 px-4 py-3 text-center">
                    <div className="text-xs text-muted-foreground">Can&apos;t scan? Enter this key manually</div>
                    <div className="mt-1 font-mono text-sm font-semibold break-all tracking-wider text-foreground">{stage.step.setup.secret}</div>
                  </div>
                </div>
              ) : null}

              <form className="mt-6 grid gap-5" onSubmit={submitCode} noValidate>
                {error ? (
                  <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-light-on-surface">
                    {error}
                  </div>
                ) : null}
                <div className="grid gap-1.5">
                  <label htmlFor="ent-code-2fa" className="font-label text-label-md text-light-on-surface">
                    {useBackup ? "Backup code" : "6-digit code"}
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="ent-code-2fa"
                      value={authCode}
                      onChange={(e) => setAuthCode(useBackup ? e.target.value.toUpperCase() : e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="h-12 rounded-xl bg-card pl-10 font-mono text-base tracking-widest sm:text-sm"
                      placeholder={useBackup ? "ABCD-2345" : "123456"}
                      inputMode={useBackup ? "text" : "numeric"}
                      autoComplete="one-time-code"
                      autoFocus
                      required
                    />
                  </div>
                </div>
                <Button type="submit" className="group mt-1 h-12 rounded-xl text-sm font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" /> : null}
                  {isSetup ? "Confirm and sign in" : "Verify and sign in"}
                  {!loading ? <ArrowRight className="transition-transform group-hover:translate-x-0.5" /> : null}
                </Button>
              </form>

              {!isSetup ? (
                <button
                  type="button"
                  onClick={() => { setUseBackup(!useBackup); setAuthCode(""); setError(null); }}
                  className="mt-5 text-sm font-medium text-primary hover:underline"
                >
                  {useBackup ? "Use authenticator code instead" : "Use a backup code instead"}
                </button>
              ) : null}
            </>
          ) : null}

          {stage.kind === "backup-codes" ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Save your backup codes</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                If you lose your authenticator app, each of these codes signs you in once. Store them somewhere safe — they won&apos;t be shown again.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card/60 p-4">
                {stage.codes.map((c) => (
                  <div key={c} className="rounded-lg bg-muted/60 px-3 py-2 text-center font-mono text-sm font-semibold tracking-wider text-foreground">{c}</div>
                ))}
              </div>
              <button type="button" onClick={copyCodes} className={cn("mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline")}>
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy all codes"}
              </button>
              <Button className="mt-6 h-12 w-full rounded-xl text-sm font-semibold" onClick={() => goNext(stage.mustReset)}>
                I&apos;ve saved my codes — continue <ArrowRight />
              </Button>
            </>
          ) : null}

          <div className="mt-8 flex items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-3 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            <span>
              {stage.kind === "password"
                ? "Don't have a code or account? Accounts are created for you, there is no signup."
                : "Locked out? Your organization's admin can reset your two-factor authentication."}
            </span>
          </div>
          {stage.kind === "password" ? (
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Need an account, or forgot your password?{" "}
              <button type="button" onClick={() => setContactOpen(true)} className="cursor-pointer font-medium text-primary hover:underline">
                Contact admin
              </button>
            </p>
          ) : null}
          <ContactAdminSheet open={contactOpen} onOpenChange={setContactOpen} initialEmail={email} initialCode={code} />
        </div>
      </section>
    </main>
  )
}

export default function EnterpriseLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
