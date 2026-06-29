import type { Metadata } from "next"

import PracticeToolClient from "../practice-tool-client"

export const metadata: Metadata = {
  title: "IGNOU MCQ Practice – AI Quiz Generator",
  description: "Generate IGNOU course MCQs and practice quizzes with AI.",
  alternates: { canonical: "/practice/mcqs" },
}

export default function McqsPage() {
  return <PracticeToolClient mode="mcq" />
}
