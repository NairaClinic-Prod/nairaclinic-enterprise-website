export const billingHeader = {
  title: "Plan & billing",
  description:
    "Credit balance, payment methods, every transaction and monthly statements for your organization.",
}

export const payment = {
  title: "Workday HRIS sync",
  subtitle: "Automated roster connection",
  hris: "Workday HRIS",
  hrisStatus: "Connected",
  terms: "Net-30 terms",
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
    { label: "Auto top-up", value: "On", text: "When credit runs low, the default card tops it back up automatically." },
    { label: "Spend limit per employee", value: 500000, suffix: " / mo", credit: true, text: "Charges above the limit are held until an admin approves them." },
    { label: "Receipts & statements", value: "Email", text: "Sent to ap@canopyfin.com after every charge and top-up." },
  ],
  security: "Card numbers are tokenised by our payment processor and are never stored on your account.",
}

export type TransactionType = "General" | "Specialist" | "Pharmacy" | "Lab" | "Top-up"
