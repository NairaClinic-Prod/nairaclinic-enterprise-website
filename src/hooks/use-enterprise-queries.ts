import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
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
  department: string | null
  monthlyCapKobo: number | null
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

export type EnterprisePaymentMethod = {
  id: string
  brand: string | null
  last4: string
  expiry: string | null
  email: string
  isDefault: boolean
  createdAt: string
}

export function useEnterprisePaymentMethods() {
  return useQuery({
    queryKey: ["enterprise", "payment-methods"],
    queryFn: async () => {
      const { enterpriseListPaymentMethods } = await import("@/lib/enterprise-api")
      return (await enterpriseListPaymentMethods()).data.methods as EnterprisePaymentMethod[]
    },
    staleTime: 30_000,
    retry: false,
  })
}

export function useEnterpriseInvites() {
  return useQuery({
    queryKey: ["enterprise", "invites"],
    queryFn: async () => {
      const { enterpriseListInvites } = await import("@/lib/enterprise-api")
      return (await enterpriseListInvites("pending")).data.invites
    },
    staleTime: 30_000,
    retry: false,
  })
}

export function useInviteMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { phone: string; department?: string | null; address?: string | null }) => {
      const { enterpriseInviteMember } = await import("@/lib/enterprise-api")
      return (await enterpriseInviteMember(input)).data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "invites"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "analytics"] })
    },
  })
}

export function useUpdateInviteDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, department }: { id: string; department: string | null }) => {
      const { enterpriseUpdateInvite } = await import("@/lib/enterprise-api")
      return (await enterpriseUpdateInvite(id, { department })).data.invite
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "invites"] })
    },
  })
}

export function useRemindInvites() {
  return useMutation({
    mutationFn: async () => {
      const { enterpriseRemindInvites } = await import("@/lib/enterprise-api")
      return (await enterpriseRemindInvites()).data
    },
  })
}



export function useCancelInvite() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { enterpriseCancelInvite } = await import("@/lib/enterprise-api")
      return enterpriseCancelInvite(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "invites"] })
    },
  })
}

export function useEnterpriseMembers() {
  return useQuery({
    queryKey: ["enterprise", "members"],
    queryFn: async () => {
      const { enterpriseMembers } = await import("@/lib/enterprise-api")
      return (await enterpriseMembers()).data.members
    },
    staleTime: 30_000,
    retry: false,
  })
}

export function useEnterpriseAnalytics() {
  return useQuery({
    queryKey: ["enterprise", "analytics"],
    queryFn: async () => {
      const { enterpriseAnalytics } = await import("@/lib/enterprise-api")
      return (await enterpriseAnalytics()).data
    },
    staleTime: 60_000,
    retry: false,
  })
}

export function useEnterpriseContract() {
  return useQuery({
    queryKey: ["enterprise", "contract"],
    queryFn: async () => {
      const { enterpriseContract } = await import("@/lib/enterprise-api")
      return (await enterpriseContract()).data
    },
    staleTime: 60_000,
    retry: false,
  })
}

export function useUpdateMemberDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ userId, department }: { userId: string; department: string }) => {
      const { enterpriseUpdateMember } = await import("@/lib/enterprise-api")
      return (await enterpriseUpdateMember(userId, { department })).data.member
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "members"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "roster"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "analytics"] })
    },
  })
}

export type EnterpriseProfileData = {
  org: import("@/lib/enterprise-api").EnterpriseOrgProfile
  me: import("@/lib/enterprise-api").EnterpriseMe
  departments: import("@/lib/enterprise-api").EnterpriseDepartment[]
}

export function useEnterpriseProfile() {
  return useQuery({
    queryKey: ["enterprise", "profile"],
    queryFn: async (): Promise<EnterpriseProfileData> => {
      const { enterpriseProfile } = await import("@/lib/enterprise-api")
      return (await enterpriseProfile()).data
    },
    staleTime: 30_000,
    retry: false,
  })
}

export function useUpdateOrg() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { address?: string; altEmail?: string; altPhone?: string; activationTargetPct?: number }) => {
      const { enterpriseUpdateOrg } = await import("@/lib/enterprise-api")
      return (await enterpriseUpdateOrg(input)).data.org
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "profile"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "analytics"] })
    },
  })
}

export function useDepartments() {
  return useQuery({
    queryKey: ["enterprise", "departments"],
    queryFn: async () => {
      const { enterpriseListDepartments } = await import("@/lib/enterprise-api")
      return (await enterpriseListDepartments()).data.departments
    },
    staleTime: 30_000,
    retry: false,
  })
}

export function useCreateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => {
      const { enterpriseCreateDepartment } = await import("@/lib/enterprise-api")
      return (await enterpriseCreateDepartment({ name })).data.department
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "departments"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "profile"] })
    },
  })
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { enterpriseDeleteDepartment } = await import("@/lib/enterprise-api")
      return enterpriseDeleteDepartment(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "departments"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "profile"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "members"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "roster"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "analytics"] })
    },
  })
}

export function useRemoveMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (userId: string) => {
      const { enterpriseRemoveMember } = await import("@/lib/enterprise-api")
      return enterpriseRemoveMember(userId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "members"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "roster"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "analytics"] })
    },
  })
}

export function useUpdateMemberCap() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ userId, monthlyCapKobo }: { userId: string; monthlyCapKobo: number | null }) => {
      const { enterpriseUpdateMember } = await import("@/lib/enterprise-api")
      return (await enterpriseUpdateMember(userId, { monthlyCapKobo: monthlyCapKobo ?? 0 })).data.member
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enterprise", "members"] })
      queryClient.invalidateQueries({ queryKey: ["enterprise", "roster"] })
    },
  })
}
