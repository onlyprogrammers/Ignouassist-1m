"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import type { RefObject } from "react"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileQuestion,
  FileText,
  GitBranch,
  HelpCircle,
  Languages,
  Layers,
  Loader2,
  PenLine,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type OutputMode =
  | "doubt"
  | "exam-answer"
  | "summary"
  | "mcq"
  | "flashcards"
  | "important-questions"
  | "study-plan"
  | "paper-solve"
  | "translate"
  | "revision-sheet"

const MODE_TO_TASK: Record<OutputMode, { task: string; useAnswerApi?: boolean }> = {
  doubt: { task: "explain", useAnswerApi: true },
  "exam-answer": { task: "explain" },
  summary: { task: "notes" },
  mcq: { task: "mcq" },
  flashcards: { task: "flashcards" },
  "important-questions": { task: "important-questions" },
  "study-plan": { task: "study-plan" },
  "paper-solve": { task: "paper-solve" },
  translate: { task: "translate" },
  "revision-sheet": { task: "pdf-brief" },
}

const MODE_META: Record<
  OutputMode,
  { label: string; helper: string; icon: typeof Sparkles; accent: string; count?: number }
> = {
  doubt: {
    label: "Doubt Solver",
    helper: "Concept explanation with study-material context",
    icon: HelpCircle,
    accent: "from-sky-500 to-blue-600",
  },
  "exam-answer": {
    label: "Exam Answer",
    helper: "Structured answer with key points and conclusion",
    icon: FileText,
    accent: "from-slate-800 to-slate-950",
  },
  summary: {
    label: "Visual Notes",
    helper: "Poster-style study sheet with examples and key concepts",
    icon: BookOpen,
    accent: "from-violet-500 to-indigo-600",
  },
  mcq: {
    label: "Animated MCQs",
    helper: "Interactive quiz with scoring and review",
    icon: ClipboardCheck,
    accent: "from-emerald-500 to-teal-600",
    count: 10,
  },
  flashcards: {
    label: "Flashcards",
    helper: "Flip cards for fast revision",
    icon: Layers,
    accent: "from-fuchsia-500 to-pink-600",
    count: 12,
  },
  "important-questions": {
    label: "Important Qs",
    helper: "Priority question banks and revision checklist",
    icon: FileQuestion,
    accent: "from-amber-500 to-orange-600",
    count: 15,
  },
  "study-plan": {
    label: "Study Plan",
    helper: "Timeline, daily targets, and tracker",
    icon: Target,
    accent: "from-cyan-500 to-blue-600",
  },
  "paper-solve": {
    label: "Solve Paper",
    helper: "Question-wise solved paper format",
    icon: CheckCircle2,
    accent: "from-rose-500 to-red-600",
  },
  translate: {
    label: "Translate",
    helper: "Simplified translation with glossary",
    icon: Languages,
    accent: "from-purple-500 to-violet-700",
  },
  "revision-sheet": {
    label: "Revision Sheet",
    helper: "One-page quick revision layout",
    icon: Sparkles,
    accent: "from-blue-500 to-indigo-600",
  },
}

const QUICK_TOOLS: { label: string; mode: OutputMode }[] = [
  { label: "Explain", mode: "exam-answer" },
  { label: "Notes", mode: "summary" },
  { label: "MCQs", mode: "mcq" },
  { label: "Flashcards", mode: "flashcards" },
  { label: "Important Qs", mode: "important-questions" },
  { label: "Study Plan", mode: "study-plan" },
  { label: "Solve Paper", mode: "paper-solve" },
  { label: "Translate", mode: "translate" },
  { label: "Revision", mode: "revision-sheet" },
]

const STATIC_PROMPT_COMMENT: Partial<Record<OutputMode, string>> = {
  mcq:
    "Static instruction: Please provide only questions, four options, correct answer, and difficulty in this exact format: Question 1: ... A) ... B) ... C) ... D) ... Answer: A Difficulty: Medium. Do not add comments, explanations, markdown tables, LaTeX, or anything else.",
  summary:
    "Static instruction: Create visual study-sheet notes, not a plain PDF outline. Use clear numbered headings, key terms, algorithms/steps, examples, flowchart-style process bullets, code snippets where useful, quick revision points, and exam-focused summary boxes.",
  "exam-answer":
    "Static instruction: Format as an exam-ready answer with definition, explanation, key points, examples, and conclusion.",
  "paper-solve":
    "Static instruction: Solve question-wise only. Use headings for each question, answer outline, final answer, and marks-focused tips.",
  flashcards:
    "Static instruction: Provide only flashcards using Front: and Back: labels. Keep each card short and revision-friendly.",
  "important-questions":
    "Static instruction: Provide only important exam questions grouped by priority. Do not add unrelated commentary.",
  "study-plan":
    "Static instruction: Provide a practical checklist-based study plan with daily tasks and revision milestones.",
  translate:
    "Static instruction: Translate clearly, simplify academic language, and include a short glossary only if useful.",
  "revision-sheet":
    "Static instruction: Create a compact one-page revision sheet with definitions, formulas/key terms, important questions, and last-minute tips.",
}

