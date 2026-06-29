import type { Metadata } from "next"
import Link from "next/link"
import { FileText } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "IGNOU Typed Solved Assignments",
  description: "Typed format solved IGNOU assignments — print or edit easily.",
  alternates: { canonical: "/assignments/formats/typed" },
}

export default function TypedAssignmentsPage() {
  return (
    <ResourceSectionPage
      title="Typed Assignments"
      description="Clean typed solved assignments you can print, edit, or submit digitally."
      icon={FileText}
      badge="Assignments"
      status="beta"
      features={["Editable format", "Print-ready", "Free & premium options"]}
      relatedLinks={[
        { label: "All Assignments", href: "/assignments" },
        { label: "Handwritten Assignments", href: "/assignments/formats/handwritten" },
        { label: "Premium Assignments", href: "/resources?type=assignment&access=paid" },
      ]}
    >
      <ComingSoonNotice message="Typed assignment collections are being organised by programme. Browse all assignments meanwhile." />
      <div className="mt-6 text-center">
        <Button asChild>
          <Link href="/assignments">Browse Assignments</Link>
        </Button>
      </div>
    </ResourceSectionPage>
  )
}
