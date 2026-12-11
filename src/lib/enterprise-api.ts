import { getEnterpriseApiBaseUrl } from "./enterprise-api-base";

function getApiBaseUrlOrThrow(): string {
  const url = getEnterpriseApiBaseUrl();
  if (url) return url;
  throw new Error(
    "Enterprise is not configured. Set NEXT_PUBLIC_API_URL (or NEXT_PUBLIC_API_BASE_URL) to https://api.<DOMAIN>/api/v1.",
  );
}

export type EnterpriseSession = {
  token: string;
  expiresAt: string; // ISO
  user?: { id: string; email?: string | null; name?: string | null };
  org?: { id: string; name: string; code: string; require2fa: boolean };
};

const SESSION_KEY = "nairaclinic_enterprise_session_v1";
const TOKEN_COOKIE_NAME = "enterprise_token";

function setCookie(name: string, value: string, days = 1) {
  if (typeof document === "undefined") return;
  const maxAge = days * 24 * 60 * 60;
  const isSecure = window.location.protocol === "https:";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax${isSecure ? "; secure" : ""}`;
}

function deleteCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

export function getEnterpriseSession(): EnterpriseSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) {
    deleteCookie(TOKEN_COOKIE_NAME);
    return null;
  }
  try {
    const session = JSON.parse(raw) as EnterpriseSession;
    if (session.expiresAt) {
      const exp = Date.parse(session.expiresAt);
      if (!Number.isNaN(exp) && exp <= Date.now()) {
        clearEnterpriseSession();
        return null;
      }
    }
    if (session.token) {
      setCookie(TOKEN_COOKIE_NAME, session.token, 1);
    }
    return session;
  } catch {
    clearEnterpriseSession();
    return null;
  }
}

export function setEnterpriseSession(session: EnterpriseSession) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  if (session.token) {
    setCookie(TOKEN_COOKIE_NAME, session.token, 1);
  }
}

export function clearEnterpriseSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  deleteCookie(TOKEN_COOKIE_NAME);
}

// ends the session on the server and clears it locally; never throws, so
// the user always lands back on the login page
export async function enterpriseSignOut(): Promise<void> {
  try {
    await enterpriseApiRequest("/enterprise/auth/logout", { method: "POST" });
  } catch {
    /* stale token: the local cleanup below is what matters */
  } finally {
    clearEnterpriseSession();
  }
}

// a request that never answers would leave its button spinning, so every call gives up after a while
async function fetchWithTimeout(url: string, init: RequestInit, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw new Error("The server took too long to answer. Please try again.");
    throw new Error("Couldn't reach the server. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
  }
}

export async function enterpriseApiRequest<T>(
  path: string,
  opts: { method?: string; body?: unknown; token?: string } = {},
): Promise<T> {
  const token = opts.token ?? getEnterpriseSession()?.token;
  const res = await fetchWithTimeout(
    `${getApiBaseUrlOrThrow()}${path}`,
    {
      method: opts.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(opts.body !== undefined ? { body: JSON.stringify(opts.body) } : {}),
    },
    30000,
  );
  if (res.status === 401) clearEnterpriseSession();
  const json = (await res.json().catch(() => null)) as { success?: boolean; message?: string; data?: unknown } | null;
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || `Request failed (${res.status}).`);
  }
  return json as T;
}

export type EnterpriseSubscription = {
  required: boolean;
  paid: boolean;
  amountKobo: number | null;
  subtotalKobo: number | null;
  feeKobo: number;
  periodLabel: string;
  renewsAt: string;
};

export type EnterpriseLoginStep = {
  mfa: "verify" | "setup" | "none";
  ticket?: string;
  setup?: { secret: string; otpauthUrl: string; qrSvg: string };
  token?: string;
  expiresAt?: string;
  mustResetPassword?: boolean;
  user?: EnterpriseSession["user"];
  org?: EnterpriseSession["org"];
  subscription?: EnterpriseSubscription;
  backupCodes?: string[];
  backupCodesLeft?: number;
};

export async function enterpriseLogin(input: {
  code: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; data: EnterpriseLoginStep }> {
  return enterpriseApiRequest("/enterprise/auth/login", { method: "POST", body: input });
}

export async function enterpriseMfaVerify(input: {
  ticket: string;
  code: string;
}): Promise<{ success: boolean; data: EnterpriseLoginStep }> {
  return enterpriseApiRequest("/enterprise/auth/mfa/verify", { method: "POST", body: input });
}

export async function enterpriseMe(token?: string): Promise<{
  success: boolean;
  data: { user: unknown; mustResetPassword: boolean; subscription?: EnterpriseSubscription };
}> {
  return enterpriseApiRequest("/enterprise/auth/me", { token });
}

export async function enterpriseLinkLogin(input: { ticket: string }): Promise<{
  success: boolean;
  data: EnterpriseLoginStep & { mfa: "none" };
}> {
  return enterpriseApiRequest("/enterprise/auth/link", { method: "POST", body: input });
}

export async function enterpriseUpdatePassword(input: { password: string; currentPassword?: string }): Promise<{
  success: boolean;
  data: { token: string; expiresAt: string; mustResetPassword: boolean; subscription?: EnterpriseSubscription };
}> {
  return enterpriseApiRequest("/enterprise/auth/password", { method: "POST", body: input });
}

export type EnterpriseOrgProfile = {
  id: string;
  name: string;
  code: string;
  email: string;
  phone: string;
  require2fa: boolean;
  isActive: boolean;
  pmpmKobo: number | null;
  capKobo: number | null;
  seats: number | null;
  activationTargetPct: number;
  address: string | null;
  altEmail: string | null;
  altPhone: string | null;
  createdAt: string;
};

export type EnterpriseMe = {
  userId: string;
  email: string;
  name: string | null;
  department: string | null;
  monthlyCapKobo: number | null;
  twoFactorEnabled: boolean;
  mustResetPassword: boolean;
  locked: boolean;
};

export type EnterpriseDepartment = { id: string; name: string };

export async function enterpriseProfile(): Promise<{
  success: boolean;
  data: { org: EnterpriseOrgProfile; me: EnterpriseMe; departments: EnterpriseDepartment[] };
}> {
  return enterpriseApiRequest("/enterprise/profile");
}

export async function enterpriseUpdateOrg(input: {
  address?: string;
  altEmail?: string;
  altPhone?: string;
  activationTargetPct?: number;
}): Promise<{ success: boolean; data: { org: EnterpriseOrgProfile } }> {
  return enterpriseApiRequest("/enterprise/org", { method: "PATCH", body: input });
}

export async function enterpriseListDepartments(): Promise<{
  success: boolean;
  data: { departments: EnterpriseDepartment[] };
}> {
  return enterpriseApiRequest("/enterprise/departments");
}

export async function enterpriseCreateDepartment(input: { name: string }): Promise<{
  success: boolean;
  data: { department: EnterpriseDepartment };
}> {
  return enterpriseApiRequest("/enterprise/departments", { method: "POST", body: input });
}

export async function enterpriseDeleteDepartment(id: string): Promise<{ success: boolean }> {
  return enterpriseApiRequest(`/enterprise/departments/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function enterpriseSetupTwoFactor(): Promise<{
  success: boolean;
  data: { setup: { secret: string; otpauthUrl: string; qrSvg: string } };
}> {
  return enterpriseApiRequest("/enterprise/auth/2fa/setup", { method: "POST" });
}

export async function enterpriseVerifyTwoFactor(input: { code: string }): Promise<{
  success: boolean;
  data: { token: string; expiresAt: string; backupCodes: string[]; mustResetPassword: boolean };
}> {
  return enterpriseApiRequest("/enterprise/auth/2fa/verify", { method: "POST", body: input });
}

export async function enterpriseDisableTwoFactor(input: { password: string }): Promise<{
  success: boolean;
  data: { token: string; expiresAt: string; mustResetPassword: boolean; require2fa: boolean };
}> {
  return enterpriseApiRequest("/enterprise/auth/2fa/disable", { method: "POST", body: input });
}

export type EnterpriseAnalytics = {
  monthly: { month: string; label: string; visits: number; creditKobo: number }[];
  categories: { service: string; visits: number; creditKobo: number }[];
  funnel: { invited: number; covered: number; firstVisit: number; repeat: number };
  outcomes: { completedVisits: number; completedKobo: number; refundedVisits: number; refundedKobo: number };
  departments: { department: string; members: number; visits: number; creditKobo: number; activePct: number }[];
  summary: {
    covered: number;
    activeQuarter: number;
    seats: number | null;
    utilizationBase: number;
    activationTargetPct: number;
    utilizationPct: number;
    quarterVisits: number;
    quarterGrowthPct: number | null;
    sixMonth: { month: string; label: string; current: boolean; visits: number; creditKobo: number }[];
    sixMonthGrowthPct: number | null;
    medianWaitMins: number | null;
    csatAvg: number | null;
    csatCount: number;
  };
  buckets: { bucket: string; label: string; visits: number; creditKobo: number }[];
  eligibility: { enrolledVerified: number; invitedNotActivated: number; needsReview: number };
  adoption: {
    activationPct: number;
    activationGrowth: number | null;
    repeatPct: number;
    repeatGrowth: number | null;
    repeatCount: number;
    visitsPerActive: number;
    portalPct: number;
    portalCount: number;
    invitedPending: number;
    funnel: { step: number; label: string; value: number }[];
    repeatRetentionPct: number;
    topCategories: { category: string; visits: number; qoqPct: number | null }[];
    dispositions: { resolvedPct: number; specialistPct: number; labPct: number };
  };
};

export async function enterpriseAnalytics(): Promise<{ success: boolean; data: EnterpriseAnalytics }> {
  return enterpriseApiRequest("/enterprise/analytics");
}

export type EnterpriseInvoice = {
  id: string;
  periodStart: string;
  periodEnd: string;
  periodLabel: string;
  seats: number;
  pmpmKobo: number | null;
  subtotalKobo: number | null;
  feeKobo: number;
  amountKobo: number | null;
  topupKobo: number;
  status: "paid" | "scheduled";
};

export type EnterpriseContract = {
  subscription?: EnterpriseSubscription;
  org: {
    id: string;
    name: string;
    code: string;
    email: string;
    isActive: boolean;
    seats: number;
    capKobo: number | null;
    subscriptionKobo: number | null;
    cycleMonths: number;
    createdAt: string;
  };
  contract: {
    id: string;
    title: string;
    renewsAt: string;
    status: "active" | "suspended" | "locked";
    seats: number;
    pmpmKobo: number | null;
    capKobo: number | null;
    quarterSpendKobo: number;
    careLines: string[];
    pendingSeats: number;
    billingEmail: string;
  };
  usage: { covered: number; staff: number; pending: number };
  payment: {
    method: { brand: string | null; last4: string; email: string | null } | null;
    terms: string;
  };
  invoices: EnterpriseInvoice[];
};

export async function enterpriseContract(): Promise<{ success: boolean; data: EnterpriseContract }> {
  return enterpriseApiRequest("/enterprise/contract");
}

export async function enterpriseUpdateMember(
  userId: string,
  input: { department?: string; monthlyCapKobo?: number },
): Promise<{
  success: boolean;
  data: { member: { userId: string; department: string | null; monthlyCapKobo: number | null } };
}> {
  return enterpriseApiRequest(`/enterprise/members/${encodeURIComponent(userId)}`, { method: "PATCH", body: input });
}

export async function enterpriseRemoveMember(userId: string): Promise<{ success: boolean }> {
  return enterpriseApiRequest(`/enterprise/members/${encodeURIComponent(userId)}`, { method: "DELETE" });
}

export async function enterpriseTopupInitialize(input: {
  amountKobo: number;
  callbackUrl?: string;
}): Promise<{
  success: boolean;
  data: {
    transaction: { id: string; amountKobo: number; bonusKobo: number; creditKobo: number; status: string; createdAt: string };
    authorizationUrl: string;
    reference: string;
    feeKobo: number;
    grossKobo: number;
  };
}> {
  return enterpriseApiRequest("/enterprise/billing/topup", { method: "POST", body: input });
}

export async function enterpriseQuoteRequest(input: { seats?: number; message?: string }): Promise<{
  success: boolean;
}> {
  return enterpriseApiRequest("/enterprise/quote", { method: "POST", body: input });
}

export type EnterpriseContactReason = "account_creation" | "forgot_password" | "other";

// from the login screen, before anyone is signed in
export async function enterpriseContactAdmin(input: {
  reason: EnterpriseContactReason;
  name: string;
  email: string;
  phone?: string;
  orgName?: string;
  orgCode?: string;
  seats?: number;
  message?: string;
}): Promise<{ success: boolean }> {
  return enterpriseApiRequest("/enterprise/contact", { method: "POST", body: input });
}

export type EnterprisePaymentMethod = {
  id: string;
  brand: string | null;
  last4: string;
  expiry: string | null;
  email: string;
  isDefault: boolean;
  createdAt: string;
};

export async function enterpriseListPaymentMethods(): Promise<{
  success: boolean;
  data: { methods: EnterprisePaymentMethod[] };
}> {
  return enterpriseApiRequest("/enterprise/payment-methods");
}

export async function enterpriseStartCard(input: { callbackUrl?: string }): Promise<{
  success: boolean;
  data: { authorizationUrl: string; reference: string };
}> {
  return enterpriseApiRequest("/enterprise/payment-methods/start", { method: "POST", body: input });
}

export async function enterpriseVerifyCard(input: { reference: string }): Promise<{
  success: boolean;
  data: { card: EnterprisePaymentMethod; methods: EnterprisePaymentMethod[] };
}> {
  return enterpriseApiRequest("/enterprise/payment-methods/verify", { method: "POST", body: input });
}

export async function enterpriseSetDefaultCard(id: string): Promise<{
  success: boolean;
  data: { methods: EnterprisePaymentMethod[] };
}> {
  return enterpriseApiRequest(`/enterprise/payment-methods/${id}/default`, { method: "PATCH" });
}

export async function enterpriseRemoveCard(id: string): Promise<{
  success: boolean;
  data: { methods: EnterprisePaymentMethod[] };
}> {
  return enterpriseApiRequest(`/enterprise/payment-methods/${id}`, { method: "DELETE" });
}

export type EnterpriseInvite = {
  id: string;
  orgId: string;
  phone: string;
  department: string | null;
  address: string | null;
  status: string;
  createdAt: string;
  expiresAt: string;
};

export type EnterpriseUserPreview = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  userType: string;
  photoUrl: string | null;
  coveredElsewhere: boolean;
  alreadyCoveredHere: boolean;
  invited: boolean;
};