function withStaticPromptComment(mode: OutputMode, prompt: string) {
  const comment = STATIC_PROMPT_COMMENT[mode]
  return comment ? `${prompt}\n\n${comment}` : prompt
}

type AIResult = {
  content: string
  mode: OutputMode
  title: string
  generatedAt: string
}

type MCQ = {
  question: string
  options: string[]
  answer: string
  explanation: string
  difficulty?: string
}

type SectionBlock = {
  title: string
  items: string[]
}

function stripMarkdown(value: string) {
  return value
    .replace(/\*\*/g, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/^#+\s*/gm, "")
    .replace(/\$\\rightarrow\$/g, "->")
    .replace(/\\rightarrow/g, "->")
    .replace(/\s*\$\s*/g, "")
    .trim()
}

function splitSections(content: string): SectionBlock[] {
  const lines = content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  const sections: SectionBlock[] = []
  let current: SectionBlock = { title: "Overview", items: [] }

  for (const line of lines) {
    const heading = line.match(/^#{1,4}\s+(.+)/) || line.match(/^\*\*(.+)\*\*:?$/)
    if (heading) {
      if (current.items.length) sections.push(current)
      current = { title: stripMarkdown(heading[1]), items: [] }
      continue
    }

    const numberedHeading = line.match(/^\d+\.\s+([A-Z][^:]{2,45}):?$/)
    if (numberedHeading) {
      if (current.items.length) sections.push(current)
      current = { title: stripMarkdown(numberedHeading[1]), items: [] }
      continue
    }

    current.items.push(stripMarkdown(line))
  }

  if (current.items.length) sections.push(current)
  return sections.length ? sections : [{ title: "AI Response", items: [stripMarkdown(content)] }]
}

function parseMCQs(content: string): MCQ[] {
  const normalized = content
    .replace(/\$\\rightarrow\$/g, "->")
    .replace(/\\rightarrow/g, "->")
    .replace(/\r\n/g, "\n")

  const chunks = normalized
    .split(/(?=(?:^|\n)(?:\d+[\).]\s*)?(?:Question|Q)[\s:-])/i)
    .map((chunk) => chunk.trim())
    .filter(Boolean)

  return chunks
    .map((chunk, index) => {
      const lines = chunk.split(/\r?\n/).map((line) => stripMarkdown(line)).filter(Boolean)
      const questionLine =
        lines.find((line) => /^(?:\d+[\).]\s*)?(?:Question|Q)[\s:-]/i.test(line)) || lines[0] || `Question ${index + 1}`
      const question = questionLine
        .replace(/^(?:\d+[\).]\s*)?(?:Question|Q)(?:uestion)?\s*\d*\s*[:.-]*/i, "")
        .replace(/^\d+[\).]?\s*$/, "")
        .trim()
      const options = lines
        .filter((line) => /^[A-D][\).:-]\s+/.test(line) || /^Option\s+[A-D][\).:-]\s+/i.test(line))
        .map((line) => line.replace(/^Option\s+/i, "").trim())
        .slice(0, 4)
      const answer =
        lines.find((line) => /correct answer|answer\s*[:.-]/i.test(line))
          ?.replace(/.*?(correct answer|answer)\s*[:.-]\s*/i, "")
          .replace(/^[\s(]*/, "")
          .trim() || ""
      const explanation =
        lines.find((line) => /explanation/i.test(line))
          ?.replace(/.*?explanation\s*[:.-]\s*/i, "")
          .trim() || ""
      const difficulty =
        lines.find((line) => /difficulty/i.test(line))
          ?.replace(/.*?difficulty\s*[:.-]\s*/i, "")
          .trim()

      return {
        question: question || `Choose the correct option for question ${index + 1}.`,
        options,
        answer,
        explanation,
        difficulty,
      }
    })
    .filter((mcq) => mcq.question && mcq.options.length >= 2)
}

function parseFlashcards(content: string) {
  const cards = content
    .split(/(?=(?:^|\n)(?:Front|Card\s*\d+|Q)[\s:-])/i)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk, index) => {
      const lines = chunk.split(/\r?\n/).map((line) => stripMarkdown(line)).filter(Boolean)
      const front =
        lines.find((line) => /^Front\s*[:.-]/i.test(line))?.replace(/^Front\s*[:.-]\s*/i, "") ||
        lines.find((line) => /^Q\s*[:.-]/i.test(line))?.replace(/^Q\s*[:.-]\s*/i, "") ||
        lines[0]?.replace(/^Card\s*\d+\s*[:.-]?\s*/i, "") ||
        `Card ${index + 1}`
      const back =
        lines.find((line) => /^Back\s*[:.-]/i.test(line))?.replace(/^Back\s*[:.-]\s*/i, "") ||
        lines.find((line) => /^A\s*[:.-]/i.test(line))?.replace(/^A\s*[:.-]\s*/i, "") ||
        lines.slice(1).join(" ")
      return { front, back: back || "Review the generated response for this term." }
    })

  return cards.length ? cards : splitSections(content).flatMap((section) => section.items.map((item) => ({ front: section.title, back: item }))).slice(0, 12)
}

