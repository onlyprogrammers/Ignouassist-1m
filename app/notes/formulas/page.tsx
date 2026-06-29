import type { Metadata } from "next"
import Link from "next/link"
import { Sparkles } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "IGNOU Important Formulas – Formula Sheets",
  description: "Important formula sheets for IGNOU maths, statistics, and science courses.",
  alternates: { canonical: "/notes/formulas" },
}

export default function FormulasPage() {
  return (
    <ResourceSectionPage
      title="Important Formulas"
      description="Formula sheets for quantitative and science courses — quick reference before exams."
      icon={Sparkles}
      badge="Study Notes"
      status="beta"
      features={["Maths & statistics", "Science courses", "Print-ready sheets"]}
      relatedLinks={[
        { label: "Revision Sheets", href: "/notes/revision-sheets" },
        { label: "Practice MCQs", href: "/practice/mcqs" },
      ]}
    >
      <ComingSoonNotice message="Formula sheet PDFs for popular quantitative courses are being added weekly." />
      <div className="mt-6 text-center">
        <Button asChild variant="outline">
          <Link href="/resources?type=notes">Browse Notes</Link>
        </Button>
      </div>
    </ResourceSectionPage>
  )
}