export async function enterpriseLookupUser(input: { phone: string }): Promise<{
  success: boolean;
  data: { user: EnterpriseUserPreview | null };
}> {
  return enterpriseApiRequest(`/enterprise/users/lookup?phone=${encodeURIComponent(input.phone)}`);
}

export async function enterpriseRemindInvites(): Promise<{
  success: boolean;
  data: { reminded: number; pending: number };
}> {
  return enterpriseApiRequest("/enterprise/invites/remind", { method: "POST" });
}

export async function enterpriseUpdateInvite(
  id: string,
  input: { department?: string | null },
): Promise<{ success: boolean; data: { invite: EnterpriseInvite } }> {
  return enterpriseApiRequest(`/enterprise/invites/${encodeURIComponent(id)}`, { method: "PATCH", body: input });
}

export type EnterpriseMember = {
  userId: string;
  name: string | null;
  department: string | null;
  address: string | null;
  monthlyCapKobo: number | null;
  monthSpentKobo: number;
  email: string | null;
  phone: string | null;
  active: boolean;
  joinedAt: string;
  spentKobo: number;
  charges: number;
  lastSpentAt: string | null;
};

export async function enterpriseInviteMember(input: { phone: string; department?: string | null; address?: string | null }): Promise<{
  success: boolean;
  data: { invite: EnterpriseInvite; duplicate: boolean };
}> {
  return enterpriseApiRequest("/enterprise/invites", { method: "POST", body: input });
}

