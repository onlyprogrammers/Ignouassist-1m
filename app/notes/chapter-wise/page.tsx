import type { Metadata } from "next"
import Link from "next/link"
import { Layers } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "IGNOU Chapter-wise Notes",
  description: "Chapter-wise IGNOU study notes organised by course and unit.",
  alternates: { canonical: "/notes/chapter-wise" },
}

export default function ChapterWiseNotesPage() {
  return (
    <ResourceSectionPage
      title="Chapter-wise Notes"
      description="Study notes organised by course, unit, and chapter for structured revision."
      icon={Layers}
      badge="Study Notes"
      status="beta"
      features={["Unit-wise breakdown", "Course code filters", "Exam-focused summaries"]}
      relatedLinks={[
        { label: "All Notes", href: "/notes" },
        { label: "Revision Sheets", href: "/notes/revision-sheets" },
        { label: "Browse Resources", href: "/resources?type=notes" },
      ]}
    >
      <ComingSoonNotice message="Chapter-wise note collections are being organised programme by programme. Browse all notes meanwhile." />
      <div className="mt-6 text-center">
        <Button asChild>
          <Link href="/notes">Browse All Notes</Link>
        </Button>
      </div>
    </ResourceSectionPage>
  )
}
