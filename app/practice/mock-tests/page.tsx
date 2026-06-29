import type { Metadata } from "next"

import PracticeToolClient from "../practice-tool-client"

export const metadata: Metadata = {
  title: "IGNOU Mock Tests – Practice Test Generator",
  description: "Generate IGNOU mock tests and practice question sets for exam preparation.",
  alternates: { canonical: "/practice/mock-tests" },
}

export default function MockTestsPage() {
  return <PracticeToolClient mode="mock-tests" />
}