export async function enterpriseListInvites(status?: string): Promise<{
  success: boolean;
  data: { invites: EnterpriseInvite[] };
}> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return enterpriseApiRequest(`/enterprise/invites${qs}`);
}

export async function enterpriseCancelInvite(id: string): Promise<{ success: boolean }> {
  return enterpriseApiRequest(`/enterprise/invites/${id}`, { method: "DELETE" });
}

export async function enterpriseMembers(): Promise<{
  success: boolean;
  data: { members: EnterpriseMember[] };
}> {
  return enterpriseApiRequest("/enterprise/members");
}

export async function enterpriseTopupVerify(input: { reference: string }): Promise<{
  success: boolean;
  data: {
    transaction: { id: string; amountKobo: number; bonusKobo: number; creditKobo: number; status: string; createdAt: string };
    balanceKobo: number;
    alreadyPosted: boolean;
  };
}> {
  return enterpriseApiRequest("/enterprise/billing/topup/verify", { method: "POST", body: input });
}

export async function enterpriseCreditRules(): Promise<{
  success: boolean;
  data: {
    rules: {
      earnThresholdKobo: number;
      earnHighBonusPercent: number;
      earnLowBonusKobo: number;
      spendMultiplier: number;
    };
  };
}> {
  return enterpriseApiRequest("/enterprise/credit-rules");
}
