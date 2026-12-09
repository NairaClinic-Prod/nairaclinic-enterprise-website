import type { BarTone, TextTone } from "@/lib/tones"

export const adoptionHeader = {
  title: "Employee utilization & engagement",
  description:
    "1,842 active members completed 3,418 visits this quarter—averaging 1.86 visits per active employee with 42% after-hours usage.",
}

export const kpis = [
  { label: "Account activation rate", value: "90.0%", badge: "+4.2%", badgeTone: "success", detail: "2,610 / 2,900 seats" },
  { label: "Repeat visit rate", value: "46.8%", badge: "+6.1%", badgeTone: "success", detail: "862 members with 2+ visits" },
  { label: "Visits per active member", value: "1.86", badge: "4.9 CSAT", badgeTone: "warning", detail: "3,418 total Q4 visits" },
  { label: "Monthly portal logins", value: "74.3%", badge: "11m wait", badgeTone: "success", detail: "1,939 active app/web users" },
] satisfies {
  label: string
  value: string
  badge: string
  badgeTone: "success" | "warning"
  detail: string
}[]

export const funnel = {
  title: "Employee adoption funnel",
  subtitle: "Conversion from eligible Workday seats to repeat virtual care",
  retention: "29.7% repeat retention",
  stages: [
    { label: "1. Eligible employees", figure: "2,900 · 100%", width: 100, bar: "primary", tone: "default" },
    { label: "2. Portal & app activated", figure: "2,610 · 90.0%", width: 90, bar: "container", tone: "default" },
    { label: "3. Completed 1+ virtual visit", figure: "1,842 · 63.5%", width: 63.5, bar: "container", tone: "default" },
    { label: "4. Repeat care (2+ visits)", figure: "862 · 29.7%", width: 29.7, bar: "accent", tone: "secondary" },
  ] satisfies {
    label: string
    figure: string
    width: number
    bar: BarTone
    tone: TextTone
  }[],
  note: "242 invited employees have not activated their account yet (76% in Operations & Finance).",
  target: "Target: 95% activation",
}

const topVisitCount = 950

export const visitCategories = {
  title: "Top de-identified visit categories",
  subtitle: "Aggregated population health drivers across your organization",
  total: "3,418 Q4 visits",
  items: [
    { label: "Anxiety & stress management", visits: 684, change: "+18% QoQ", bar: "primary", tone: "primary" },
    { label: "Upper respiratory & seasonal flu", visits: 612, change: "+29% QoQ", bar: "accent", tone: "secondary" },
    { label: "Dermatology & skin consults", visits: 524, change: "+12% QoQ", bar: "container", tone: "primary" },
    { label: "Sleep & burnout support", visits: 485, change: "+15% QoQ", bar: "container", tone: "primary" },
    { label: "Preventive labs & chronic Rx", visits: 427, change: "+6% QoQ", bar: "outline", tone: "default" },
  ].map((item) => ({
    ...item,
    figure: `${item.visits} visits · ${item.change}`,
    width: (item.visits / topVisitCount) * 100,
  })) as {
    label: string
    figure: string
    width: number
    bar: BarTone
    tone: TextTone
  }[],
}

export const resolutionOutcomes = {
  title: "Care resolution outcomes",
  subtitle: "Clinical disposition after virtual consult",
  rows: [
    { label: "Resolved virtually", value: "88.4%", tone: "primary" },
    { label: "In-network specialist referral", value: "7.8%", tone: "default" },
    { label: "Outpatient lab / imaging", value: "2.9%", tone: "default" },
    { label: "Escalated to ER / urgent", value: "0.9%", tone: "secondary" },
  ] satisfies { label: string; value: string; tone: TextTone }[],
  privacy: {
    label: "HIPAA privacy threshold",
    status: "Enforced",
    text: "Categories with fewer than 25 members are suppressed from department breakouts.",
  },
}

export type RecommendedAction = {
  tag: string
  tagTone: "success" | "warning" | "neutral"
  meta: string
  title: string
  text: string
  impact?: string
  impactCredit?: number
  impactSuffix?: string
  impactTone: TextTone
  action: string
  primary: boolean
}

export const recommendedActions = {
  title: "Recommended company actions",
  subtitle: "Targeted benefit and workplace actions derived from your Q4 clinical trends",
  count: "3 recommendations",
  items: [
    {
      tag: "High impact · +18% QoQ",
      tagTone: "success",
      meta: "18m wait",
      title: "Expand evening therapy capacity",
      text: "Anxiety and burnout visits rose 18% this quarter. Adding off-hours behavioral health slots cuts wait times under 10 minutes.",
      impactCredit: -21000000,
      impactSuffix: "turnover",
      impactTone: "muted",
      action: "Add capacity",
      primary: true,
    },
    {
      tag: "Seasonal · +29% QoQ",
      tagTone: "warning",
      meta: "6m wait",
      title: "Push winter urgent-care triage",
      text: "Respiratory visits spiked 29% since October. A Slack reminder on 6-minute virtual urgent care can divert 45+ Q1 ER claims.",
      impactCredit: 76000000,
      impactSuffix: "saved",
      impactTone: "secondary",
      action: "Schedule push",
      primary: false,
    },
    {
      tag: "Opportunity · 12.5%",
      tagTone: "neutral",
      meta: "427 visits",
      title: "Promote zero-copay lab panels",
      text: "Preventive visits are our lowest-utilized care line. Featuring annual lab ordering in Q1 onboarding lifts early detection.",
      impact: "Included in plan",
      impactTone: "muted",
      action: "Add to Q1 kit",
      primary: false,
    },
  ] satisfies RecommendedAction[],
}
