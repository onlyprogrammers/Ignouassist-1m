"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  AlertTriangle, Bot, CheckCircle2, Clock3,
  Database, ExternalLink, FileSearch, FileText,
  Globe2, Loader2, Save, Search,
  Zap,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// ── Types ─────────────────────────────────────────────────────────────────────
type SearchResult = {
  id: string
  title: string
  source: string
  url: string
  programme: string
  courseCode: string
  subject: string
  type: string
  pages: number
  size: string
  language: string
  year: string
  paragraph: string
  status: "new" | "duplicate" | "saved"
  verifiedBy?: string
  thumbnailUrl?: string   // set after save
  dbId?: string           // set after save, used for backfill
}

type ScrapeResult = {
  saved: number
  skipped: number
  items: string[]
  cached?: boolean
}

type ImportLog = {
  id: string
  title: string
  course: string
  programme: string
  date: string
  status: "saved" | "duplicate" | "failed"
  url?: string
}

type DbStats = {
  total: number
  aiImported: number
  today: number
}

const programmes = ["BCA", "MCA", "BA", "BCOM", "MCOM", "BSC", "MBA", "MA", "BED", "MLIS", "PGDCA"]
const contentTypes = ["Notes", "Assignment", "Solved Assignment", "Question Paper", "Book", "eGyankosh", "Guide", "Project"]

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, tone }: {
  label: string; value: string | number; icon: typeof Bot; tone: string
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
        <Badge className="border-white/10 bg-white/10 text-slate-300 text-[10px]">Live</Badge>
      </div>
      <p className="mt-3 text-xl font-black text-white">{value}</p>
      <p className="mt-0.5 text-xs text-slate-400">{label}</p>
    </div>
  )
}

