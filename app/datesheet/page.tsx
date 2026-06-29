import type { Metadata } from "next"
import { Calendar } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"

export const metadata: Metadata = {
  title: "IGNOU Date Sheet – Exam Schedule Updates",
  description: "IGNOU term-end exam date sheets and session-wise exam schedules.",
  alternates: { canonical: "/datesheet" },
}

export default function DateSheetPage() {
  return (
    <ResourceSectionPage
      title="IGNOU Date Sheet"
      description="Exam schedules, session-wise date sheets, and important exam dates."
      icon={Calendar}
      badge="Exam Resource"
      status="beta"
      features={["June & December sessions", "Programme-wise schedules", "Official source links"]}
      relatedLinks={[
        { label: "Hall Ticket", href: "/hall-ticket" },
        { label: "Exam Resources", href: "/exam-resources" },
      ]}
      officialLink={{
        label: "IGNOU Exam Dates",
        href: "https://www.ignou.ac.in",
      }}
    >
      <ComingSoonNotice message="Date sheet archives and session-wise calendars will be published here weekly." />
    </ResourceSectionPage>
  )
}
