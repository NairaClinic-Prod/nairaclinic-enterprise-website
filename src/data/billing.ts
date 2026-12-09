import type { InvoiceFilter } from "@/stores/billing-store"

export const creditBalance = "82,650,000 credits"

export const billingHeader = {
  title: "Plan & billing",
  description:
    "Credit balance, payment methods, every transaction and monthly statements for your organization.",
}

export const contract = {
  title: "Enterprise Plus · Annual Agreement",
  subtitle: "Contract ID: CC-ENT-2026-0419 · Auto-renews Jan 1, 2027",
  status: "Active coverage",
  metrics: [
    { label: "Covered seats", value: "2,900" },
    { label: "Effective PMPM", value: "18,400 credits", tone: "primary" },
    { label: "Contracted cap", value: "22,000 credits" },
    { label: "Q4 spend to date", value: "46,380,000 credits" },
  ] satisfies { label: string; value: string; tone?: "primary" }[],
  careLines: ["Behavioral health", "Urgent & primary care", "Dermatology", "Preventive & Rx"],
  footnote: "48 Jan 1 new-hire seats will bill at 18,400 credits PMPM upon activation.",
}

export const payment = {
  title: "Workday HRIS sync",
  subtitle: "Automated roster connection",
  hris: "Workday HRIS",
  hrisStatus: "Connected",
  terms: "Net-30 terms",
}

export const enterpriseWallet = {
  accountNumber: "0123456789",
  bankName: "GTBank",
  accountName: "NairaClinic Enterprise Collections",
}

export const balanceCard = {
  title: "Credit balance",
  subtitle: "Used first for every consultation, pharmacy and lab charge",
  value: creditBalance,
  rows: [
    { label: "Spent this month", value: "9,215,000 credits" },
    { label: "Auto top-up", value: "On" },
  ],
}

export type PaymentMethod = {
  id: string
  kind: "card" | "bank"
  brand: string
  last4: string
  detail: string
  isDefault: boolean
}

export const initialPaymentMethods: PaymentMethod[] = [
  { id: "pm-visa-4242", kind: "card", brand: "Visa", last4: "4242", detail: "Expires 08/28", isDefault: true },
  { id: "pm-mc-8812", kind: "card", brand: "Mastercard", last4: "8812", detail: "Expires 03/27", isDefault: false },
  { id: "pm-bank-4821", kind: "bank", brand: "GTBank Corporate", last4: "4821", detail: "Direct debit", isDefault: false },
]

export const processing = {
  title: "How payments are processed",
  subtitle: "What happens each time an employee uses care on your plan",
  steps: [
    { title: "Employee books care", text: "Someone on your roster starts a consultation, pharmacy order or lab test." },
    { title: "Credit is charged first", text: "The cost is deducted from your credit balance the moment they book." },
    { title: "Default card covers the rest", text: "If credit runs short, the remainder is charged to your default payment method." },
    { title: "Refunds go back to credit", text: "Cancelled or rejected orders are returned to your credit balance." },
  ],
  settings: [
    { label: "Auto top-up", value: "On", text: "When credit falls below 10,000,000 credits, the default card tops it back up to 25,000,000 credits." },
    { label: "Spend limit per employee", value: "500,000 credits / mo", text: "Charges above the limit are held until an admin approves them." },
    { label: "Receipts & statements", value: "Email", text: "Sent to ap@canopyfin.com after every charge and top-up." },
  ],
  security: "Card numbers are tokenised by our payment processor and are never stored on your account.",
}

export type TransactionType = "General" | "Specialist" | "Pharmacy" | "Lab" | "Top-up"
export type TransactionStatus = "Completed" | "Pending" | "Refunded" | "Failed"

export type Transaction = {
  id: string
  date: string
  initiator: { name: string; detail: string }
  type: TransactionType
  service: string
  paidWith: string
  amount: string
  credit: boolean
  status: TransactionStatus
}

