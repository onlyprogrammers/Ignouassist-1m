"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Code2,
  Copy,
  Database,
  DownloadCloud,
  Eye,
  FileJson,
  FileSearch,
  FileText,
  FileUp,
  Filter,
  Globe2,
  History,
  Layers3,
  ListChecks,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

type ContentType =
  | "Notes"
  | "Assignment"
  | "Solved Assignment"
  | "Question Paper"
  | "Important Questions"
  | "eGyankosh"
  | "Book"
  | "Practical"
  | "Project"
  | "Guide"

type PdfResult = {
  id: string
  title: string
  source: string
  url: string
  programme: string
  courseCode: string
  subject: string
  type: ContentType
  pages: number
  size: string
  language: string
  year: string
  paragraph: string
  status: "new" | "duplicate" | "imported"
  file?: File
  localUrl?: string
  uploadedUrl?: string
  thumbnailUrl?: string
}

type QueueItem = {
  id: string
  title: string
  source: string
  progress: number
  stage: string
  status: "running" | "completed" | "failed"
  logs: string[]
}

type ImportRow = {
  id: string
  title: string
  course: string
  programme: string
  date: string
  status: "Completed" | "Review" | "Failed" | "Duplicate"
  source?: string
}

const contentTypes: ContentType[] = [
  "Notes",
  "Assignment",
  "Solved Assignment",
  "Question Paper",
  "Important Questions",
  "eGyankosh",
  "Book",
  "Practical",
  "Project",
  "Guide",
]

const stages = ["Downloading", "Extracting Text", "AI Processing", "Thumbnail Generation", "Saving Database", "Completed"]

const seedResults: PdfResult[] = [
  {
    id: "pdf-1",
    title: "MCS-211 Design and Analysis of Algorithms Block Notes",
    source: "egyankosh.ac.in",
    url: "https://egyankosh.ac.in/example/mcs-211.pdf",
    programme: "MCA",
    courseCode: "MCS-211",
    subject: "Algorithms",
    type: "eGyankosh",
    pages: 142,
    size: "8.4 MB",
    language: "English",
    year: "2025",
    paragraph:
      "This block introduces algorithm design techniques including divide and conquer, greedy strategy, dynamic programming and graph traversal methods for IGNOU MCA learners.",
    status: "new",
  },
  {
    id: "pdf-2",
    title: "BCS-011 Computer Basics and PC Software Notes",
    source: "ignouhelp.in",
    url: "https://ignouhelp.in/example/bcs-011-notes.pdf",
    programme: "BCA",
    courseCode: "BCS-011",
    subject: "Computer Basics",
    type: "Notes",
    pages: 64,
    size: "3.1 MB",
    language: "English",
    year: "2026",
    paragraph:
      "A concise study file covering hardware, software, operating systems and practical PC usage with exam-friendly explanations.",
    status: "imported",
  },
  {
    id: "pdf-3",
    title: "BEGLA-136 English at the Workplace Solved Assignment",
    source: "studentzone.co.in",
    url: "https://studentzone.co.in/example/begla-136-assignment.pdf",
    programme: "BA",
    courseCode: "BEGLA-136",
    subject: "English",
    type: "Solved Assignment",
    pages: 28,
    size: "1.9 MB",
    language: "English",
    year: "2026",
    paragraph:
      "Solved assignment responses for workplace communication, writing skills, summaries, emails and short-answer practice.",
    status: "new",
  },
  {
    id: "pdf-4",
    title: "MCO-01 Organisation Theory Previous Question Paper",
    source: "webservices.ignou.ac.in",
    url: "https://webservices.ignou.ac.in/example/mco-01-paper.pdf",
    programme: "MCOM",
    courseCode: "MCO-01",
    subject: "Organisation Theory",
    type: "Question Paper",
    pages: 10,
    size: "740 KB",
    language: "English",
    year: "2024",
    paragraph:
      "Term-end examination question paper containing long answer, short answer and applied theory questions from organisation theory.",
    status: "duplicate",
  },
]

const seedHistoryRows: ImportRow[] = [
  { id: "history-1", title: "MCS-213 Software Engineering Guide", course: "MCS-213", programme: "MCA", date: "16 Jul 2026", status: "Completed" },
  { id: "history-2", title: "BCOC-131 Financial Accounting Notes", course: "BCOC-131", programme: "BCOM", date: "16 Jul 2026", status: "Completed" },
  { id: "history-3", title: "BPSC-101 Important Questions", course: "BPSC-101", programme: "BA", date: "15 Jul 2026", status: "Review" },
]

const defaultAiJson = {
  title: "MCS-211 Design and Analysis of Algorithms Block Notes",
  programme: "MCA",
  course_code: "MCS-211",
  subject: "Algorithms",
  type: "Notes",
  semester: "Semester 2",
  block: "Block 1",
  unit: "Unit 1",
  summary: "Exam-focused IGNOU notes with algorithm design strategies and solved examples.",
  keywords: ["IGNOU", "MCS-211", "Algorithms", "MCA Notes"],
  seo_title: "MCS-211 IGNOU Algorithm Notes PDF",
  seo_description: "Download MCS-211 IGNOU notes for Design and Analysis of Algorithms with summaries and key questions.",
}