function getStructuredResult(result: AIResult) {
  if (result.mode === "mcq") return { mcqs: parseMCQs(result.content) }
  if (result.mode === "flashcards") return { flashcards: parseFlashcards(result.content) }
  return { sections: splitSections(result.content) }
}

function pdfFilename(title: string) {
  return `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "ai-notes"}.pdf`
}

async function createTextPdfBlob(title: string, content: string) {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ unit: "pt", format: "a4" })
  const margin = 42
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  let y = 56

  doc.setFillColor(79, 70, 229)
  doc.roundedRect(margin, 28, pageWidth - margin * 2, 52, 10, 10, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(16)
  doc.text(title, margin + 16, 60, { maxWidth: pageWidth - margin * 2 - 32 })

  doc.setTextColor(30, 41, 59)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  y = 108

  const lines = doc.splitTextToSize(stripMarkdown(content), pageWidth - margin * 2)
  for (const line of lines) {
    if (y > pageHeight - 48) {
      doc.addPage()
      y = 48
    }
    doc.text(line, margin, y)
    y += 15
  }

  return doc.output("blob")
}

async function createDesignedPdfBlob(title: string, element: HTMLElement | null, fallbackContent: string) {
  if (!element) return createTextPdfBlob(title, fallbackContent)

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ])

  const canvas = await html2canvas(element, {
    backgroundColor: "#f8fafc",
    scale: Math.min(window.devicePixelRatio || 2, 2),
    useCORS: true,
    logging: false,
    ignoreElements: (node) => node instanceof HTMLElement && node.classList.contains("ai-export-hidden"),
  })

  const pdf = new jsPDF({ unit: "pt", format: "a4" })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const pageCanvasHeight = Math.floor(canvas.width * (pageHeight / pageWidth))
  let sourceY = 0
  let pageIndex = 0

  while (sourceY < canvas.height) {
    const sliceHeight = Math.min(pageCanvasHeight, canvas.height - sourceY)
    const pageCanvas = document.createElement("canvas")
    pageCanvas.width = canvas.width
    pageCanvas.height = sliceHeight
    const context = pageCanvas.getContext("2d")
    if (!context) break

    context.fillStyle = "#f8fafc"
    context.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
    context.drawImage(canvas, 0, sourceY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight)

    if (pageIndex > 0) pdf.addPage()
    const imageData = pageCanvas.toDataURL("image/png")
    const imageHeight = (sliceHeight * pageWidth) / canvas.width
    pdf.addImage(imageData, "PNG", 0, 0, pageWidth, imageHeight)

    sourceY += sliceHeight
    pageIndex += 1
  }

  return pdf.output("blob")
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

