import type { Metadata } from "next"
import { Map } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"

export const metadata: Metadata = {
  title: "IGNOU Mind Maps – Visual Study Notes",
  description: "Visual mind maps for IGNOU courses to help with faster recall and revision.",
  alternates: { canonical: "/notes/mind-maps" },
}

export default function MindMapsPage() {
  return (
    <ResourceSectionPage
      title="Mind Maps"
      description="Visual topic maps connecting concepts for faster understanding and recall."
      icon={Map}
      badge="Study Notes"
      status="coming-soon"
      features={["Visual learning", "Topic connections", "Course-wise maps"]}
      relatedLinks={[
        { label: "Chapter-wise Notes", href: "/notes/chapter-wise" },
        { label: "Study Notes", href: "/notes" },
      ]}
    >
      <ComingSoonNotice message="Mind map collections for popular IGNOU courses are in development." />
    </ResourceSectionPage>
  )
}
