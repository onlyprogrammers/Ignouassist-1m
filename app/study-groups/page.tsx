import type { Metadata } from "next"
import { Users } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"

export const metadata: Metadata = {
  title: "IGNOU Study Groups – Community Learning",
  description: "Connect with fellow IGNOU students, join study groups, and collaborate on assignments.",
  alternates: { canonical: "/study-groups" },
}

export default function StudyGroupsPage() {
  return (
    <ResourceSectionPage
      title="Study Groups"
      description="Connect with peers, join programme-wise study groups, and learn together."
      icon={Users}
      badge="Community"
      status="coming-soon"
      features={["Programme-wise groups", "Discussion forums", "Peer support"]}
      relatedLinks={[
        { label: "Support", href: "/support" },
        { label: "Contact", href: "/contact" },
      ]}
    >
      <ComingSoonNotice message="Community study groups and discussion features are planned. Join our contact list to get notified." />
    </ResourceSectionPage>
  )
}
