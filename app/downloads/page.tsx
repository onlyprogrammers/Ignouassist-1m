import type { Metadata } from "next"
import { Download } from "lucide-react"

import { ResourceSectionPage } from "@/components/resource-section-page"
import { previousPapersPath } from "@/lib/previous-paper-routes"

export const metadata: Metadata = {
  title: "IGNOU Downloads – Forms, Prospectus & Resources",
  description: "Download IGNOU prospectus, forms, and official resource links.",
  alternates: { canonical: "/downloads" },
}

const DOWNLOAD_LINKS = [
  { label: "IGNOU Prospectus", href: "https://www.ignou.ac.in", desc: "Official programme prospectus" },
  { label: "Student Handbook", href: "https://www.ignou.ac.in", desc: "Academic rules and guidelines" },
  { label: "Assignment Submission Form", href: "https://www.ignou.ac.in", desc: "Assignment cover page templates" },
  { label: "Previous Papers", href: previousPapersPath, desc: "Our question paper archive" },
  { label: "Study Materials", href: "/study-materials", desc: "Books, PDFs, and references" },
  { label: "Free Assignments", href: "/resources?type=assignment&access=free", desc: "Free solved assignments" },
]

export default function DownloadsPage() {
  return (
    <ResourceSectionPage
      title="Downloads"
      description="Prospectus, forms, official links, and downloadable study resources."
      icon={Download}
      badge="Resources"
      status="beta"
      features={["Official links", "Study PDFs", "Forms & templates"]}
      relatedLinks={[
        { label: "Resources", href: "/resources" },
        { label: "Admissions", href: "/admissions" },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {DOWNLOAD_LINKS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <h3 className="font-semibold text-slate-900">{item.label}</h3>
            <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
          </a>
        ))}
      </div>
    </ResourceSectionPage>
  )
}
