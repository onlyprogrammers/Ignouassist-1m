import type { Metadata } from "next"
import { Video } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"

export const metadata: Metadata = {
  title: "IGNOU Video Resources – Topic Explanations & Study Videos",
  description: "YouTube explanations and video lessons linked to IGNOU courses and study notes.",
  alternates: { canonical: "/videos" },
}

export default function VideosPage() {
  return (
    <ResourceSectionPage
      title="Video Resources"
      description="Topic explanations, course walkthroughs, and embedded videos linked to related notes."
      icon={Video}
      badge="Learning"
      status="coming-soon"
      features={["Course-wise playlists", "Embedded with notes", "Topic explanations"]}
      relatedLinks={[
        { label: "Study Notes", href: "/notes" },
        { label: "AI Study Assistant", href: "/ai-study-assistant" },
      ]}
    >
      <ComingSoonNotice message="We are curating IGNOU-focused video playlists and linking them to course notes. Check back soon." />
    </ResourceSectionPage>
  )
}
