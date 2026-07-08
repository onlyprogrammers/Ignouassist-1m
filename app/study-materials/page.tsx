import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen } from "lucide-react"

import { ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"
import { previousPapersPath } from "@/lib/previous-paper-routes"

export const metadata: Metadata = {
  title: "IGNOU Study Materials – Books, PDFs & Resources",
  description: "Browse IGNOU study materials including books, PDFs, papers, and reference resources.",
  alternates: { canonical: "/study-materials" },
}

export default function StudyMaterialsPage() {
  return (
    <ResourceSectionPage
      title="Study Materials"
      description="Books, PDFs, question papers, and reference materials for comprehensive IGNOU preparation."
      icon={BookOpen}
      badge="Resources"
      status="live"
      features={["Books & PDFs", "Question papers", "Reference guides"]}
      relatedLinks={[
        { label: "Browse All Resources", href: "/resources" },
        { label: "Previous Papers", href: previousPapersPath },
        { label: "Notes", href: "/notes" },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "All Resources", href: "/resources" },
          { label: "Previous Papers", href: previousPapersPath },
          { label: "Study Notes", href: "/notes" },
          { label: "Assignments", href: "/assignments" },
        ].map((item) => (
          <Button key={item.href} asChild variant="outline" className="h-auto py-4">
            <Link href={item.href}>{item.label}</Link>
          </Button>
        ))}
      </div>
    </ResourceSectionPage>
  )
}
