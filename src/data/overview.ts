import type { BarTone, TextTone } from "@/lib/tones"
import { creditBalance } from "@/data/billing"
import type { Lens } from "@/stores/overview-store"

export const lensOptions: { value: Lens; label: string }[] = [
  { value: "all", label: "All stakeholders" },
  { value: "hr", label: "HR & benefits" },
  { value: "finance", label: "Finance & spend" },
  { value: "leadership", label: "People leadership" },
]

export const lensCaptions: Record<Lens, string> = {
  all: "Showing combined adoption, credit balance, and spend breakdown metrics",
  hr: "Highlighting employee adoption and seat eligibility",
  finance: "Highlighting credit balance, spend by service, and seat eligibility",
  leadership: "Highlighting executive utilization, spend by service, and employee CSAT",
}

export const overviewHeader = {
  title: "Telemedicine benefits overview",
  description:
    "1,842 employees used virtual care this quarter across general and specialist consultations, pharmacy, and lab.",
}

type HeroMetric = { label: string; value: string; tone?: TextTone }

export const adoptionHero = {
  label: "Active employee utilization",
  value: "63.5%",
  detail: "1,842 / 2,900",
  badge: "+8.4% vs Q3",
  metrics: [
    { label: "Virtual visits (Q4)", value: "3,418" },
    { label: "Median wait time", value: "11 min" },
    { label: "Employee CSAT", value: "4.9 / 5.0", tone: "primary" },
  ] satisfies HeroMetric[],
}

export const spendByService = [
  { label: "General consultation", amount: 14200000 },
  { label: "Specialist consultation", amount: 17850000 },
  { label: "Pharmacy", amount: 9430000 },
  { label: "Lab", amount: 4900000 },
]

const spendTotal = spendByService.reduce((sum, item) => sum + item.amount, 0)

function formatMoney(amount: number) {
  const whole = Math.round(amount);
  return `${whole.toLocaleString("en-NG")} credit${whole === 1 ? "" : "s"}`
}

export const creditHero = {
  label: "Credit balance",
  value: creditBalance,
  metrics: spendByService.map((item) => ({
    label: item.label,
    value: formatMoney(item.amount),
  })) satisfies HeroMetric[],
}

export type VisitBar = {
  month: string
  visits: number
  height: number
  bar: BarTone
  valueTone: TextTone
  labelTone: TextTone
}

export const visitTrend = {
  title: "Visit volume trend",
  subtitle: "Monthly visits (Jul – Dec)",
  change: "+24% 6M",
  footnote: "*December projected from 182 visits logged through Dec 7.",
  bars: [
    { month: "Jul", visits: 410, height: 48, bar: "variant", valueTone: "muted", labelTone: "muted" },
    { month: "Aug", visits: 465, height: 56, bar: "variant", valueTone: "muted", labelTone: "muted" },
    { month: "Sep", visits: 518, height: 64, bar: "variant", valueTone: "muted", labelTone: "muted" },
    { month: "Oct", visits: 612, height: 76, bar: "container", valueTone: "default", labelTone: "default" },
    { month: "Nov", visits: 684, height: 88, bar: "primary", valueTone: "default", labelTone: "default" },
    { month: "Dec*", visits: 729, height: 94, bar: "accent", valueTone: "secondary", labelTone: "default" },
  ] satisfies VisitBar[],
}

const spendBars: BarTone[] = ["primary", "container", "accent", "outline"]

// ranks services by amount so the biggest spend shows first
export const spendBreakdown = {
  title: "Spend breakdown",
  subtitle: "Where Q4 program spend is going",
  items: [...spendByService]
    .sort((a, b) => b.amount - a.amount)
    .map((item, index) => {
      const share = (item.amount / spendTotal) * 100
      return {
        label: item.label,
        figure: `${share.toFixed(1)}% · ${formatMoney(item.amount)}`,
        width: Math.round(share),
        bar: spendBars[index],
      }
    }),
}

export const eligibilitySummary = {
  title: "Plan eligibility",
  subtitle: "Workday roster & seat activation",
  enrolled: "90.0% enrolled",
  rows: [
    { label: "Enrolled & verified", value: "2,610" },
    { label: "Invited, not activated", value: "242" },
    { label: "Pending Jan 1 new hires", value: "48", tone: "secondary" },
  ] satisfies { label: string; value: string; tone?: TextTone }[],
}

export type DepartmentRow = {
  name: string
  enrolled: string
  utilization: number
  utilizationLabel: string
  utilizationTone: "primary" | "accent"
  visits: string
}

export const departments: DepartmentRow[] = [
  { name: "Product & Engineering", enrolled: "792", utilization: 71, utilizationLabel: "71.4%", utilizationTone: "primary", visits: "1,124" },
  { name: "Client Advisory", enrolled: "668", utilization: 66, utilizationLabel: "66.1%", utilizationTone: "primary", visits: "918" },
  { name: "Operations & Risk", enrolled: "548", utilization: 54, utilizationLabel: "54.2%", utilizationTone: "accent", visits: "684" },
  { name: "People & Workplace", enrolled: "354", utilization: 68, utilizationLabel: "68.4%", utilizationTone: "primary", visits: "412" },
  { name: "Finance & Legal", enrolled: "248", utilization: 49, utilizationLabel: "49.1%", utilizationTone: "accent", visits: "280" },
]

export const pendingBatches = [
  { department: "Operations & Risk", plan: "Workday hire batch · Enterprise Plus", seats: "28 seats" },
  { department: "Finance & Legal", plan: "Workday hire batch · Enterprise Plus", seats: "20 seats" },
]
