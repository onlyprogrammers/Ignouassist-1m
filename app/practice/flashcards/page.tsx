import type { Metadata } from "next"

import PracticeToolClient from "../practice-tool-client"

export const metadata: Metadata = {
  title: "IGNOU Flashcards – AI Revision Cards",
  description: "Generate flashcards for IGNOU courses and topics with AI.",
  alternates: { canonical: "/practice/flashcards" },
}

export default function FlashcardsPage() {
  return <PracticeToolClient mode="flashcards" />
}
