import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen } from "lucide-react"

import { ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"
import { previousPapersPath } from "@/lib/previous-paper-routes"

export const metadata: Metadata = {
  title: "IGNOU Academics – Programmes & Courses",
  description: "Browse IGNOU programmes, courses, semesters, and academic resources.",
  alternates: { canonical: "/academics" },
}

export default function AcademicsPage() {
  return (
    <ResourceSectionPage
      title="Academics"
      description="Programmes, courses, semesters, and academic structure — your IGNOU academic hub."
      icon={BookOpen}
      badge="Student Guide"
      status="live"
      features={["300+ programmes", "Course codes", "Semester structure"]}
      relatedLinks={[
        { label: "Browse Materials", href: "/browse" },
        { label: "Assignments", href: "/assignments" },
        { label: "Notes", href: "/notes" },
        { label: "Previous Papers", href: previousPapersPath },
      ]}
      officialLink={{ label: "IGNOU Academics", href: "https://www.ignou.ac.in" }}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: "Browse by Programme", href: "/browse", desc: "All programmes and materials" },
          { label: "Assignments", href: "/assignments", desc: "Solved assignments by semester" },
          { label: "Study Notes", href: "/notes", desc: "Notes by programme and course" },
          { label: "Question Papers", href: previousPapersPath, desc: "Previous year papers" },
          { label: "Resources Filter", href: "/resources", desc: "Filter all study materials" },
          { label: "Admissions", href: "/admissions", desc: "New student guides" },
        ].map((item) => (
          <div key={item.href} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">{item.label}</h3>
            <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
            <Button asChild variant="link" className="mt-2 h-auto p-0">
              <Link href={item.href}>Open →</Link>
            </Button>
          </div>
        ))}
      </div>
    </ResourceSectionPage>
  )
}
