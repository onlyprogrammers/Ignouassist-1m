import type { Metadata } from "next"
import { Ticket } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"

export const metadata: Metadata = {
  title: "IGNOU Hall Ticket – Download Guide & Updates",
  description: "Hall ticket download guides, exam centre information, and IGNOU hall ticket updates.",
  alternates: { canonical: "/hall-ticket" },
}

export default function HallTicketPage() {
  return (
    <ResourceSectionPage
      title="IGNOU Hall Ticket"
      description="Hall ticket download steps, exam centre details, and important hall ticket updates."
      icon={Ticket}
      badge="Exam Resource"
      status="beta"
      features={["Download guide", "Exam centre info", "Session-wise updates"]}
      relatedLinks={[
        { label: "Date Sheet", href: "/datesheet" },
        { label: "Grade Card", href: "/gradecard" },
      ]}
      officialLink={{
        label: "IGNOU Student Portal",
        href: "https://www.ignou.ac.in",
      }}
    >
      <ComingSoonNotice message="Step-by-step hall ticket guides and update notifications are coming soon." />
    </ResourceSectionPage>
  )
}
