import type { Metadata } from "next"
import Link from "next/link"
import { FileText } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "IGNOU One-Page Revision Sheets",
  description: "Compact one-page revision sheets for IGNOU courses before exams.",
  alternates: { canonical: "/notes/revision-sheets" },
}

export default function RevisionSheetsPage() {
  return (
    <ResourceSectionPage
      title="One-Page Revision Sheets"
      description="Quick revision PDFs — entire units summarised on a single page."
      icon={FileText}
      badge="Study Notes"
      status="beta"
      features={["Print-friendly", "Last-minute revision", "Key points only"]}
      relatedLinks={[
        { label: "Important Questions", href: "/important-questions" },
        { label: "AI Summarizer", href: "/ai-study-assistant?mode=summary" },
      ]}
    >
      <ComingSoonNotice message="Revision sheet PDFs are being created course by course. Use AI Study Assistant to generate summaries now." />
      <div className="mt-6 text-center">
        <Button asChild variant="outline">
          <Link href="/ai-study-assistant">Try AI Summarizer</Link>
        </Button>
      </div>
    </ResourceSectionPage>
  )
}
