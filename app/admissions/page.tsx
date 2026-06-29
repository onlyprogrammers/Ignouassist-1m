import type { Metadata } from "next"
import { GraduationCap } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"

export const metadata: Metadata = {
  title: "IGNOU Admissions – Guides & Important Dates",
  description: "IGNOU admission guides, application steps, and important admission dates.",
  alternates: { canonical: "/admissions" },
}

export default function AdmissionsPage() {
  return (
    <ResourceSectionPage
      title="IGNOU Admissions"
      description="Admission guides, application steps, eligibility, and important dates for new students."
      icon={GraduationCap}
      badge="Student Guide"
      status="beta"
      features={["Admission calendar", "Programme eligibility", "Application steps"]}
      relatedLinks={[
        { label: "Academics", href: "/academics" },
        { label: "Downloads", href: "/downloads" },
        { label: "FAQ", href: "/faq" },
      ]}
      officialLink={{
        label: "IGNOU Admission Portal",
        href: "https://ignouadmission.samarth.edu.in",
      }}
    >
      <ComingSoonNotice message="Admission guides and session-wise calendars are being added. Check the official portal for current admissions." />
    </ResourceSectionPage>
  )
}
