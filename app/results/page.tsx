import type { Metadata } from "next"
import { GraduationCap } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"

export const metadata: Metadata = {
  title: "IGNOU Results – Term End Exam Result Updates",
  description: "Check IGNOU term-end exam results and result announcement updates.",
  alternates: { canonical: "/results" },
}

export default function ResultsPage() {
  return (
    <ResourceSectionPage
      title="IGNOU Results"
      description="Term-end exam result updates, result links, and how to check your marks."
      icon={GraduationCap}
      badge="Exam Resource"
      status="beta"
      features={["Result announcement updates", "Official portal links", "Grade card integration"]}
      relatedLinks={[
        { label: "Grade Card", href: "/gradecard" },
        { label: "Exam Resources", href: "/exam-resources" },
      ]}
      officialLink={{
        label: "IGNOU Result Portal",
        href: "https://www.ignou.ac.in/ignou/aboutignou/icc/result",
      }}
    >
      <ComingSoonNotice message="Result update feeds and programme-wise result links are being added. Use Grade Card for detailed marks meanwhile." />
    </ResourceSectionPage>
  )
}
