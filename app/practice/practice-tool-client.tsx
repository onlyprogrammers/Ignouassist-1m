"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { FileQuestion, Layers, ListChecks } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ResourceSectionPage } from "@/components/resource-section-page"
import { previousPapersPath } from "@/lib/previous-paper-routes"

type PracticeMode = "mcq" | "flashcards" | "mock-tests"

const MODE_CONFIG: Record<
  PracticeMode,
  { title: string; description: string; icon: typeof FileQuestion; task: string; badge: string }
> = {
  mcq: {
    title: "MCQ Practice",
    description: "Generate multiple-choice questions for any IGNOU course topic.",
    icon: FileQuestion,
    task: "mcq",
    badge: "Practice",
  },
  flashcards: {
    title: "Flashcards",
    description: "Create quick revision flashcards from any topic.",
    icon: Layers,
    task: "flashcards",
    badge: "Practice",
  },
  "mock-tests": {
    title: "Mock Test Generator",
    description: "Generate a practice test outline with questions from your topic.",
    icon: ListChecks,
    task: "important-questions",
    badge: "Practice",
  },
}

export default function PracticeToolClient({ mode }: { mode: PracticeMode }) {
  const config = MODE_CONFIG[mode]
  const [courseCode, setCourseCode] = useState("")
  const [topic, setTopic] = useState("")
  const [count, setCount] = useState(mode === "mcq" ? "10" : "15")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch(`/api/ai/study/${config.task}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: courseCode.trim() || undefined,
          topic: topic.trim(),
          count: parseInt(count, 10) || 10,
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
      title={config.title}
      description={config.description}
      icon={config.icon}
      badge={config.badge}
      status="beta"
      features={["AI-powered", "Course-specific", "Exam-focused format"]}
      relatedLinks={[
        { label: "All Practice Tools", href: "/practice" },
        { label: "AI Study Assistant", href: "/ai-study-assistant" },
        { label: "Previous Papers", href: previousPapersPath },
      ]}
    >
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="course">Course Code (optional)</Label>
              <Input
                id="course"
                placeholder="MCS-011"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="count">Number of items</Label>
              <Input
                id="count"
                type="number"
                min={5}
                max={30}
                value={count}
                onChange={(e) => setCount(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="topic">Topic or chapter</Label>
            <Textarea
              id="topic"
              placeholder="e.g. Operating system memory management"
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
              "Generate"
            )}
          </Button>
        </form>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {result && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <pre className="whitespace-pre-wrap text-sm text-slate-800">{result}</pre>
          </div>
        )}
      </div>
    </ResourceSectionPage>
  )
}
