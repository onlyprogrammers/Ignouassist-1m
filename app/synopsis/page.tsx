import type { Metadata } from "next"
import Link from "next/link"
import { FileText } from "lucide-react"

import { ComingSoonNotice, ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "IGNOU Synopsis Help – Project & Dissertation Guidance",
  description: "Expert guidance for IGNOU project synopsis, dissertation, and report writing.",
  alternates: { canonical: "/synopsis" },
}

export default function SynopsisPage() {
  return (
    <ResourceSectionPage
      title="Synopsis Help"
      description="Project synopsis, dissertation, and report writing guidance for IGNOU students."
      icon={FileText}
      badge="Services"
      status="beta"
      features={["Synopsis format", "Project report help", "Expert review"]}
      relatedLinks={[
        { label: "All Services", href: "/services" },
        { label: "Contact Us", href: "/contact" },
        { label: "Career Guidance", href: "/career-guidance" },
      ]}
    >
      <ComingSoonNotice message="Detailed synopsis templates and expert review services are being expanded. Contact us for current availability." />
      <div className="mt-6 text-center">
        <Button asChild>
          <Link href="/contact">Request Synopsis Help</Link>
        </Button>
      </div>
    </ResourceSectionPage>
  )
}
