"use client"

import { useCallback, useState } from "react"
import Link from "next/link"
import { ArrowRight, Loader2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type OutputMode = "doubt" | "exam-answer" | "summary" | "mcq" | "flashcards" | "important-questions" | "study-plan"

const MODE_TO_TASK: Record<OutputMode, { task: string; useAnswerApi?: boolean }> = {
  doubt: { task: "explain", useAnswerApi: true },
  "exam-answer": { task: "explain" },
  summary: { task: "notes" },
  mcq: { task: "mcq" },
  flashcards: { task: "flashcards" },
  "important-questions": { task: "important-questions" },
  "study-plan": { task: "study-plan" },
}

const QUICK_TOOLS: { label: string; mode: OutputMode }[] = [
  { label: "Explain Topic", mode: "exam-answer" },
  { label: "Generate Notes", mode: "summary" },
  { label: "Create MCQs", mode: "mcq" },
  { label: "Flashcards", mode: "flashcards" },
  { label: "Important Qs", mode: "important-questions" },
  { label: "Study Plan", mode: "study-plan" },
]

export default function AIStudyAssistantClient({ initialMode }: { initialMode?: string }) {
  const resolvedInitial =
    initialMode && initialMode in MODE_TO_TASK ? (initialMode as OutputMode) : "exam-answer"

  const [program, setProgram] = useState("")
  const [courseCode, setCourseCode] = useState("")
  const [mode, setMode] = useState<OutputMode>(resolvedInitial)
  const [question, setQuestion] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const generate = useCallback(async () => {
    const prompt = question.trim()
    if (!prompt && !courseCode.trim()) {
      setError("Enter a question or course topic.")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const config = MODE_TO_TASK[mode]

      if (config.useAnswerApi) {
        const res = await fetch("/api/ai/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: prompt,
            courseCode: courseCode.trim() || undefined,
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "AI request failed")
        setResult(data.answer)
        return
      }

      const res = await fetch(`/api/ai/study/${config.task}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program: program.trim() || undefined,
          courseCode: courseCode.trim() || undefined,
          topic: prompt,
          question: prompt,
          tone: "exam-focused",
          count: mode === "mcq" ? 10 : 15,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "AI request failed")
      setResult(typeof data.content === "string" ? data.content : JSON.stringify(data, null, 2))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }, [courseCode, mode, program, question])

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:py-10">
          <div className="flex flex-col justify-center">
            <Badge className="w-max rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-50">
              AI Study Center
            </Badge>
            <h1 className="mt-4 max-w-xl text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl">
              Ask once. Get an exam-ready IGNOU answer.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Doubt solver, notes summarizer, MCQs, flashcards, and study plans — connected to our AI backend.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:max-w-xl sm:grid-cols-3">
              {QUICK_TOOLS.map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  onClick={() => setMode(tool.mode)}
                  className={`flex h-20 flex-col items-start justify-between rounded-lg border p-3 text-left transition ${
                    mode === tool.mode
                      ? "border-blue-400 bg-blue-50"
                      : "border-slate-200 bg-slate-50 hover:border-blue-200 hover:bg-blue-50"
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-700">{tool.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-lg font-semibold text-slate-950">Study prompt</h2>
            <div className="mt-5 grid gap-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <label htmlFor="program" className="text-xs font-semibold text-slate-600">
                    Program
                  </label>
                  <Input
                    id="program"
                    placeholder="BCA"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="h-10 rounded-md"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="course" className="text-xs font-semibold text-slate-600">
                    Course code
                  </label>
                  <Input
                    id="course"
                    placeholder="MCS-011"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="h-10 rounded-md"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="mode" className="text-xs font-semibold text-slate-600">
                    Output
                  </label>
                  <select
                    id="mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as OutputMode)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="exam-answer">Exam answer</option>
                    <option value="doubt">Doubt solver (RAG)</option>
                    <option value="summary">Summary / Notes</option>
                    <option value="mcq">MCQs</option>
                    <option value="flashcards">Flashcards</option>
                    <option value="important-questions">Important questions</option>
                    <option value="study-plan">Study plan</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="question" className="text-xs font-semibold text-slate-600">
                  Your question or topic
                </label>
                <Textarea
                  id="question"
                  placeholder="Example: Explain operating system functions with suitable examples."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="min-h-32 resize-none rounded-md"
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  onClick={generate}
                  disabled={loading}
                  className="h-10 rounded-md bg-slate-950 text-white hover:bg-slate-800"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      Generate
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </div>
        </div>
      </section>

      {result && (
        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-950">AI Response</h2>
            <pre className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-800">{result}</pre>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-950 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold">Want resources before asking AI?</p>
            <p className="mt-1 text-xs leading-5 text-slate-300">
              Search notes, papers, and assignments first, then use the assistant for explanation.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-md border-white/20 bg-transparent text-white hover:bg-white/10">
            <Link href="/search">
              Open search
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  )
}
