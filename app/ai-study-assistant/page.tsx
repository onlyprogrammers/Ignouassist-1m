import type { Metadata } from "next"

import AIStudyAssistantClient from "@/components/ai-study-assistant-client"
import { SlidingNavbar } from "@/components/sliding-navbar"

export const metadata: Metadata = {
  title: "AI Study Assistant",
  description:
    "Ask IGNOU-focused questions, generate summaries, MCQs, flashcards, and exam-ready answers with IGNOU Study Guide.",
  alternates: {
    canonical: "/ai-study-assistant",
  },
}

type PageProps = {
  searchParams: Promise<{ mode?: string }>
}

export default async function AIStudyAssistantPage({ searchParams }: PageProps) {
  const { mode } = await searchParams

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <SlidingNavbar />
      <AIStudyAssistantClient initialMode={mode} />
    </main>
  )
}