export const transactions: Transaction[] = [
  { id: "TXN-48213", date: "Dec 7, 2026 · 14:32", initiator: { name: "Maya Lin", detail: "maya.lin@canopyfin.com" }, type: "General", service: "General consultation", paidWith: "Credit balance", amount: "5,000 credits", credit: false, status: "Completed" },
  { id: "TXN-48207", date: "Dec 7, 2026 · 11:05", initiator: { name: "David Okafor", detail: "d.okafor@canopyfin.com" }, type: "Specialist", service: "Specialist consultation", paidWith: "Credit balance", amount: "8,500 credits", credit: false, status: "Completed" },
  { id: "TXN-48191", date: "Dec 6, 2026 · 17:48", initiator: { name: "Elena Morales", detail: "elena.morales@canopyfin.com" }, type: "Pharmacy", service: "Pharmacy order", paidWith: "Credit + Visa •••• 4242", amount: "64,200 credits", credit: false, status: "Completed" },
  { id: "TXN-48176", date: "Dec 6, 2026 · 09:20", initiator: { name: "Hannah Brooks", detail: "h.brooks@canopyfin.com" }, type: "Lab", service: "Lab test", paidWith: "Credit balance", amount: "52,000 credits", credit: false, status: "Completed" },
  { id: "TXN-48160", date: "Dec 5, 2026 · 16:10", initiator: { name: "Priya Raman", detail: "Billing admin" }, type: "Top-up", service: "Credit top-up (auto)", paidWith: "Visa •••• 4242", amount: "+25,000,000 credits", credit: true, status: "Completed" },
  { id: "TXN-48152", date: "Dec 5, 2026 · 13:41", initiator: { name: "Rachel Sato", detail: "rachel.sato@canopyfin.com" }, type: "Specialist", service: "Specialist consultation", paidWith: "Credit balance", amount: "8,500 credits", credit: false, status: "Refunded" },
  { id: "TXN-48133", date: "Dec 4, 2026 · 10:02", initiator: { name: "Maya Lin", detail: "maya.lin@canopyfin.com" }, type: "Pharmacy", service: "Pharmacy order", paidWith: "Credit balance", amount: "41,750 credits", credit: false, status: "Completed" },
  { id: "TXN-48120", date: "Dec 3, 2026 · 19:26", initiator: { name: "David Okafor", detail: "d.okafor@canopyfin.com" }, type: "Lab", service: "Lab test", paidWith: "Credit balance", amount: "74,500 credits", credit: false, status: "Pending" },
  { id: "TXN-48101", date: "Dec 2, 2026 · 08:55", initiator: { name: "Hannah Brooks", detail: "h.brooks@canopyfin.com" }, type: "General", service: "General consultation", paidWith: "Credit balance", amount: "5,000 credits", credit: false, status: "Completed" },
  { id: "TXN-48088", date: "Dec 1, 2026 · 12:00", initiator: { name: "Priya Raman", detail: "Billing admin" }, type: "Top-up", service: "Credit top-up", paidWith: "GTBank •••• 4821", amount: "+50,000,000 credits", credit: true, status: "Completed" },
]

export const transactionTotals = { count: "4,126", page: "Page 1 of 413" }

export type Invoice = {
  id: string
  period: string
  seats: string
  pmpm: string
  amount: string
  status: "Paid" | "Scheduled"
}

export const invoices: Invoice[] = [
  { id: "INV-2026-12", period: "Dec 1 – Dec 31, 2026", seats: "2,900", pmpm: "18,400 credits", amount: "53,360,000 credits", status: "Scheduled" },
  { id: "INV-2026-11", period: "Nov 1 – Nov 30, 2026", seats: "2,880", pmpm: "18,350 credits", amount: "52,848,000 credits", status: "Paid" },
  { id: "INV-2026-10", period: "Oct 1 – Oct 31, 2026", seats: "2,850", pmpm: "18,100 credits", amount: "51,585,000 credits", status: "Paid" },
  { id: "INV-2026-09", period: "Sep 1 – Sep 30, 2026", seats: "2,810", pmpm: "17,900 credits", amount: "50,299,000 credits", status: "Paid" },
]

export const invoiceFilters: { value: InvoiceFilter; label: string }[] = [
  { value: "all", label: "All invoices" },
  { value: "Paid", label: "Paid" },
  { value: "Scheduled", label: "Scheduled" },
]
