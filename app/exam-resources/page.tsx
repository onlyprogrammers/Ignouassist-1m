import type { Metadata } from "next"
import { Trophy } from "lucide-react"

import { ResourceSectionPage } from "@/components/resource-section-page"
import { getCategoryById } from "@/lib/resource-sections"
import { previousPapersPath } from "@/lib/previous-paper-routes"

export const metadata: Metadata = {
  title: "IGNOU Exam Resources – Results, Date Sheet, Hall Ticket & More",
  description:
    "All IGNOU exam resources in one place: grade card, results, date sheets, hall tickets, and assignment status.",
  alternates: { canonical: "/exam-resources" },
}

export default function ExamResourcesPage() {
  const category = getCategoryById("exam")!

  return (
    <ResourceSectionPage
      title="IGNOU Exam Resources"
      description={category.description}
      icon={Trophy}
      badge="Exam Hub"
      status="live"
      hubItems={category.items}
      relatedLinks={[
        { label: "Previous Papers", href: previousPapersPath },
        { label: "Important Questions", href: "/important-questions" },
      ]}
      officialLink={{ label: "IGNOU Official Site", href: "https://www.ignou.ac.in" }}
    />
  )
}
