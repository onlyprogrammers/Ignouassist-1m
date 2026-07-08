import type { Metadata } from "next"
import { ListChecks } from "lucide-react"

import { ResourceSectionPage } from "@/components/resource-section-page"
import { getCategoryById } from "@/lib/resource-sections"
import { previousPapersPath } from "@/lib/previous-paper-routes"

export const metadata: Metadata = {
  title: "IGNOU Practice Material – MCQs, Mock Tests & Flashcards",
  description: "Practice MCQs, mock tests, and flashcards for IGNOU exam preparation.",
  alternates: { canonical: "/practice" },
}

export default function PracticePage() {
  const category = getCategoryById("practice")!

  return (
    <ResourceSectionPage
      title="Practice Material"
      description={category.description}
      icon={ListChecks}
      badge="Exam Prep"
      status="beta"
      hubItems={category.items}
      relatedLinks={[
        { label: "Important Questions", href: "/important-questions" },
        { label: "Previous Papers", href: previousPapersPath },
        { label: "AI Study Assistant", href: "/ai-study-assistant" },
      ]}
    />
  )
}
