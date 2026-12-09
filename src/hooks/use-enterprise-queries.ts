import { keepPreviousData, useQuery } from "@tanstack/react-query"
import {
  enterpriseApiRequest,
  getEnterpriseSession,
} from "@/lib/enterprise-api"
import type { EnterpriseCreditRules } from "@/lib/enterprise-credit"

export type EnterpriseTxn = {
  id: string
  kind: string
  status: string
  service: string | null
  amountKobo: number
  bonusKobo: number
  creditKobo: number
  reference: string | null
  note: string | null
  createdByUserId: string | null
  createdAt: string
};

export type EnterpriseStaffMember = {
  userId: string
  name: string | null
  email: string | null
  phone: string | null
  membershipActive: boolean
  accountActive: boolean
  twoFactorEnabled: boolean
  locked: boolean
  joinedAt: string
};

export type EnterpriseDashboard = {
  org: {
    id: string
    name: string
    code: string
    email: string
    phone: string
    require2fa: boolean
    isActive: boolean
    pmpmKobo: number | null
    capKobo: number | null
    createdAt: string
  } | null
  staff: { total: number; active: number; with2fa: number; locked: number }
  credit: { balanceKobo: number; spentThisMonthKobo: number }
  recent: EnterpriseTxn[]
};

async function authed<T>(path: string): Promise<T> {
  const token = getEnterpriseSession()?.token
  if (!token) throw new Error("Sign in to continue.")
  return enterpriseApiRequest<T>(path, { token })
}

export function useEnterpriseDashboard() {
  return useQuery({
    queryKey: ["enterprise", "dashboard"],
    queryFn: () => authed<{ success: boolean; data: EnterpriseDashboard }>("/enterprise/dashboard").then((r) => r.data),
    staleTime: 60_000,
    retry: false,
  })
}

export function useEnterpriseRoster() {
  return useQuery({
    queryKey: ["enterprise", "roster"],
    queryFn: () =>
      authed<{ success: boolean; data: { staff: EnterpriseStaffMember[] } }>("/enterprise/roster").then((r) => r.data.staff),
    staleTime: 60_000,
    retry: false,
  })
}

export function useEnterpriseBilling(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["enterprise", "billing", page, limit],
    queryFn: () =>
      authed<{
        success: boolean
        data: { balanceKobo: number; rules: EnterpriseCreditRules; total: number; page: number; transactions: EnterpriseTxn[] }
      }>(`/enterprise/billing?page=${page}&limit=${limit}`).then((r) => r.data),
    staleTime: 30_000,
    retry: false,
    placeholderData: keepPreviousData,
  })
}

export function useEnterpriseCreditRules() {
  return useQuery({
    queryKey: ["enterprise", "credit-rules"],
    queryFn: async () => {
      const { enterpriseCreditRules } = await import("@/lib/enterprise-api")
      return (await enterpriseCreditRules()).data.rules as EnterpriseCreditRules
    },
    staleTime: 5 * 60_000,
    retry: false,
  })
}