async function uploadPdfBlob(blob: Blob, title: string) {
  const formData = new FormData()
  formData.append("file", new File([blob], pdfFilename(title), { type: "application/pdf" }))

  const response = await fetch("/api/uploads/direct", {
    method: "POST",
    body: formData,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || "Designed PDF upload failed.")
  return {
    fileUrl: String(data.fileUrl || ""),
    thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : "",
  }
}

function PrettyResponse({ result, onDownload }: { result: AIResult; onDownload?: () => void }) {
  const meta = MODE_META[result.mode]
  const sections = useMemo(() => splitSections(result.content), [result.content])
  const isPdfFriendly = result.mode !== "mcq"

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
      <div className={`bg-gradient-to-r ${meta.accent} px-5 py-5 text-white`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <meta.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/70">AI formatted result</p>
              <h2 className="text-xl font-black">{result.title}</h2>
            </div>
          </div>
          <div className="ai-export-hidden flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigator.clipboard.writeText(result.content)}
              className="h-9 border-white/25 bg-white/10 text-xs text-white hover:bg-white/20"
            >
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              Copy
            </Button>
            {isPdfFriendly && (
              <Button
                type="button"
                variant="outline"
                onClick={onDownload || (async () => saveBlob(await createTextPdfBlob(result.title, result.content), pdfFilename(result.title)))}
                className="h-9 border-white/25 bg-white text-xs text-slate-950 hover:bg-white/90"
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                PDF
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2">
        {sections.map((section, index) => (
          <article
            key={`${section.title}-${index}`}
            className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm"
          >
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-950">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-[11px] text-indigo-700">
                {index + 1}
              </span>
              {section.title}
            </h3>
            <div className="mt-3 space-y-2">
              {section.items.map((item, itemIndex) => (
                <p key={`${item}-${itemIndex}`} className="text-sm leading-6 text-slate-700">
                  {item}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function VisualNotesSheet({ result }: { result: AIResult }) {
  const sections = useMemo(() => splitSections(result.content), [result.content])
  const conceptItems = sections.flatMap((section) => section.items).slice(0, 8)
  const primarySections = sections.slice(0, 4)

  return (
    <div className="overflow-hidden rounded-2xl border border-blue-200 bg-[#edf8ff] shadow-[0_24px_70px_rgba(30,64,175,0.16)]">
      <div className="relative overflow-hidden bg-gradient-to-br from-sky-50 via-cyan-50 to-indigo-100 px-4 py-5 sm:px-6">
        <div className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(rgba(59,130,246,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="relative">
          <div className="mx-auto mb-4 flex max-w-3xl items-center justify-center">
            <div className="relative rounded-md border-2 border-slate-800 bg-white/80 px-4 py-2 text-center shadow-md">
              <span className="absolute -left-8 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[18px] border-r-[32px] border-y-transparent border-r-slate-800" />
              <span className="absolute -right-8 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[18px] border-l-[32px] border-y-transparent border-l-slate-800" />
              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-950 sm:text-sm">
                IGNOU {result.title}
              </p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">AI visual study notes</p>
            <h2 className="mt-2 text-2xl font-black leading-tight text-slate-950 sm:text-4xl">
              {result.title}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl rounded-xl border border-blue-200 bg-white/70 px-4 py-3 text-sm font-semibold text-slate-700">
              Structured for quick revision: definitions, steps, examples, diagrams-in-text, and exam-ready key points.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {["Key Terms", "Steps", "Examples", "Exam Points"].map((label) => (
              <span key={label} className="rounded-full border border-blue-200 bg-white/80 px-3 py-1 text-xs font-black text-blue-800 shadow-sm">
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          {primarySections.map((section, index) => (
            <article
              key={`${section.title}-${index}`}
              className="relative overflow-hidden rounded-2xl border border-cyan-200 bg-white/90 p-4 shadow-sm"
            >
              <div className="absolute right-3 top-3 text-cyan-100">
                {index % 2 === 0 ? <GitBranch className="h-14 w-14" /> : <PenLine className="h-14 w-14" />}
              </div>
              <div className="relative">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-100 text-lg font-black text-slate-950">
                    {index + 1}
                  </span>
                  <h3 className="rounded-lg bg-cyan-100 px-3 py-1 text-lg font-black uppercase leading-tight text-slate-950">
                    {section.title}
                  </h3>
                </div>

                <div className="space-y-2">
                  {section.items.slice(0, 7).map((item, itemIndex) => (
                    <div key={`${item}-${itemIndex}`} className="flex gap-2 text-sm leading-6 text-slate-800">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      <p className="font-medium">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-indigo-200 bg-white/90 p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <h3 className="text-lg font-black text-slate-950">Note Box</h3>
            </div>
            <div className="space-y-2">
              {conceptItems.slice(0, 4).map((item, index) => (
                <p key={`${item}-${index}`} className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold leading-6 text-slate-800">
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-300 bg-slate-950 p-4 text-white shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-300" />
              <h3 className="text-lg font-black">Example / Flow</h3>
            </div>
            <div className="space-y-2 font-mono text-xs leading-6 text-cyan-50">
              {conceptItems.slice(4, 8).map((item, index) => (
                <p key={`${item}-${index}`}>
                  <span className="text-cyan-300">Step {index + 1}:</span> {item}
                </p>
              ))}
              {conceptItems.length < 5 && <p><span className="text-cyan-300">Tip:</span> Add course code and unit name for richer examples.</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-pink-200 bg-pink-50 p-4 shadow-sm">
            <h3 className="text-lg font-black text-slate-950">Key Concepts</h3>
            <div className="mt-3 grid gap-2">
              {conceptItems.slice(0, 5).map((item, index) => (
                <div key={`concept-${index}`} className="flex items-start gap-2 text-sm font-bold text-slate-800">
                  <span className="mt-1 text-pink-600">{"->"}</span>
                  <span>{item.split(":")[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function MCQInterface({ result, onDownload }: { result: AIResult; onDownload?: () => void }) {
  const mcqs = useMemo(() => parseMCQs(result.content), [result.content])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<Record<number, string>>({})
  const [revealed, setRevealed] = useState<Record<number, boolean>>({})
  const [showResult, setShowResult] = useState(false)

  if (!mcqs.length) return <PrettyResponse result={result} onDownload={onDownload} />

  const active = mcqs[current]
  const selectedOption = selected[current]
  const showAnswer = revealed[current]
  const hasAnswer = Boolean(active.answer)
  const progress = Math.round(((current + 1) / mcqs.length) * 100)
  const attemptedCount = Object.keys(selected).length
  const allAttempted = attemptedCount >= mcqs.length
  const canViewResult = current === mcqs.length - 1 || allAttempted
  const score = mcqs.reduce((sum, mcq, index) => {
    const picked = selected[index]?.charAt(0).toUpperCase()
    const answer = mcq.answer.charAt(0).toUpperCase()
    return picked && answer && picked === answer ? sum + 1 : sum
  }, 0)

  return (
    <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-[0_20px_55px_rgba(16,185,129,0.12)]">
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 px-5 py-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">Interactive quiz mode</p>
            <h2 className="text-2xl font-black">Animated MCQ Practice</h2>
            <p className="mt-1 text-sm text-white/80">
              Choose an option, reveal the answer when available, and review your score.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-2 text-center shadow-inner">
            <p className="text-[10px] uppercase tracking-widest text-white/70">Score</p>
            <p className="text-xl font-black">{score}/{mcqs.length}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs font-black text-emerald-800">Progress {progress}%</span>
            <span className="text-xs font-semibold text-emerald-700">
              Question {current + 1} of {mcqs.length}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {mcqs.map((mcq, index) => (
            <button
              key={`${mcq.question}-${index}`}
              type="button"
              onClick={() => setCurrent(index)}
              className={`min-w-12 rounded-full border px-3 py-2 text-xs font-black transition hover:-translate-y-0.5 ${
                current === index
                  ? "border-emerald-500 bg-emerald-600 text-white shadow"
                  : selected[index]
                    ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              Q{index + 1}
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm">
          {showResult && (
            <div className="mb-4 rounded-3xl border border-emerald-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-600">Quiz result</p>
                  <h3 className="mt-1 text-2xl font-black text-slate-950">
                    {score}/{mcqs.length} correct
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Attempted {attemptedCount} of {mcqs.length} questions.
                  </p>
                </div>
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 text-xl font-black text-white shadow-lg">
                  {Math.round((score / mcqs.length) * 100)}%
                </div>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {mcqs.map((mcq, index) => {
                  const picked = selected[index]?.charAt(0).toUpperCase()
                  const answer = mcq.answer.charAt(0).toUpperCase()
                  const isCorrect = picked && answer && picked === answer

                  return (
                    <button
                      key={`review-${mcq.question}-${index}`}
                      type="button"
                      onClick={() => {
                        setCurrent(index)
                        setShowResult(false)
                        setRevealed((prev) => ({ ...prev, [index]: true }))
                      }}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition hover:-translate-y-0.5 ${
                        isCorrect
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : selected[index]
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                      }`}
                    >
                      Q{index + 1}: {selected[index] ? (isCorrect ? "Correct" : "Review") : "Skipped"}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mb-3 flex items-center justify-between gap-2">
            <Badge className="rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
              Question {current + 1} of {mcqs.length}
            </Badge>
            {active.difficulty && (
              <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-slate-500">
                {active.difficulty}
              </span>
            )}
          </div>
          <h3 className="rounded-2xl bg-white px-4 py-4 text-lg font-black leading-7 text-slate-950 shadow-sm">
            {active.question}
          </h3>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {active.options.map((option) => {
              const optionKey = option.charAt(0).toUpperCase()
              const answerKey = active.answer.charAt(0).toUpperCase()
              const isSelected = selectedOption === option
              const isCorrect = showAnswer && optionKey === answerKey
              const isWrong = showAnswer && isSelected && optionKey !== answerKey

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelected((prev) => ({ ...prev, [current]: option }))}
                  className={`group rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition hover:-translate-y-0.5 ${
                    isCorrect
                      ? "border-emerald-400 bg-emerald-50 text-emerald-800"
                      : isWrong
                        ? "border-red-300 bg-red-50 text-red-700"
                        : isSelected
                          ? "border-blue-400 bg-blue-50 text-blue-800"
                          : "border-slate-200 bg-white text-slate-700 hover:border-blue-200"
                  }`}
                >
                  <span className="flex gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-black text-slate-600 group-hover:bg-blue-100">
                      {optionKey}
                    </span>
                    <span>{option.replace(/^[A-D][\).:-]\s*/, "")}</span>
                  </span>
                </button>
              )
            })}
          </div>

          {showAnswer && hasAnswer && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
              <p className="text-sm font-black text-emerald-700">Correct answer: {active.answer}</p>
              {active.explanation && <p className="mt-2 text-sm leading-6 text-slate-600">{active.explanation}</p>}
            </div>
          )}
          {showAnswer && !hasAnswer && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
              This response did not include a correct answer. Generate again after the strict MCQ prompt update.
            </div>
          )}

          <div className="mt-4 flex flex-wrap justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelected({})
                setRevealed({})
                setShowResult(false)
                setCurrent(0)
              }}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={current === 0}
                onClick={() => setCurrent((value) => Math.max(0, value - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={() => setRevealed((prev) => ({ ...prev, [current]: true }))}
                disabled={!hasAnswer}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Reveal answer
              </Button>
              <Button
                type="button"
                disabled={current === mcqs.length - 1}
                onClick={() => {
                  setShowResult(false)
                  setCurrent((value) => Math.min(mcqs.length - 1, value + 1))
                }}
              >
                Next
              </Button>
              {canViewResult && (
                <Button
                  type="button"
                  onClick={() => setShowResult((value) => !value)}
                  className="bg-slate-950 hover:bg-slate-800"
                >
                  {showResult ? "Hide result" : "View result"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FlashcardInterface({ result }: { result: AIResult }) {
  const cards = useMemo(() => parseFlashcards(result.content).slice(0, 18), [result.content])
  const [flipped, setFlipped] = useState<Record<number, boolean>>({})

  return (
    <div className="rounded-2xl border border-fuchsia-200 bg-white p-4 shadow-[0_18px_45px_rgba(217,70,239,0.10)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-fuchsia-600">Flip-card revision</p>
          <h2 className="text-xl font-black text-slate-950">Flashcards</h2>
        </div>
        <Button type="button" variant="outline" onClick={() => setFlipped({})}>
          Reset cards
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => (
          <button
            key={`${card.front}-${index}`}
            type="button"
            onClick={() => setFlipped((prev) => ({ ...prev, [index]: !prev[index] }))}
            className={`min-h-40 rounded-2xl border p-4 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
              flipped[index]
                ? "border-fuchsia-300 bg-gradient-to-br from-fuchsia-600 to-pink-600 text-white"
                : "border-slate-200 bg-gradient-to-br from-white to-fuchsia-50 text-slate-900"
            }`}
          >
            <p className={`text-[10px] font-black uppercase tracking-widest ${flipped[index] ? "text-white/65" : "text-fuchsia-600"}`}>
              {flipped[index] ? "Back" : "Front"}
            </p>
            <p className="mt-3 text-sm font-bold leading-6">{flipped[index] ? card.back : card.front}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

function StudyPlanInterface({ result, onDownload }: { result: AIResult; onDownload?: () => void }) {
  const sections = useMemo(() => splitSections(result.content), [result.content])

  return (
    <div className="rounded-2xl border border-cyan-200 bg-white p-4 shadow-[0_18px_45px_rgba(6,182,212,0.10)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-cyan-600">Study tracker</p>
          <h2 className="text-xl font-black text-slate-950">Your AI Study Plan</h2>
        </div>
        <Button type="button" onClick={onDownload} className="ai-export-hidden">
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>
      <div className="space-y-3">
        {sections.map((section, index) => (
          <div key={`${section.title}-${index}`} className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[140px_1fr]">
            <div className="rounded-xl bg-cyan-600 px-3 py-3 text-white">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">Step {index + 1}</p>
              <h3 className="mt-1 text-sm font-black">{section.title}</h3>
            </div>
            <div className="space-y-2">
              {section.items.map((item, itemIndex) => (
                <label key={`${item}-${itemIndex}`} className="flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-sm text-slate-700">
                  <input type="checkbox" className="mt-1" />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ImportantQuestionsInterface({ result, onDownload }: { result: AIResult; onDownload?: () => void }) {
  const sections = useMemo(() => splitSections(result.content), [result.content])

  return (
    <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-[0_18px_45px_rgba(245,158,11,0.10)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-600">Exam priority board</p>
          <h2 className="text-xl font-black text-slate-950">Important Questions</h2>
        </div>
        <Button type="button" variant="outline" onClick={onDownload} className="ai-export-hidden">
          <Download className="mr-2 h-4 w-4" />
          PDF
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {sections.map((section, index) => (
          <article key={`${section.title}-${index}`} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-amber-50 to-white p-4">
            <h3 className="text-sm font-black text-slate-950">{section.title}</h3>
            <div className="mt-3 space-y-2">
              {section.items.map((item, itemIndex) => (
                <label key={`${item}-${itemIndex}`} className="flex gap-2 rounded-xl bg-white/80 px-3 py-2 text-sm text-slate-700">
                  <input type="checkbox" className="mt-1" />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function ResultRenderer({ result, onDownload }: { result: AIResult; onDownload?: () => void }) {
  if (result.mode === "mcq") return <MCQInterface result={result} onDownload={onDownload} />
  if (result.mode === "flashcards") return <FlashcardInterface result={result} />
  if (result.mode === "study-plan") return <StudyPlanInterface result={result} onDownload={onDownload} />
  if (result.mode === "important-questions") return <ImportantQuestionsInterface result={result} onDownload={onDownload} />
  if (result.mode === "summary") return <VisualNotesSheet result={result} />
  return <PrettyResponse result={result} onDownload={onDownload} />
}

function AIResultPopup({
  result,
  onClose,
  onSave,
  onDownload,
  onCreateMore,
  saving,
  downloading,
  saveMessage,
  resultRef,
}: {
  result: AIResult
  onClose: () => void
  onSave: () => void
  onDownload: () => void
  onCreateMore: () => void
  saving: boolean
  downloading: boolean
  saveMessage: string | null
  resultRef: RefObject<HTMLDivElement | null>
}) {
  const meta = MODE_META[result.mode]

  return (
    <div className="fixed inset-x-0 bottom-0 top-[73px] z-40 bg-slate-950/45 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-7xl flex-col overflow-hidden border-x border-white/10 bg-slate-50 shadow-2xl">
        <div className={`shrink-0 bg-gradient-to-r ${meta.accent} px-4 py-3 text-white shadow-lg sm:px-6`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                <meta.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/65">
                  AI response workspace
                </p>
                <h2 className="truncate text-lg font-black sm:text-xl">{result.title}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onCreateMore}
                className="hidden h-9 border-white/25 bg-white/10 text-xs text-white hover:bg-white/20 sm:inline-flex"
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Create more
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onDownload}
                disabled={downloading}
                className="hidden h-9 border-white/25 bg-white text-xs text-slate-950 hover:bg-white/90 sm:inline-flex"
              >
                {downloading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Download className="mr-1.5 h-3.5 w-3.5" />}
                {downloading ? "Making PDF" : "Download PDF"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onSave}
                disabled={saving}
                className="hidden h-9 border-white/25 bg-white/10 text-xs text-white hover:bg-white/20 sm:inline-flex"
              >
                {saving ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />}
                {result.mode === "summary" || result.mode === "revision-sheet" ? "Publish notes" : "Save"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigator.clipboard.writeText(result.content)}
                className="hidden h-9 border-white/25 bg-white/10 text-xs text-white hover:bg-white/20 sm:inline-flex"
              >
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy
              </Button>
              <Button
                type="button"
                onClick={onClose}
                className="h-9 w-9 rounded-full bg-white/15 p-0 text-white hover:bg-white/25"
                aria-label="Close AI response"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
          {saveMessage && (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
              <span>{saveMessage}</span>
              <Link
                href={`/search?q=${encodeURIComponent(result.title)}&type=notes`}
                className="rounded-md bg-white px-2 py-1 text-[11px] font-black text-slate-950"
              >
                View in search
              </Link>
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5 lg:px-6">
          <div className="mb-3 grid gap-2 sm:hidden">
            <Button type="button" onClick={onDownload} disabled={downloading} className="bg-white text-slate-950 hover:bg-slate-100">
              {downloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
              {downloading ? "Making PDF" : "Download PDF"}
            </Button>
            <Button type="button" onClick={onCreateMore} className={`bg-gradient-to-r ${meta.accent} text-white`}>
              <Sparkles className="mr-2 h-4 w-4" />
              Create more
            </Button>
            <Button type="button" variant="outline" onClick={onSave} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
              {result.mode === "summary" || result.mode === "revision-sheet" ? "Publish to Notes" : "Save to database"}
            </Button>
          </div>
          <div ref={resultRef}>
            <ResultRenderer result={result} onDownload={onDownload} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AIStudyAssistantClient({ initialMode, initialProgram, initialCourseCode, initialQuestion }: { initialMode?: string; initialProgram?: string; initialCourseCode?: string; initialQuestion?: string }) {
  const resolvedInitial =
    initialMode && initialMode in MODE_TO_TASK ? (initialMode as OutputMode) : "exam-answer"

  const [program, setProgram] = useState(initialProgram || "")
  const [courseCode, setCourseCode] = useState(initialCourseCode || "")
  const [mode, setMode] = useState<OutputMode>(resolvedInitial)
  const [question, setQuestion] = useState(initialQuestion || "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AIResult | null>(null)
  const [showResultPopup, setShowResultPopup] = useState(false)
  const [savingResult, setSavingResult] = useState(false)
  const [downloadingResult, setDownloadingResult] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [lastPrompt, setLastPrompt] = useState("")
  const resultExportRef = useRef<HTMLDivElement>(null)

  const activeMeta = MODE_META[mode]

  const generate = useCallback(async (overridePrompt?: string) => {
    const prompt = (overridePrompt ?? question).trim()
    if (!prompt && !courseCode.trim()) {
      setError("Enter a question or course topic.")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    setSaveMessage(null)
    setLastPrompt(prompt)

    try {
      const config = MODE_TO_TASK[mode]
      const promptWithInstruction = withStaticPromptComment(mode, prompt)

      if (config.useAnswerApi) {
        const res = await fetch("/api/ai/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: promptWithInstruction,
            courseCode: courseCode.trim() || undefined,
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "AI request failed")
        setResult({
          content: data.answer,
          mode,
          title: MODE_META[mode].label,
          generatedAt: new Date().toISOString(),
        })
        setShowResultPopup(true)
        return
      }

      const res = await fetch(`/api/ai/study/${config.task}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program: program.trim() || undefined,
          courseCode: courseCode.trim() || undefined,
          topic: promptWithInstruction,
          question: promptWithInstruction,
          content: promptWithInstruction,
          paperText: mode === "paper-solve" ? promptWithInstruction : undefined,
          pdfText: mode === "revision-sheet" ? promptWithInstruction : undefined,
          language: mode === "translate" ? "Hindi" : "English",
          tone: "exam-focused",
          count: MODE_META[mode].count || 12,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "AI request failed")
      setResult({
        content: typeof data.content === "string" ? data.content : JSON.stringify(data, null, 2),
        mode,
        title: data.title || MODE_META[mode].label,
        generatedAt: new Date().toISOString(),
      })
      setShowResultPopup(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }, [courseCode, mode, program, question])

  const createCurrentDesignedPdf = useCallback(async () => {
    if (!result) throw new Error("No AI response available.")
    return createDesignedPdfBlob(result.title, resultExportRef.current, result.content)
  }, [result])

  const downloadCurrentPdf = useCallback(async () => {
    if (!result) return
    setDownloadingResult(true)
    setSaveMessage(null)
    try {
      const blob = await createCurrentDesignedPdf()
      saveBlob(blob, pdfFilename(result.title))
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Could not create the designed PDF.")
    } finally {
      setDownloadingResult(false)
    }
  }, [createCurrentDesignedPdf, result])

  const saveGeneratedContent = useCallback(async () => {
    if (!result) return
    setSavingResult(true)
    setSaveMessage(null)
    try {
      setSaveMessage("Creating designed PDF from the AI response...")
      const pdfBlob = await createCurrentDesignedPdf()
      setSaveMessage("Uploading designed PDF...")
      const uploadedPdf = await uploadPdfBlob(pdfBlob, result.title)

      const response = await fetch("/api/ai/generated-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: result.mode,
          title: result.title,
          prompt: lastPrompt,
          content: result.content,
          structured: getStructuredResult(result),
          programme: program.trim() || undefined,
          courseCode: courseCode.trim() || undefined,
          pdfFileUrl: uploadedPdf.fileUrl,
          pdfThumbnailUrl: uploadedPdf.thumbnailUrl || undefined,
          tags: ["ai-generated", result.mode, courseCode.trim(), program.trim()].filter(Boolean),
          publishToNotes: result.mode === "summary" || result.mode === "revision-sheet",
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Unable to save AI content.")
      setSaveMessage(
        data.material
          ? "Designed PDF saved and published to Notes. It can now appear in Notes and Search."
          : "Designed PDF saved to database successfully."
      )
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Unable to save AI content.")
    } finally {
      setSavingResult(false)
    }
  }, [courseCode, createCurrentDesignedPdf, lastPrompt, program, result])

  const createMoreContent = useCallback(() => {
    if (!result) return
    const basePrompt = lastPrompt || question || result.title
    const morePrompt = `${basePrompt}

Create more ${MODE_META[result.mode].label} for the same topic. Do not repeat the previous response. Keep the same output format.`
    setQuestion(morePrompt)
    void generate(morePrompt)
  }, [generate, lastPrompt, question, result])

  return (
    <>
      <section className="border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,#eef2ff,white_35%,#f8fafc)]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-10">
          <div className="flex flex-col justify-center">
            <Badge className="w-max rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-50">
              AI Study Center
            </Badge>
            <h1 className="mt-4 max-w-xl text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">
              AI answers that turn into study tools.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Choose a format and the response becomes interactive: quizzes, flashcards, revision sheets, study plans,
              solved-paper layouts, and visual study notes.
            </p>

            <div className="mt-3 grid grid-cols-3 gap-1 sm:max-w-xl">
              {QUICK_TOOLS.map((tool) => {
                const meta = MODE_META[tool.mode]
                return (
                  <button
                    key={tool.label}
                    type="button"
                    onClick={() => setMode(tool.mode)}
                    className={`group relative flex items-center justify-start gap-1 overflow-hidden rounded-xl border p-1 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                      mode === tool.mode
                        ? "border-blue-300 bg-white shadow-md"
                        : "border-slate-200 bg-white/70 hover:border-blue-200"
                    }`}
                  >
                    <span className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${meta.accent} text-white`}>
                      <meta.icon className="h-4 w-4" />
                    </span>
                    <span className="block text-xs font-black text-slate-800">{tool.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.08)] sm:p-5">
            <div className="flex items-center gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${activeMeta.accent} text-white`}>
                <activeMeta.icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-black text-slate-950">{activeMeta.label}</h2>
                <p className="text-xs text-slate-500">{activeMeta.helper}</p>
              </div>
            </div>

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
                    <option value="doubt">Doubt solver</option>
                    <option value="summary">Visual notes</option>
                    <option value="mcq">Animated MCQs</option>
                    <option value="flashcards">Flashcards</option>
                    <option value="important-questions">Important questions</option>
                    <option value="study-plan">Study plan</option>
                    <option value="paper-solve">Solve paper</option>
                    <option value="translate">Translate</option>
                    <option value="revision-sheet">Revision sheet</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-1.5">
                <label htmlFor="question" className="text-xs font-semibold text-slate-600">
                  Your question, topic, notes, or paper text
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
                  onClick={() => generate()}
                  disabled={loading}
                  className={`h-10 rounded-md bg-gradient-to-r ${activeMeta.accent} text-white shadow-lg hover:opacity-95`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      Create {activeMeta.label}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>

              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            </div>
          </div>
        </div>
      </section>

      {result && showResultPopup && (
        <AIResultPopup
          result={result}
          onClose={() => setShowResultPopup(false)}
          onSave={saveGeneratedContent}
          onDownload={downloadCurrentPdf}
          onCreateMore={createMoreContent}
          saving={savingResult}
          downloading={downloadingResult}
          saveMessage={saveMessage}
          resultRef={resultExportRef}
        />
      )}

      {result && !showResultPopup && (
        <section className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <p className="text-sm font-black text-slate-950">AI response is hidden</p>
              <p className="mt-0.5 text-xs text-slate-500">Open it again in the full-screen workspace.</p>
            </div>
            <Button type="button" onClick={() => setShowResultPopup(true)} className={`bg-gradient-to-r ${MODE_META[result.mode].accent} text-white`}>
              Show response
            </Button>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-950 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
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
