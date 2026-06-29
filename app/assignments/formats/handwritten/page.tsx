import type { Metadata } from "next"
import Link from "next/link"
import { PenTool, FileText } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "IGNOU Handwritten Solved Assignments",
  description: "Handwritten format solved IGNOU assignments for submission reference.",
  alternates: { canonical: "/assignments/formats/handwritten" },
}

export default function HandwrittenAssignmentsPage() {
  return (
    <ResourceSectionPage
      title="Handwritten Assignments"
      description="Solved assignments in handwritten format — useful as submission reference."
      icon={PenTool}
      badge="Assignments"
      status="beta"
      features={["Scan-quality PDFs", "Submission layout", "Free & premium options"]}
      relatedLinks={[
        { label: "All Assignments", href: "/assignments" },
        { label: "Typed Assignments", href: "/assignments/formats/typed" },
        { label: "Free Assignments", href: "/resources?type=assignment&access=free" },
      ]}
    >
      <ComingSoonNotice message="Handwritten assignment listings are being tagged and organised. Browse all assignments meanwhile." />
      <div className="mt-6 text-center">
        <Button asChild>
          <Link href="/assignments">Browse Assignments</Link>
        </Button>
      </div>
    </ResourceSectionPage>
  )
}
