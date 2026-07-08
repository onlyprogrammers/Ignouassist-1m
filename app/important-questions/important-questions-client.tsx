"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { FileQuestion } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ResourceSectionPage } from "@/components/resource-section-page"
import { previousPapersPath } from "@/lib/previous-paper-routes"

export default function ImportantQuestionsClient() {
  const [courseCode, setCourseCode] = useState("")
  const [topic, setTopic] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch("/api/ai/study/important-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: courseCode.trim() || undefined,
          topic: topic.trim(),
          count: 15,
          tone: "exam-focused",
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Generation failed")
      setResult(typeof data.content === "string" ? data.content : JSON.stringify(data, null, 2))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <ResourceSectionPage
      title="Important Questions"
      description="Frequently repeated questions, last-minute revision lists, and guess papers — clearly labelled as study aids."
      icon={FileQuestion}
      badge="Exam Prep"
      status="beta"
      features={[
        "Repeated question patterns",
        "Last-minute revision lists",
        "Guess papers (predictions only)",
        "AI-assisted generation",
      ]}
      relatedLinks={[
        { label: "Previous Papers", href: previousPapersPath },
        { label: "Practice MCQs", href: "/practice/mcqs" },
        { label: "AI Study Assistant", href: "/ai-study-assistant" },
      ]}
    >
      <div id="repeated" className="mb-8 scroll-mt-24">
        <h2 className="text-xl font-semibold text-slate-900">Generate important questions</h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter a course and topic to get likely exam questions. Guess papers are predictions — not guaranteed.
        </p>
      </div>

      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="course">Course Code</Label>
            <Input
              id="course"
              placeholder="MCS-011"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="topic">Topic or unit</Label>
            <Textarea
              id="topic"
              placeholder="e.g. Memory management and virtual memory"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
              className="min-h-24"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Important Questions"
            )}
          </Button>
        </form>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {result && (
          <div id="revision" className="mt-6 scroll-mt-24 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <pre className="whitespace-pre-wrap text-sm text-slate-800">{result}</pre>
          </div>
        )}
      </div>

      <div id="guess" className="mt-10 scroll-mt-24 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Disclaimer:</strong> Guess papers and AI-generated question lists are study predictions only.
        They are not official IGNOU exam papers and cannot guarantee specific exam questions.
      </div>
    </ResourceSectionPage>
  )
}