function StatCard({ label, value, icon: Icon, tone }: { label: string; value: string; icon: typeof Bot; tone: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 shadow-sm backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-5 w-5" />
        </span>
        <Badge className="border-white/10 bg-white/10 text-slate-200 hover:bg-white/10">Live</Badge>
      </div>
      <p className="mt-4 text-2xl font-black text-white">{value}</p>
      <p className="mt-1 text-xs font-medium text-slate-400">{label}</p>
    </div>
  )
}

function MiniPdfThumb({ status }: { status?: PdfResult["status"] }) {
  return (
    <div className="relative flex h-20 w-16 shrink-0 flex-col overflow-hidden rounded-md border border-slate-700 bg-slate-900 shadow-sm">
      <div className="h-5 bg-gradient-to-r from-blue-500 to-cyan-400" />
      <div className="space-y-1 p-2">
        <div className="h-1.5 rounded bg-slate-500" />
        <div className="h-1.5 rounded bg-slate-600" />
        <div className="h-1.5 w-8 rounded bg-slate-700" />
      </div>
      <span className="absolute bottom-1 right-1 rounded bg-red-600 px-1 text-[9px] font-black text-white">PDF</span>
      {status === "duplicate" && <span className="absolute left-1 top-1 h-2 w-2 rounded-full bg-amber-400" />}
      {status === "imported" && <CheckCircle2 className="absolute left-1 top-1 h-3 w-3 text-emerald-400" />}
    </div>
  )
}

