import type { Metadata } from "next"
import { AdoptionView } from "@/features/adoption/AdoptionView"

export const metadata: Metadata = { title: "Utilization & Engagement" }

export default function AdoptionPage() {
  return <AdoptionView />
}
