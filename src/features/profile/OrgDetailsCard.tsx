"use client"

import { useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useEnterpriseProfile, useUpdateOrg, type EnterpriseProfileData } from "@/hooks/use-enterprise-queries"
import { PhoneField } from "@/components/common/PhoneField"

function OrgForm({ org }: { org: EnterpriseProfileData["org"] }) {
  const update = useUpdateOrg()
  const [address, setAddress] = useState(org.address ?? "")
  const [altEmail, setAltEmail] = useState(org.altEmail ?? "")
  const [altPhone, setAltPhone] = useState(org.altPhone ?? "")
  const [target, setTarget] = useState(String(org.activationTargetPct ?? 95))
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const pct = Math.round(Number(target) || 0)
  const dirty =
    address !== (org.address ?? "") ||
    altEmail !== (org.altEmail ?? "") ||
    altPhone !== (org.altPhone ?? "") ||
    target !== String(org.activationTargetPct ?? 95)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaved(false)
    if (pct < 1 || pct > 100) return setError("The activation target must be between 1 and 100.")
    try {
      await update.mutateAsync({
        address: address.trim(),
        altEmail: altEmail.trim(),
        altPhone: altPhone.trim(),
        activationTargetPct: pct,
      })
      setSaved(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Couldn't save. Try again.")
    }
  }

  return (
    <Card className="gap-gutter-md">
      <div>
        <h2 className="font-title text-title-lg text-light-on-surface">Organization details</h2>
        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
          {org.name} · {org.code} · registered {new Date(org.createdAt).toLocaleDateString("en-NG", { dateStyle: "medium" })}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-gutter-md rounded-xl bg-light-surface-container-low p-gutter-md sm:grid-cols-4">
        <div>
          <dt className="font-body text-body-sm text-light-on-surface-variant">Login email</dt>
          <dd className="mt-0.5 truncate font-body text-body-md text-light-on-surface">{org.email}</dd>
        </div>
        <div>
          <dt className="font-body text-body-sm text-light-on-surface-variant">Phone</dt>
          <dd className="mt-0.5 font-body text-body-md text-light-on-surface">{org.phone}</dd>
        </div>
        <div>
          <dt className="font-body text-body-sm text-light-on-surface-variant">Seat limit</dt>
          <dd className="mt-0.5 font-mono text-mono-md text-light-on-surface tabular-nums">
            {org.seats == null ? "—" : org.seats.toLocaleString("en-NG")}
          </dd>
        </div>
        <div>
          <dt className="font-body text-body-sm text-light-on-surface-variant">Two-factor policy</dt>
          <dd className="mt-0.5 font-body text-body-md text-light-on-surface">{org.require2fa ? "Required" : "Optional"}</dd>
        </div>
      </dl>
      <p className="font-body text-body-sm text-light-on-surface-variant">
        Email, phone, seat limit and the two-factor policy are set by NairaClinic admin and can&apos;t change here.
      </p>

      <form onSubmit={save} className="flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <div className="grid gap-1.5 sm:col-span-2">
            <label htmlFor="org-address" className="font-label text-label-md text-light-on-surface">Address</label>
            <Input id="org-address" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={240} placeholder="Street, city" className="h-11 rounded-xl" />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="org-altemail" className="font-label text-label-md text-light-on-surface">Alternate email</label>
            <Input id="org-altemail" type="email" value={altEmail} onChange={(e) => setAltEmail(e.target.value)} maxLength={200} placeholder="hq@example.com" className="h-11 rounded-xl" />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="org-altphone" className="font-label text-label-md text-light-on-surface">Alternate phone</label>
            <PhoneField id="org-altphone" value={altPhone} onChange={setAltPhone} className="h-11 rounded-xl" />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="org-target" className="font-label text-label-md text-light-on-surface">Activation target (%)</label>
            <Input id="org-target" type="number" min={1} max={100} value={target} onChange={(e) => setTarget(e.target.value)} className="h-11 rounded-xl" />
          </div>
        </div>
        {error ? <p role="alert" className="font-body text-body-sm text-light-error">{error}</p> : null}
        {saved ? <p className="font-body text-body-sm text-light-primary">Saved.</p> : null}
        <div>
          <Button type="submit" disabled={update.isPending || !dirty}>
            {update.isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </Card>
  )
}

export function OrgDetailsCard() {
  const { data, isLoading, isError } = useEnterpriseProfile()

  if (isLoading) {
    return (
      <Card>
        <BrandLoader overlay={false} size={48} label="Loading organization…" />
      </Card>
    )
  }

  if (isError || !data) {
    return (
      <Card className="items-center py-8 text-center font-body text-body-md text-light-error">
        Couldn&apos;t load your organization. Try again.
      </Card>
    )
  }

  return <OrgForm key={data.org.id} org={data.org} />
}