// ── Result Card ───────────────────────────────────────────────────────────────
function ResultCard({
  item, onSave, saving, onGenerateThumb, generatingThumb,
}: {
  item: SearchResult
  onSave: (item: SearchResult) => void
  saving: boolean
  onGenerateThumb: (item: SearchResult) => void
  generatingThumb: boolean
}) {
  return (
    <div className={`rounded-xl border p-3 transition ${
      item.status === "saved"
        ? "border-emerald-700/50 bg-emerald-900/20"
        : item.status === "duplicate"
          ? "border-amber-700/50 bg-amber-900/20"
          : "border-slate-700 bg-slate-900/60"
    }`}>
      <div className="flex items-start gap-3">
        {/* Thumbnail or PDF icon */}
        <div className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-700 bg-slate-800">
          {(item.thumbnailUrl || (item.dbId && item.url)) ? (
            <img
              src={item.thumbnailUrl || `/api/materials/${item.dbId}/thumbnail`}
              alt=""
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-0.5">
              <FileText className="h-4 w-4 text-slate-400" />
              <span className="rounded bg-red-600 px-1 text-[7px] font-black text-white">PDF</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap gap-1">
            <Badge className="bg-blue-500/15 text-blue-200 text-[9px]">{item.type}</Badge>
            <Badge variant="outline" className="border-slate-600 text-slate-300 text-[9px]">{item.programme}</Badge>
            {item.courseCode && item.courseCode !== "Pending" && (
              <Badge variant="outline" className="border-violet-600 text-violet-300 text-[9px]">{item.courseCode}</Badge>
            )}
            {item.status !== "new" && (
              <Badge className={item.status === "duplicate" ? "bg-amber-500/15 text-amber-300 text-[9px]" : "bg-emerald-500/15 text-emerald-300 text-[9px]"}>
                {item.status === "saved" ? "✓ Saved" : "Duplicate"}
              </Badge>
            )}
            {item.status === "saved" && item.thumbnailUrl && (
              <Badge className="bg-cyan-500/15 text-cyan-300 text-[9px]">🖼 Thumbnail</Badge>
            )}
          </div>
          <p className="line-clamp-1 text-sm font-bold text-white">{item.title}</p>
          <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-400">
            {item.source} · {item.pages > 0 ? `${item.pages} pages · ` : ""}{item.size} · {item.language}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-1.5">
          {item.status === "new" && (
            <Button
              size="sm"
              onClick={() => onSave(item)}
              disabled={saving}
              className="h-7 bg-emerald-600 hover:bg-emerald-700 text-xs px-2"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
              Save
            </Button>
          )}
          {/* Backfill thumbnail for saved items that don't have one yet */}
          {item.status === "saved" && !item.thumbnailUrl && item.dbId && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onGenerateThumb(item)}
              disabled={generatingThumb}
              className="h-7 border-cyan-700 text-cyan-300 hover:bg-cyan-900/30 text-xs px-2"
            >
              {generatingThumb ? <Loader2 className="h-3 w-3 animate-spin" /> : "🖼"}
              {generatingThumb ? "" : "Thumb"}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            asChild
            className="h-7 text-slate-400 hover:text-slate-200 text-xs px-2"
          >
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3 w-3 mr-1" /> Open
            </a>
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminAiImportPage() {
  const router = useRouter()

  // Search form
  const [form, setForm] = useState({
    keyword: "IGNOU BCA Notes",
    programme: "BCA",
    courseCode: "",
    subject: "",
    contentType: "Notes",
    language: "English",
    year: new Date().getFullYear().toString(),
  })

  // Bulk scrape form
  const [scrapeUrl, setScrapeUrl] = useState("")
  const [scrapeProgramme, setScrapeProgramme] = useState("BCA")
  const [scrapeMaterialType, setScrapeMaterialType] = useState("notes")

  // State
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [bulkSaving, setBulkSaving] = useState(false)
  const [scraping, setScraping] = useState(false)
  const [scrapeResult, setScrapeResult] = useState<ScrapeResult | null>(null)
  const [importLogs, setImportLogs] = useState<ImportLog[]>([])
  const [notice, setNotice] = useState("")
  const [warnings, setWarnings] = useState<string[]>([])
  const [dbStats, setDbStats] = useState<DbStats>({ total: 0, aiImported: 0, today: 0 })
  const [statsLoading, setStatsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"search" | "scrape">("search")
  const [generatingThumbId, setGeneratingThumbId] = useState<string | null>(null)
  function updateForm(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  // Load DB stats
  useEffect(() => {
    setStatsLoading(true)
    fetch("/api/admin/ai-import/stats")
      .then((r) => {
        if (r.status === 401) { router.push("/admin"); return null }
        return r.ok ? r.json() : null
      })
      .then((data: { total?: number; aiImported?: number; today?: number } | null) => {
        if (!data) return
        setDbStats({
          total: Number(data.total || 0),
          aiImported: Number(data.aiImported || 0),
          today: Number(data.today || 0),
        })
      })
      .catch(() => {})
      .finally(() => setStatsLoading(false))
  }, [importLogs, scrapeResult])

  // ── Search PDFs ────────────────────────────────────────────────────────────
  async function runSearch() {
    setSearching(true)
    setNotice("Searching verified PDF sources…")
    setWarnings([])
    setResults([])
    try {
      const res = await fetch("/api/admin/ai-import/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.status === 401) { router.push("/admin"); return }
      if (!res.ok) throw new Error(data.error || "Search failed.")

      const items: SearchResult[] = (data.results || []).map((r: any) => ({ ...r, status: "new" as const }))
      setResults(items)
      setWarnings(data.warnings || [])
      const prov = data.usedProvider ? ` · Used ${data.usedProvider}` : ""
      setNotice(items.length > 0
        ? `Found ${items.length} verified PDF${items.length !== 1 ? "s" : ""}${prov}. Save individually or use "Save All" to bulk-save as URL references.`
        : "No verified PDFs found. Try a specific course code like MCS-211 or add SERPER_API_KEY/TAVILY_API_KEY env vars.")
    } catch (err: any) {
      setNotice(err.message || "Search failed.")
    } finally {
      setSearching(false)
    }
  }

  // ── Save single URL to DB (no S3) ─────────────────────────────────────────
  async function saveUrl(item: SearchResult) {
    setSavingId(item.id)
    try {
      const res = await fetch("/api/admin/ai-import/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save-url",
          fileUrl: item.url,
          title: item.title,
          programme: item.programme,
          courseCode: item.courseCode,
          subject: item.subject,
          materialType: typeToMaterialType(item.type),
          examYear: item.year,
          language: item.language,
          accessType: "free",
          tags: ["ignou", "ai-import", item.programme?.toLowerCase(), item.courseCode?.toLowerCase()].filter(Boolean),
          source: item.source,
          verified: true,
        }),
      })
      const data = await res.json()
      if (res.status === 401) { router.push("/admin"); return }
      if (!res.ok) throw new Error(data.error || "Save failed.")

      const isDuplicate = Boolean(data.duplicate)
      const savedThumb: string | undefined = data.thumbnailUrl || undefined
      const savedDbId: string | undefined = data.listing?.id || undefined
      setResults((prev) => prev.map((r) => r.id === item.id
        ? { ...r, status: isDuplicate ? "duplicate" : "saved", thumbnailUrl: savedThumb, dbId: savedDbId }
        : r))
      addLog({
        id: `log-${Date.now()}`,
        title: item.title,
        course: item.courseCode,
        programme: item.programme,
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        status: isDuplicate ? "duplicate" : "saved",
        url: item.url,
      })
      setNotice(isDuplicate
        ? `Already in DB: "${item.title}"`
        : `Saved: "${item.title}"${savedThumb ? " — thumbnail generated ✓" : ` — no thumbnail (${data.thumbnailError || "S3 may not be configured"})`}`
      )
    } catch (err: any) {
      setNotice(err.message || "Save failed.")
    } finally {
      setSavingId(null)
    }
  }

  // ── Bulk save all new results ──────────────────────────────────────────────
  async function saveAll() {
    const newItems = results.filter((r) => r.status === "new")
    if (newItems.length === 0) { setNotice("No new results to save."); return }
    setBulkSaving(true)
    setNotice(`Bulk-saving ${newItems.length} URL references to DB (no S3 upload)…`)
    try {
      const res = await fetch("/api/admin/ai-import/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk-save-urls",
          items: newItems.map((item) => ({
            title: item.title,
            url: item.url,
            programme: item.programme,
            courseCode: item.courseCode,
            subject: item.subject,
            materialType: typeToMaterialType(item.type),
            examYear: item.year,
            language: item.language,
            paragraph: item.paragraph,
          })),
        }),
      })
      const data = await res.json()
      if (res.status === 401) { router.push("/admin"); return }
      if (!res.ok) throw new Error(data.error || "Bulk save failed.")

      // Update statuses
      const savedIds = new Set((data.results || []).filter((r: any) => r.status === "saved").map((r: any) => r.title))
      const dupIds = new Set((data.results || []).filter((r: any) => r.status !== "saved").map((r: any) => r.title))
      setResults((prev) => prev.map((r) => {
        if (savedIds.has(r.title)) return { ...r, status: "saved" }
        if (dupIds.has(r.title)) return { ...r, status: "duplicate" }
        return r
      }))
      setNotice(`Bulk save complete: ${data.saved} saved, ${data.skipped} duplicates skipped.`)
    } catch (err: any) {
      setNotice(err.message || "Bulk save failed.")
    } finally {
      setBulkSaving(false)
    }
  }

  // ── Generate / backfill thumbnail for a saved item ─────────────────────────
  async function generateThumb(item: SearchResult) {
    if (!item.dbId) return
    setGeneratingThumbId(item.id)
    setNotice(`Generating thumbnail for "${item.title}"…`)
    try {
      const res = await fetch("/api/admin/ai-import/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate-thumbnail", id: item.dbId, fileUrl: item.url }),
      })
      const data = await res.json()
      if (res.status === 401) { router.push("/admin"); return }
      if (!res.ok) throw new Error(data.error || "Thumbnail generation failed.")
      setResults((prev) => prev.map((r) => r.id === item.id
        ? { ...r, thumbnailUrl: data.thumbnailUrl }
        : r))
      setNotice(`Thumbnail generated for "${item.title}" ✓`)
    } catch (err: any) {
      setNotice(err.message || "Thumbnail generation failed.")
    } finally {
      setGeneratingThumbId(null)
    }
  }

  // ── Scrape from page URL ───────────────────────────────────────────────────
  async function runScrape() {
    if (!scrapeUrl.trim()) { setNotice("Please enter a page URL to scrape."); return }
    setScraping(true)
    setScrapeResult(null)
    setNotice(`Scraping PDF links from ${scrapeUrl} and saving to DB…`)
    try {
      const res = await fetch("/api/admin/ai-import/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "scrape-programme",
          url: scrapeUrl.trim(),
          programme: scrapeProgramme,
          materialType: scrapeMaterialType,
        }),
      })
      const data = await res.json()
      if (res.status === 401) { router.push("/admin"); return }
      if (!res.ok) throw new Error(data.error || "Scrape failed.")
      setScrapeResult(data)
      setNotice(`Scrape complete${data.cached ? " (from cache)" : ""}: ${data.saved} saved, ${data.skipped} skipped.`)
    } catch (err: any) {
      setNotice(err.message || "Scrape failed.")
    } finally {
      setScraping(false)
    }
  }

  function addLog(log: ImportLog) {
    setImportLogs((prev) => [log, ...prev].slice(0, 50))
  }

  function typeToMaterialType(t: string) {
    const v = t.toLowerCase()
    if (v.includes("assignment")) return "assignment"
    if (v.includes("question") || v.includes("paper")) return "paper"
    if (v.includes("book")) return "book"
    if (v.includes("guide") || v.includes("course")) return "course"
    return "notes"
  }

  const newCount = results.filter((r) => r.status === "new").length
  const savedCount = results.filter((r) => r.status === "saved").length
  const dupCount = results.filter((r) => r.status === "duplicate").length

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#020617,#0f172a_46%,#111827)] px-4 py-5 text-slate-100 lg:px-6">
      {/* Header */}
      <header className="mb-5 rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <Badge className="mb-2 border-blue-400/20 bg-blue-500/10 text-blue-200">
              <Bot className="mr-1.5 h-3.5 w-3.5" /> Admin AI Import
            </Badge>
            <h1 className="text-2xl font-black text-white sm:text-3xl">AI PDF Import</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-400">
              Search verified PDFs and save them as URL references — no S3 upload needed. Or bulk-scrape IGNOU programme pages to import dozens at once.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge className="border-green-500/30 bg-green-500/10 text-green-300 px-3 py-1.5 text-xs">
              <Zap className="mr-1 h-3 w-3" /> URL-save mode saves bandwidth &amp; storage
            </Badge>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Materials in DB" value={statsLoading ? "…" : dbStats.total.toLocaleString()} icon={Database} tone="bg-blue-500/15 text-blue-300" />
          <StatCard label="AI Imported" value={statsLoading ? "…" : dbStats.aiImported.toLocaleString()} icon={Bot} tone="bg-violet-500/15 text-violet-300" />
          <StatCard label="Added Today" value={statsLoading ? "…" : dbStats.today} icon={Clock3} tone="bg-emerald-500/15 text-emerald-300" />
          <StatCard label="Session Saved" value={savedCount} icon={CheckCircle2} tone="bg-cyan-500/15 text-cyan-300" />
        </div>
      </header>

      {/* Mode tabs */}
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setActiveTab("search")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${activeTab === "search" ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}
        >
          <Search className="h-4 w-4" /> Search &amp; Save PDFs
        </button>
        <button
          onClick={() => setActiveTab("scrape")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${activeTab === "scrape" ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}
        >
          <Globe2 className="h-4 w-4" /> Bulk Scrape Page
        </button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
        {/* ── Left panel ── */}
        <aside className="space-y-4">
          {activeTab === "search" ? (
            <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-white">Search PDFs</h2>
                  <p className="text-xs text-slate-500">Find IGNOU PDFs from official sources</p>
                </div>
                <FileSearch className="h-5 w-5 text-blue-300" />
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-300">Search Keyword</Label>
                  <Input value={form.keyword} onChange={(e) => updateForm("keyword", e.target.value)}
                    className="border-slate-700 bg-slate-900 text-white text-sm"
                    placeholder="IGNOU MCA Notes, BCA assignment…" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-slate-300">Programme</Label>
                    <Select value={form.programme || "any"} onValueChange={(v) => updateForm("programme", v === "any" ? "" : v)}>
                      <SelectTrigger className="border-slate-700 bg-slate-900 text-white text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        {programmes.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-slate-300">Course Code</Label>
                    <Input value={form.courseCode} onChange={(e) => updateForm("courseCode", e.target.value.toUpperCase())}
                      className="border-slate-700 bg-slate-900 text-white text-sm" placeholder="MCS-211" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-slate-300">Content Type</Label>
                    <Select value={form.contentType} onValueChange={(v) => updateForm("contentType", v)}>
                      <SelectTrigger className="border-slate-700 bg-slate-900 text-white text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>{contentTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-slate-300">Year</Label>
                    <Input value={form.year} onChange={(e) => updateForm("year", e.target.value)}
                      className="border-slate-700 bg-slate-900 text-white text-sm" placeholder="2026" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-300">Subject (optional)</Label>
                  <Input value={form.subject} onChange={(e) => updateForm("subject", e.target.value)}
                    className="border-slate-700 bg-slate-900 text-white text-sm" placeholder="Algorithms, Economics…" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button onClick={runSearch} disabled={searching} className="bg-blue-600 hover:bg-blue-700 text-sm">
                    {searching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                    Search
                  </Button>
                  <Button onClick={() => setForm({ keyword: "", programme: "", courseCode: "", subject: "", contentType: "Notes", language: "English", year: "" })}
                    variant="outline" className="border-slate-700 bg-transparent text-slate-200 text-sm">
                    Clear
                  </Button>
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-white">Bulk Scrape</h2>
                  <p className="text-xs text-slate-500">Paste an IGNOU page URL to extract all PDF links</p>
                </div>
                <Globe2 className="h-5 w-5 text-cyan-300" />
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-300">Page URL</Label>
                  <Input value={scrapeUrl} onChange={(e) => setScrapeUrl(e.target.value)}
                    className="border-slate-700 bg-slate-900 text-white text-sm"
                    placeholder="https://egyankosh.ac.in/handle/123456789/…" />
                  <p className="text-[10px] text-slate-500">Works with eGyankosh, webservices.ignou.ac.in, ignouhelp.in, etc.</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-slate-300">Programme</Label>
                    <Select value={scrapeProgramme} onValueChange={setScrapeProgramme}>
                      <SelectTrigger className="border-slate-700 bg-slate-900 text-white text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>{programmes.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-slate-300">Material Type</Label>
                    <Select value={scrapeMaterialType} onValueChange={setScrapeMaterialType}>
                      <SelectTrigger className="border-slate-700 bg-slate-900 text-white text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="notes">Notes</SelectItem>
                        <SelectItem value="assignment">Assignment</SelectItem>
                        <SelectItem value="paper">Question Paper</SelectItem>
                        <SelectItem value="book">Book</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={runScrape} disabled={scraping} className="w-full bg-cyan-600 hover:bg-cyan-700 text-sm">
                  {scraping ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Globe2 className="mr-2 h-4 w-4" />}
                  {scraping ? "Scraping…" : "Scrape & Save All PDFs"}
                </Button>

                {scrapeResult && (
                  <div className={`rounded-xl border p-3 text-sm ${scrapeResult.cached ? "border-blue-700/50 bg-blue-900/20" : "border-emerald-700/50 bg-emerald-900/20"}`}>
                    <div className="flex items-center gap-2 font-bold text-white mb-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      {scrapeResult.cached ? "Loaded from cache" : "Scrape complete"}
                    </div>
                    <p className="text-slate-300 text-xs"><span className="text-emerald-300 font-bold">{scrapeResult.saved}</span> saved · <span className="text-amber-300 font-bold">{scrapeResult.skipped}</span> duplicates skipped</p>
                    {scrapeResult.items.length > 0 && (
                      <ul className="mt-2 space-y-0.5">
                        {scrapeResult.items.slice(0, 6).map((it, i) => (
                          <li key={i} className="flex items-center gap-1 text-[10px] text-slate-400">
                            <CheckCircle2 className="h-2.5 w-2.5 shrink-0 text-emerald-400" /> {it}
                          </li>
                        ))}
                        {scrapeResult.items.length > 6 && (
                          <li className="text-[10px] text-slate-500">+{scrapeResult.items.length - 6} more…</li>
                        )}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Workflow guide */}
          <section className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 backdrop-blur">
            <h3 className="mb-3 text-sm font-black text-white">Resource-Saving Workflow</h3>
            <div className="space-y-1.5">
              {[
                { n: 1, text: "Search → verified PDF URLs found (no download)" },
                { n: 2, text: "\"Save\" stores URL in DB — zero S3 cost" },
                { n: 3, text: "Or use Bulk Scrape for whole IGNOU pages" },
                { n: 4, text: "Auto-deduplication prevents double entries" },
                { n: 5, text: "Materials appear live on student-facing pages" },
              ].map(({ n, text }) => (
                <div key={n} className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-500/20 text-[10px] font-black text-blue-200">{n}</span>
                  <span className="text-[11px] text-slate-300">{text}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>

        {/* ── Right panel: results ── */}
        <main className="space-y-4">
          {/* Results header + actions */}
          {results.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur">
              <div>
                <span className="font-bold text-white">{results.length} result{results.length !== 1 ? "s" : ""}</span>
                <span className="ml-2 text-sm text-slate-400">
                  · {newCount} new · {savedCount} saved · {dupCount} duplicate
                </span>
              </div>
              <Button
                onClick={saveAll}
                disabled={bulkSaving || newCount === 0}
                className="bg-emerald-600 hover:bg-emerald-700 text-sm"
              >
                {bulkSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save All New ({newCount})
              </Button>
            </div>
          )}

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="rounded-xl border border-amber-700/50 bg-amber-900/20 px-4 py-3">
              {warnings.map((w, i) => (
                <p key={i} className="flex items-start gap-1.5 text-xs text-amber-300">
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />{w}
                </p>
              ))}
            </div>
          )}

          {/* Empty / search prompt */}
          {results.length === 0 && !searching && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 py-16">
              <FileSearch className="h-12 w-12 text-slate-600 mb-3" />
              <p className="text-sm font-bold text-slate-300">
                {activeTab === "search" ? "Search for PDFs to get started" : "Enter a page URL and click Scrape"}
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs text-center">
                {activeTab === "search"
                  ? "Fill in the form and hit Search. Results are verified real PDFs from IGNOU sources."
                  : "Paste an eGyankosh or IGNOU page URL. All PDF links on that page will be saved to the DB."}
              </p>
            </div>
          )}

          {/* Loading */}
          {searching && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
                  <div className="flex gap-3">
                    <div className="h-12 w-10 animate-pulse rounded-lg bg-slate-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 animate-pulse rounded bg-slate-700 w-2/3" />
                      <div className="h-3 animate-pulse rounded bg-slate-700 w-1/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Result cards */}
          {!searching && results.length > 0 && (
            <div className="space-y-2">
              {results.map((item) => (
                <ResultCard
                  key={item.id}
                  item={item}
                  onSave={saveUrl}
                  saving={savingId === item.id}
                  onGenerateThumb={generateThumb}
                  generatingThumb={generatingThumbId === item.id}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Import log */}
      {importLogs.length > 0 && (
        <section className="mt-5 rounded-2xl border border-white/10 bg-slate-950/60 p-4 backdrop-blur">
          <h2 className="mb-3 text-base font-black text-white">Session Import Log</h2>
          <div className="space-y-2">
            {importLogs.slice(0, 20).map((log) => (
              <div key={log.id} className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                  log.status === "saved" ? "bg-emerald-500/20 text-emerald-300" :
                  log.status === "duplicate" ? "bg-amber-500/20 text-amber-300" :
                  "bg-red-500/20 text-red-300"}`}>
                  {log.status === "saved" ? "✓" : log.status === "duplicate" ? "D" : "!"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{log.title}</p>
                  <p className="text-[10px] text-slate-400">{log.course} · {log.programme} · {log.date}</p>
                </div>
                {log.url && (
                  <a href={log.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-slate-500 hover:text-slate-300">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Status bar */}
      {notice && (
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
          {notice}
        </div>
      )}
    </div>
  )
}