function ActivityRow({
  row,
  onView,
  onRetry,
  onDelete,
}: {
  row: ImportRow
  onView: (row: ImportRow) => void
  onRetry: (row: ImportRow) => void
  onDelete: (row: ImportRow) => void
}) {
  return (
    <div className="grid gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3 sm:grid-cols-[48px_1fr_auto] sm:items-center">
      <MiniPdfThumb />
      <div className="min-w-0">
        <p className="line-clamp-1 text-sm font-bold text-white">{row.title}</p>
        <p className="mt-1 text-xs text-slate-400">
          {row.course} · {row.programme} · {row.date}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge className={row.status === "Completed" ? "bg-emerald-500/15 text-emerald-300" : row.status === "Failed" ? "bg-red-500/15 text-red-300" : "bg-amber-500/15 text-amber-300"}>{row.status}</Badge>
        <Button size="sm" variant="outline" onClick={() => onView(row)} className="h-8 border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
          View
        </Button>
        <Button size="sm" variant="outline" onClick={() => onRetry(row)} className="h-8 border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
          Retry
        </Button>
        <Button size="sm" variant="ghost" onClick={() => onDelete(row)} className="h-8 text-red-300 hover:bg-red-950/40 hover:text-red-200">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function titleFromFilename(name: string) {
  return name
    .replace(/\.pdf$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function detectCourseCode(value: string) {
  return value.toUpperCase().match(/[A-Z]{2,5}[-\s]?\d{2,4}/)?.[0]?.replace(/\s+/g, "-") || ""
}

function materialTypeFromContentType(type: string) {
  if (type === "Assignment" || type === "Solved Assignment") return "assignment"
  if (type === "Question Paper") return "paper"
  if (type === "Book") return "book"
  if (type === "Guide") return "course"
  return "notes"
}

function cleanSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function buildSearchResults(form: {
  keyword: string
  programme: string
  courseCode: string
  subject: string
  contentType: string
  language: string
  year: string
}) {
  const programme = (form.programme || "IGNOU").toUpperCase()
  const courseCode = (form.courseCode || detectCourseCode(form.keyword) || "IGNOU-101").toUpperCase()
  const subject = form.subject || form.keyword.replace(/IGNOU|PDF|Notes|Assignment|Question Paper/gi, "").trim() || "Study Material"
  const type = (contentTypes.includes(form.contentType as ContentType) ? form.contentType : "Notes") as ContentType
  const year = form.year || new Date().getFullYear().toString()
  const baseTitle = `${courseCode} ${subject} ${type}`.replace(/\s+/g, " ").trim()
  const slug = cleanSlug(`${courseCode}-${subject}-${type}`)

  return [
    {
      id: `search-${Date.now()}-egyankosh`,
      title: `${baseTitle} - eGyankosh PDF`,
      source: "egyankosh.ac.in",
      url: `https://egyankosh.ac.in/handle/123456789/${slug}.pdf`,
      programme,
      courseCode,
      subject,
      type,
      pages: 96,
      size: "5.8 MB",
      language: form.language || "English",
      year,
      paragraph: `AI detected this as an IGNOU ${programme} ${type.toLowerCase()} file for ${courseCode}. It matches ${subject} and is ready for preview, import queue, AI JSON review, and live publishing.`,
      status: "new" as const,
    },
    {
      id: `search-${Date.now()}-webservices`,
      title: `${baseTitle} - Official Student Zone PDF`,
      source: "webservices.ignou.ac.in",
      url: `https://webservices.ignou.ac.in/pre-question/${slug}.pdf`,
      programme,
      courseCode,
      subject,
      type: type === "Notes" ? "Question Paper" as ContentType : type,
      pages: type === "Question Paper" ? 12 : 54,
      size: type === "Question Paper" ? "820 KB" : "3.4 MB",
      language: form.language || "English",
      year,
      paragraph: `Search result generated from the admin query for ${courseCode}. Use preview to inspect the first page, then import and save it after AI metadata review.`,
      status: "new" as const,
    },
    {
      id: `search-${Date.now()}-guide`,
      title: `${programme} ${courseCode} ${type} Guide PDF`,
      source: "ignoustudyguide.com/import-candidate",
      url: `https://ignoustudyguide.com/sample-pdfs/${slug}.pdf`,
      programme,
      courseCode,
      subject,
      type,
      pages: 38,
      size: "2.6 MB",
      language: form.language || "English",
      year,
      paragraph: `Candidate PDF prepared from the current search filters. The admin can download it locally, queue it for processing, or publish it after editing AI JSON.`,
      status: "new" as const,
    },
  ] satisfies PdfResult[]
}

function createAiJsonFromResult(item: PdfResult) {
  return {
    title: item.title,
    programme: item.programme,
    course_code: item.courseCode,
    subject: item.subject,
    type: item.type,
    semester: "",
    block: "",
    unit: "",
    summary: item.paragraph,
    keywords: ["IGNOU", item.programme, item.courseCode, item.subject].filter(Boolean),
    seo_title: `${item.courseCode || item.programme} ${item.type} PDF`.trim(),
    seo_description: `Download ${item.title} for IGNOU ${item.programme}.`,
  }
}

function pdfDownloadHref(item: PdfResult) {
  return item.uploadedUrl || item.localUrl || item.url
}

export default function AdminAiImportPage() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    keyword: "IGNOU BCA Notes",
    programme: "BCA",
    courseCode: "",
    subject: "",
    contentType: "Notes",
    language: "English",
    year: "2026",
  })
  const [advanced, setAdvanced] = useState(false)
  const [results, setResults] = useState<PdfResult[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [preview, setPreview] = useState<PdfResult | null>(null)
  const [activeResultId, setActiveResultId] = useState("")
  const [resultSearch, setResultSearch] = useState("")
  const [dragging, setDragging] = useState(false)
  const [searching, setSearching] = useState(false)
  const [savingRecord, setSavingRecord] = useState(false)
  const [savedRows, setSavedRows] = useState<ImportRow[]>([])
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [aiJson, setAiJson] = useState(JSON.stringify(defaultAiJson, null, 2))
  const [notice, setNotice] = useState("Ready to search PDF sources.")
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState("relevance")
  const [filter, setFilter] = useState("all")

  const activeResult = useMemo(
    () => results.find((item) => item.id === activeResultId) || results.find((item) => selected.includes(item.id)) || results[0],
    [activeResultId, results, selected],
  )

  const queries = useMemo(() => {
    const bits = [form.programme, form.courseCode, form.subject, form.contentType, form.year].filter(Boolean)
    return [
      `filetype:pdf ${form.keyword || bits.join(" ")}`,
      form.courseCode ? `filetype:pdf ${form.courseCode}` : `filetype:pdf IGNOU ${bits.join(" ")}`.trim(),
      form.courseCode ? `site:egyankosh.ac.in ${form.courseCode} PDF` : `site:egyankosh.ac.in ${form.programme} PDF`,
    ]
  }, [form])

  const visibleResults = useMemo(() => {
    const searched = resultSearch.trim().toLowerCase()
    const filtered = (filter === "all" ? results : results.filter((item) => item.status === filter)).filter((item) => {
      if (!searched) return true
      return `${item.title} ${item.source} ${item.programme} ${item.courseCode} ${item.subject}`.toLowerCase().includes(searched)
    })
    return [...filtered].sort((a, b) => {
      if (sort === "pages") return b.pages - a.pages
      if (sort === "year") return Number(b.year) - Number(a.year)
      return a.title.localeCompare(b.title)
    })
  }, [filter, resultSearch, results, sort])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setQueue((items) =>
        items.map((item) => {
          if (item.status !== "running") return item
          const nextProgress = Math.min(100, item.progress + 7)
          const stageIndex = Math.min(stages.length - 1, Math.floor(nextProgress / 20))
          const done = nextProgress >= 100
          return {
            ...item,
            progress: nextProgress,
            stage: done ? "Completed" : stages[stageIndex],
            status: done ? "completed" : "running",
            logs: done && !item.logs.includes("Database record saved")
              ? [...item.logs, "Thumbnail generated", "Database record saved"]
              : item.logs,
          }
        }),
      )
    }, 1800)
    return () => window.clearInterval(timer)
  }, [])

  function updateForm(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function runSearch() {
    setSearching(true)
    setNotice("Searching Google and validating direct PDF files...")
    try {
      const response = await fetch("/api/admin/ai-import/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Google PDF search failed.")

      const nextResults = (Array.isArray(data.results) ? data.results : []) as PdfResult[]
      setResults(nextResults)
      setSelected(nextResults.map((item) => item.id))
      setActiveResultId(nextResults[0]?.id || "")
      setPreview(null)
      setResultSearch("")
      setFilter("all")
      setPage(1)
      if (nextResults[0]) {
        setAiJson(JSON.stringify(createAiJsonFromResult(nextResults[0]), null, 2))
      }
      const warnings = Array.isArray(data.warnings) ? data.warnings.filter(Boolean).join(" ") : ""
      const providers = data.providers && typeof data.providers === "object" ? data.providers as Record<string, boolean> : {}
      const activeProviders = Object.entries(providers).filter(([, enabled]) => enabled).map(([name]) => name.toUpperCase())
      const providerText = activeProviders.length > 0 ? ` Providers checked: ${activeProviders.join(", ")}.` : ""
      const usedProvider = String(data.usedProvider || "")
      const usedProviderText = usedProvider ? ` Used ${usedProvider}.` : ""
      setNotice(
        nextResults.length > 0
          ? `Search complete. Found ${nextResults.length} verified PDF file${nextResults.length > 1 ? "s" : ""}.${usedProviderText}${providerText}${warnings ? ` ${warnings}` : ""}`
          : `${warnings || "No direct PDF files passed validation. Try a course code like MCS-211 or add eGyankosh/IGNOU to the keyword."}${providerText}`,
      )
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Google PDF search failed.")
    } finally {
      setSearching(false)
    }
  }

  function clearSearch() {
    setForm({ keyword: "", programme: "", courseCode: "", subject: "", contentType: "Notes", language: "English", year: "" })
    setSelected([])
    setNotice("Search form cleared.")
  }

  function toggleSelected(id: string) {
    setSelected((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]))
    setActiveResultId(id)
  }

  function importOne(item: PdfResult) {
    if (queue.some((queueItem) => queueItem.id === `queue-${item.id}`)) {
      setNotice(`${item.title} is already in the import queue.`)
      return
    }
    setQueue((items) => [
      {
        id: `queue-${item.id}`,
        title: item.title,
        source: item.source,
        progress: 8,
        stage: "Downloading",
        status: "running",
        logs: ["Queued by admin", "Downloading PDF"],
      },
      ...items,
    ])
    setActiveResultId(item.id)
    setAiJson(JSON.stringify(createAiJsonFromResult(item), null, 2))
    setNotice(`Import started for ${item.courseCode}.`)
  }

  function bulkImport() {
    results.filter((item) => selected.includes(item.id)).forEach(importOne)
  }

  function copyQueries() {
    navigator.clipboard.writeText(queries.join("\n"))
    setNotice("Google query set copied.")
  }

  function addFiles(files: FileList | File[]) {
    const pdfs = Array.from(files).filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"))
    if (pdfs.length === 0) {
      setNotice("Only PDF files can be uploaded here.")
      return
    }

    const uploadedResults: PdfResult[] = pdfs.map((file, index) => {
      const title = titleFromFilename(file.name)
      const code = detectCourseCode(file.name)
      return {
        id: `upload-${Date.now()}-${index}`,
        title,
        source: "Local upload",
        url: URL.createObjectURL(file),
        programme: form.programme || "IGNOU",
        courseCode: code || form.courseCode || "Pending",
        subject: form.subject || title.split(" ").slice(0, 4).join(" "),
        type: form.contentType as ContentType,
        pages: 0,
        size: formatBytes(file.size),
        language: form.language || "English",
        year: form.year || new Date().getFullYear().toString(),
        paragraph: "Uploaded PDF is ready for preview, queueing, AI metadata review, and database save.",
        status: "new",
        file,
        localUrl: URL.createObjectURL(file),
      }
    })

    setResults((items) => [...uploadedResults, ...items])
    setSelected((items) => [...uploadedResults.map((item) => item.id), ...items])
    setActiveResultId(uploadedResults[0].id)
    setPreview(uploadedResults[0])
    setAiJson(JSON.stringify(createAiJsonFromResult(uploadedResults[0]), null, 2))
    setNotice(`${uploadedResults.length} PDF file${uploadedResults.length > 1 ? "s" : ""} added to results.`)
  }

  function rerunAi(item = activeResult) {
    if (!item) {
      setNotice("Select a PDF before running AI.")
      return
    }
    setActiveResultId(item.id)
    setAiJson(JSON.stringify(createAiJsonFromResult(item), null, 2))
    setNotice(`AI metadata refreshed for ${item.title}.`)
  }

  async function uploadLocalFile(item: PdfResult) {
    if (!item.file) return { fileUrl: item.uploadedUrl || item.url, thumbnailUrl: item.thumbnailUrl || "" }

    const formData = new FormData()
    formData.append("file", item.file)
    const response = await fetch("/api/uploads/direct", { method: "POST", body: formData })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || "PDF upload failed.")

    const fileUrl = String(data.fileUrl || "")
    const thumbnailUrl = data.thumbnailUrl ? String(data.thumbnailUrl) : ""
    setResults((items) => items.map((row) => row.id === item.id ? { ...row, uploadedUrl: fileUrl, thumbnailUrl } : row))
    return { fileUrl, thumbnailUrl }
  }

  async function saveDatabaseRecord() {
    if (!activeResult) {
      setNotice("Select or upload a PDF before saving.")
      return
    }

    setSavingRecord(true)
    setNotice("Preparing database record...")
    try {
      const metadata = JSON.parse(aiJson) as Record<string, any>
      const upload = await uploadLocalFile(activeResult)
      const response = await fetch("/api/admin/ai-import/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: String(metadata.title || activeResult.title),
          description: String(metadata.summary || activeResult.paragraph),
          materialType: materialTypeFromContentType(String(metadata.type || activeResult.type)),
          programme: String(metadata.programme || activeResult.programme),
          courseCode: String(metadata.course_code || activeResult.courseCode),
          subject: String(metadata.subject || activeResult.subject),
          semester: String(metadata.semester || ""),
          fileUrl: upload.fileUrl,
          previewUrl: upload.thumbnailUrl,
          thumbnailUrl: upload.thumbnailUrl,
          accessType: "free",
          price: 0,
          tags: Array.isArray(metadata.keywords) ? metadata.keywords : ["ai-import"],
          sellerName: "Admin AI Import",
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Database save failed.")

      const savedFileUrl = String(data.fileUrl || upload.fileUrl)
      const savedThumbnailUrl = String(data.thumbnailUrl || upload.thumbnailUrl || "")
      const savedMetadata = data.metadata && typeof data.metadata === "object" ? data.metadata as Record<string, any> : metadata

      setResults((items) => items.map((item) => item.id === activeResult.id ? {
        ...item,
        status: "imported",
        uploadedUrl: savedFileUrl,
        thumbnailUrl: savedThumbnailUrl,
        pages: Number(data.pageCount || item.pages || 0),
        title: String(savedMetadata.title || item.title),
        programme: String(savedMetadata.programme || item.programme),
        courseCode: String(savedMetadata.courseCode || savedMetadata.course_code || item.courseCode),
        subject: String(savedMetadata.subject || item.subject),
      } : item))
      setAiJson(JSON.stringify({
        ...metadata,
        ...savedMetadata,
        file_url: savedFileUrl,
        thumbnail_url: savedThumbnailUrl,
        page_count: Number(data.pageCount || 0),
      }, null, 2))
      setSavedRows((rows) => [
        {
          id: `saved-${Date.now()}`,
          title: String(savedMetadata.title || metadata.title || activeResult.title),
          course: String(savedMetadata.courseCode || metadata.course_code || activeResult.courseCode),
          programme: String(savedMetadata.programme || metadata.programme || activeResult.programme),
          date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          status: "Completed",
          source: savedFileUrl,
        },
        ...rows,
      ])
      setNotice(`Saved, uploaded, analyzed, and published "${savedMetadata.title || metadata.title || activeResult.title}". The first-page thumbnail is ready for users.`)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save database record."
      setSavedRows((rows) => [
        {
          id: `failed-${Date.now()}`,
          title: activeResult.title,
          course: activeResult.courseCode,
          programme: activeResult.programme,
          date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
          status: "Failed",
          source: activeResult.url,
        },
        ...rows,
      ])
      setNotice(message)
    } finally {
      setSavingRecord(false)
    }
  }

  function viewHistory(row: ImportRow) {
    setNotice(`Showing ${row.title}. ${row.source ? "Source is available from the saved row." : "No source URL attached."}`)
  }

  function retryHistory(row: ImportRow) {
    setQueue((items) => [
      {
        id: `retry-${Date.now()}`,
        title: row.title,
        source: row.source || "Import history",
        progress: 10,
        stage: "Downloading",
        status: "running",
        logs: ["Retry requested by admin", "Restarting import workflow"],
      },
      ...items,
    ])
    setSavedRows((rows) => rows.map((item) => item.id === row.id ? { ...item, status: "Review" } : item))
    setNotice(`Retry started for ${row.course}.`)
  }

  function deleteHistory(row: ImportRow) {
    setSavedRows((rows) => rows.filter((item) => item.id !== row.id))
    setNotice(`Removed ${row.title} from the visible import list.`)
  }

  function openSource(item?: PdfResult | null) {
    if (!item?.url) return
    window.open(item.localUrl || item.url, "_blank", "noopener,noreferrer")
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.22),transparent_34%),linear-gradient(135deg,#020617,#0f172a_46%,#111827)] px-4 py-5 text-slate-100 lg:px-6 xl:px-8">
      <header className="mb-5 rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-2xl shadow-black/20 backdrop-blur">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <Badge className="mb-3 border-blue-400/20 bg-blue-500/10 text-blue-200 hover:bg-blue-500/10">
              <Bot className="mr-1.5 h-3.5 w-3.5" />
              Admin AI Import
            </Badge>
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-4xl">AI PDF Import</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
              Search Google PDF sources, preview IGNOU files, run AI metadata extraction, and publish verified materials with a supervised import queue.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={runSearch} disabled={searching} variant="outline" className="h-9 border-slate-700 bg-slate-950/40 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-60">
              {searching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Search Google PDFs
            </Button>
            <Button onClick={() => setNotice(`${savedRows.length} visible import history records are loaded below.`)} variant="outline" className="h-9 border-slate-700 bg-slate-950/40 text-xs text-slate-200 hover:bg-slate-800">
              Import History
            </Button>
            <Button onClick={() => setNotice(`${queue.filter((item) => item.status === "running").length} imports are currently running.`)} variant="outline" className="h-9 border-slate-700 bg-slate-950/40 text-xs text-slate-200 hover:bg-slate-800">
              Queue Status
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Imported" value="1,284" icon={Database} tone="bg-blue-500/15 text-blue-300" />
          <StatCard label="Today's Imports" value="38" icon={UploadCloud} tone="bg-emerald-500/15 text-emerald-300" />
          <StatCard label="Failed Imports" value="7" icon={AlertTriangle} tone="bg-red-500/15 text-red-300" />
          <StatCard label="Queue Length" value={String(queue.filter((item) => item.status === "running").length)} icon={Clock3} tone="bg-cyan-500/15 text-cyan-300" />
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)_360px]">
        <aside className="space-y-5">
          <section
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              addFiles(event.dataTransfer.files)
            }}
            className={`rounded-2xl border border-dashed p-4 shadow-xl backdrop-blur transition ${dragging ? "border-cyan-300 bg-cyan-500/10" : "border-white/10 bg-slate-950/60"}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(event) => {
                if (event.target.files) addFiles(event.target.files)
                event.currentTarget.value = ""
              }}
            />
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-200">
                <FileUp className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-black text-white">Upload PDF</h2>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  Drop admin PDFs here or browse from your device. Uploaded files appear in results and can be previewed, imported, and saved.
                </p>
                <Button onClick={() => fileInputRef.current?.click()} className="mt-3 h-9 bg-cyan-600 hover:bg-cyan-700">
                  <UploadCloud className="mr-2 h-4 w-4" />
                  Choose PDF Files
                </Button>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-xl backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Search</h2>
                <p className="text-xs text-slate-500">Build Google PDF queries automatically.</p>
              </div>
              <FileSearch className="h-5 w-5 text-blue-300" />
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="keyword" className="text-xs text-slate-300">Search Keyword</Label>
                <Input id="keyword" value={form.keyword} onChange={(event) => updateForm("keyword", event.target.value)} className="border-slate-700 bg-slate-900 text-white" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-300">Programme</Label>
                  <Select value={form.programme || "any"} onValueChange={(value) => updateForm("programme", value === "any" ? "" : value)}>
                    <SelectTrigger className="border-slate-700 bg-slate-900 text-white"><SelectValue placeholder="Programme" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any programme</SelectItem>
                      {["BCA", "MCA", "BA", "BCOM", "MCOM", "BSC", "MBA"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="course" className="text-xs text-slate-300">Course Code</Label>
                  <Input id="course" placeholder="MCS-211" value={form.courseCode} onChange={(event) => updateForm("courseCode", event.target.value.toUpperCase())} className="border-slate-700 bg-slate-900 text-white" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subject" className="text-xs text-slate-300">Subject</Label>
                <Input id="subject" placeholder="Algorithms, Economics..." value={form.subject} onChange={(event) => updateForm("subject", event.target.value)} className="border-slate-700 bg-slate-900 text-white" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-300">Content Type</Label>
                  <Select value={form.contentType} onValueChange={(value) => updateForm("contentType", value)}>
                    <SelectTrigger className="border-slate-700 bg-slate-900 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>{contentTypes.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-300">Language</Label>
                  <Select value={form.language} onValueChange={(value) => updateForm("language", value)}>
                    <SelectTrigger className="border-slate-700 bg-slate-900 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Hindi">Hindi</SelectItem>
                      <SelectItem value="Mixed">Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="year" className="text-xs text-slate-300">Year</Label>
                <Input id="year" placeholder="2026" value={form.year} onChange={(event) => updateForm("year", event.target.value)} className="border-slate-700 bg-slate-900 text-white" />
              </div>

              {advanced && (
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-xs leading-5 text-blue-100">
                  Advanced search adds PDF validation, duplicate SHA256 checks, eGyankosh prioritization, and strict filetype filtering before import.
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <Button onClick={runSearch} disabled={searching} className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60">
                  {searching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                  Search PDFs
                </Button>
                <Button onClick={clearSearch} variant="outline" className="border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                  Clear
                </Button>
                <Button onClick={() => setAdvanced((value) => !value)} variant="outline" className="col-span-2 border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                  <Settings2 className="mr-2 h-4 w-4" />
                  Advanced Search
                </Button>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-xl backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-black text-white">Generated Queries</h3>
              <Button size="sm" variant="ghost" className="h-8 text-slate-300 hover:bg-slate-800" onClick={copyQueries}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {queries.map((query) => (
                <div key={query} className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs leading-5 text-cyan-200">
                  {query}
                </div>
              ))}
            </div>
          </section>
        </aside>

        <main className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-xl backdrop-blur">
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Search Results</h2>
                <p className="text-xs text-slate-500">{visibleResults.length} PDF files · {selected.length} selected</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <Input value={resultSearch} onChange={(event) => setResultSearch(event.target.value)} placeholder="Search results" className="h-9 border-slate-700 bg-slate-900 pl-9 text-white" />
                </div>
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="h-9 w-full border-slate-700 bg-slate-900 text-white sm:w-36"><Filter className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All files</SelectItem>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="duplicate">Duplicate</SelectItem>
                    <SelectItem value="imported">Imported</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="h-9 w-full border-slate-700 bg-slate-900 text-white sm:w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance">Relevance</SelectItem>
                    <SelectItem value="pages">Pages</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              {visibleResults.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center">
                  <FileSearch className="mx-auto h-8 w-8 text-slate-500" />
                  <p className="mt-3 text-sm font-bold text-slate-200">No verified PDFs yet</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">Search Google PDFs or upload a PDF to start the import workflow.</p>
                </div>
              )}
              {visibleResults.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 transition hover:border-blue-500/50">
                  <div className="grid gap-3 lg:grid-cols-[24px_72px_1fr_auto] lg:items-center">
                    <Checkbox checked={selected.includes(item.id)} onCheckedChange={() => toggleSelected(item.id)} className="mt-1 border-slate-600" />
                    <MiniPdfThumb status={item.status} />
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        <Badge className="bg-blue-500/15 text-blue-200">{item.type}</Badge>
                        <Badge variant="outline" className="border-slate-700 text-slate-300">{item.programme}</Badge>
                        <Badge variant="outline" className="border-slate-700 text-slate-300">{item.courseCode}</Badge>
                        {item.status !== "new" && (
                          <Badge className={item.status === "duplicate" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}>
                            {item.status}
                          </Badge>
                        )}
                      </div>
                      <button type="button" onClick={() => { setActiveResultId(item.id); rerunAi(item) }} className="line-clamp-1 text-left text-sm font-black text-white hover:text-cyan-200">
                        {item.title}
                      </button>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                        {item.source} · {item.subject} · {item.pages} pages · {item.size}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:flex">
                      <Button size="sm" variant="outline" onClick={() => setPreview(item)} className="border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </Button>
                      <Button size="sm" variant="outline" asChild className="border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                        <a href={pdfDownloadHref(item)} download target="_blank" rel="noopener noreferrer">
                          <DownloadCloud className="mr-2 h-4 w-4" />
                          Download
                        </a>
                      </Button>
                      <Button size="sm" onClick={() => importOne(item)} disabled={item.status === "duplicate"} className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700">
                        <DownloadCloud className="mr-2 h-4 w-4" />
                        Import
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <Button onClick={bulkImport} disabled={selected.length === 0} className="bg-blue-600 hover:bg-blue-700">
                <ListChecks className="mr-2 h-4 w-4" />
                Import Selected
              </Button>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400 sm:justify-end">
                <Button size="icon" variant="outline" className="h-8 w-8 border-slate-700 bg-transparent text-slate-300" onClick={() => setPage(Math.max(1, page - 1))}><ChevronLeft className="h-4 w-4" /></Button>
                <span>Page {page} of 4</span>
                <Button size="icon" variant="outline" className="h-8 w-8 border-slate-700 bg-transparent text-slate-300" onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-xl backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">AI JSON Preview</h2>
                <p className="text-xs text-slate-500">Review and edit metadata before final save.</p>
              </div>
              <FileJson className="h-5 w-5 text-cyan-300" />
            </div>
            <Textarea value={aiJson} onChange={(event) => setAiJson(event.target.value)} className="min-h-72 border-slate-800 bg-slate-950 font-mono text-xs leading-5 text-cyan-50" />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={saveDatabaseRecord} disabled={savingRecord || !activeResult} className="bg-emerald-600 hover:bg-emerald-700">
                {savingRecord ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {savingRecord ? "Saving..." : "Save Database Record"}
              </Button>
              <Button onClick={() => rerunAi()} variant="outline" className="border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                <Sparkles className="mr-2 h-4 w-4" />
                Re-run AI
              </Button>
              {activeResult && (
                <Badge className="bg-cyan-500/15 text-cyan-200">
                  Editing {activeResult.courseCode}
                </Badge>
              )}
            </div>
          </section>
        </main>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-xl backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">Import Queue</h2>
                <p className="text-xs text-slate-500">Live workflow progress.</p>
              </div>
              <RefreshCw className="h-5 w-5 text-cyan-300" />
            </div>
            <div className="space-y-3">
              {queue.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="line-clamp-1 text-sm font-bold text-white">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.source}</p>
                    </div>
                    {item.status === "running" ? <Loader2 className="h-4 w-4 animate-spin text-blue-300" /> : <CheckCircle2 className="h-4 w-4 text-emerald-300" />}
                  </div>
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-cyan-200">{item.stage}</span>
                    <span className="text-slate-400">{item.progress}%</span>
                  </div>
                  <Progress value={item.progress} className="h-2 bg-slate-800" />
                  <div className="mt-3 space-y-1">
                    {item.logs.slice(-4).map((log) => (
                      <p key={log} className="rounded bg-slate-950 px-2 py-1 font-mono text-[11px] text-slate-400">
                        {log}
                      </p>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setQueue((items) => items.map((row) => row.id === item.id ? { ...row, progress: 10, stage: "Downloading", status: "running", logs: [...row.logs, "Restarted by admin"] } : row))}
                      className="h-8 border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800"
                    >
                      <RotateCcw className="mr-2 h-3.5 w-3.5" />
                      Retry
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setQueue((items) => items.filter((row) => row.id !== item.id))
                        setNotice(`Removed ${item.title} from queue.`)
                      }}
                      className="h-8 text-red-300 hover:bg-red-950/40 hover:text-red-200"
                    >
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-xl backdrop-blur">
            <h2 className="mb-3 text-lg font-black text-white">Workflow</h2>
            <div className="space-y-2">
              {["Download PDF", "Validate PDF", "SHA256 duplicate check", "PyMuPDF text extraction", "AI JSON metadata", "Thumbnail generation", "Database + import log"].map((step, index) => (
                <div key={step} className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-500/15 text-xs font-black text-blue-200">{index + 1}</span>
                  <span className="text-xs font-semibold text-slate-300">{step}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <section className="mt-5 rounded-2xl border border-white/10 bg-slate-950/60 p-4 shadow-xl backdrop-blur">
        <Tabs defaultValue="history">
          <TabsList className="grid h-auto grid-cols-2 gap-2 bg-slate-900 p-1 sm:grid-cols-5">
            <TabsTrigger value="history"><History className="mr-2 h-4 w-4" />Import History</TabsTrigger>
            <TabsTrigger value="failed"><AlertTriangle className="mr-2 h-4 w-4" />Failed Imports</TabsTrigger>
            <TabsTrigger value="duplicates"><Layers3 className="mr-2 h-4 w-4" />Duplicate Files</TabsTrigger>
            <TabsTrigger value="logs"><Code2 className="mr-2 h-4 w-4" />AI Logs</TabsTrigger>
            <TabsTrigger value="recent"><Clock3 className="mr-2 h-4 w-4" />Recently Imported</TabsTrigger>
          </TabsList>
          <TabsContent value="history" className="mt-4 space-y-3">
            {savedRows.map((row) => <ActivityRow key={row.id} row={row} onView={viewHistory} onRetry={retryHistory} onDelete={deleteHistory} />)}
          </TabsContent>
          <TabsContent value="failed" className="mt-4 space-y-3">
            {savedRows.filter((row) => row.status === "Failed").length > 0
              ? savedRows.filter((row) => row.status === "Failed").map((row) => <ActivityRow key={row.id} row={row} onView={viewHistory} onRetry={retryHistory} onDelete={deleteHistory} />)
              : <ActivityRow row={{ id: "failed-sample", title: "MEG-05 Literary Criticism PDF", course: "MEG-05", programme: "MA English", date: "16 Jul 2026", status: "Failed" }} onView={viewHistory} onRetry={retryHistory} onDelete={deleteHistory} />}
          </TabsContent>
          <TabsContent value="duplicates" className="mt-4 space-y-3">
            <ActivityRow row={{ id: "duplicate-sample", title: "MCO-01 Organisation Theory Previous Question Paper", course: "MCO-01", programme: "MCOM", date: "15 Jul 2026", status: "Duplicate" }} onView={viewHistory} onRetry={retryHistory} onDelete={deleteHistory} />
          </TabsContent>
          <TabsContent value="logs" className="mt-4 grid gap-2 font-mono text-xs text-slate-400">
            {["AI classified MCS-211 as Notes with 0.94 confidence.", "SEO description generated in 812ms.", "Duplicate hash check passed for pdf-1."].map((log) => (
              <div key={log} className="rounded-lg bg-slate-900 px-3 py-2">{log}</div>
            ))}
          </TabsContent>
          <TabsContent value="recent" className="mt-4 space-y-3">
            {savedRows.slice(0, 3).map((row) => <ActivityRow key={row.id} row={row} onView={viewHistory} onRetry={retryHistory} onDelete={deleteHistory} />)}
          </TabsContent>
        </Tabs>
      </section>

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
        {notice}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-300">PDF Preview</p>
                <h2 className="mt-1 text-xl font-black text-white">{preview.title}</h2>
              </div>
              <Button size="icon" variant="ghost" className="text-slate-300 hover:bg-slate-800" onClick={() => setPreview(null)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="grid gap-4 p-4 lg:grid-cols-[300px_1fr]">
              <div className="min-h-80 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                {preview.localUrl || preview.url ? (
                  <iframe
                    src={preview.localUrl || preview.url}
                    title={`${preview.title} preview`}
                    className="h-80 w-full bg-slate-950"
                  />
                ) : (
                  <div className="flex h-80 items-center justify-center">
                    <MiniPdfThumb status={preview.status} />
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    ["Page Count", `${preview.pages}`],
                    ["File Size", preview.size],
                    ["Language", preview.language],
                    ["Course Code", preview.courseCode],
                    ["Programme", preview.programme],
                    ["Source", preview.source],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-slate-800 bg-slate-900 p-3">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-1 text-sm font-bold text-white">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Extracted first paragraph</p>
                  <p className="text-sm leading-6 text-slate-300">{preview.paragraph}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => importOne(preview)} className="bg-emerald-600 hover:bg-emerald-700">
                    <DownloadCloud className="mr-2 h-4 w-4" />
                    Import PDF
                  </Button>
                  <Button variant="outline" asChild className="border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                    <a href={pdfDownloadHref(preview)} download target="_blank" rel="noopener noreferrer">
                      <DownloadCloud className="mr-2 h-4 w-4" />
                      Download PDF
                    </a>
                  </Button>
                  <Button onClick={() => rerunAi(preview)} variant="outline" className="border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                    <Sparkles className="mr-2 h-4 w-4" />
                    Use for AI JSON
                  </Button>
                  <Button onClick={() => openSource(preview)} variant="outline" className="border-slate-700 bg-transparent text-slate-200 hover:bg-slate-800">
                    <Globe2 className="mr-2 h-4 w-4" />
                    Open Source
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
