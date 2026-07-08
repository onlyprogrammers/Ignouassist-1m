'use client'

import { useEffect, useMemo, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Share2,
  X,
} from 'lucide-react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { previousPapersCoursePath, previousPapersPath, previousPapersProgrammePath } from '@/lib/previous-paper-routes'

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface PaperRecord {
  year: string
  school: string
  programme: string
  course_code: string
  course_name: string
  pdf_url: string
  pdf_filename: string
}

interface RelatedCourseItem {
  course_code: string
  course_name: string
  courseSlug: string
  totalPapers: number
  latestYear: string
  earliestYear?: string
}

interface CourseSummary {
  course_code: string
  course_name: string
  programme: string
  programmeCode: string
  programmeSlug: string
  courseSlug: string
  totalPapers: number
  latestYear: string
  earliestYear: string
  papers: PaperRecord[]
  relatedCourses: RelatedCourseItem[]
}

interface SessionGroup {
  session: string
  papers: PaperRecord[]
}

interface YearGroup {
  year: string
  sessions: SessionGroup[]
  total: number
}

/* ─── PDF Viewer Modal ────────────────────────────────────────────────────── */
interface PdfViewerProps {
  url: string
  title: string
  courseCode: string
  filename: string
  onClose: () => void
}

function PdfViewer({ url, title, courseCode, filename, onClose }: PdfViewerProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const proxyUrl = `/api/pdf-proxy?url=${encodeURIComponent(url)}`

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`PDF viewer: ${title}`}
    >
      {/* Top bar — wraps on very small screens */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-3 py-2 sm:px-4 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <FileText className="h-4 w-4 shrink-0 text-slate-400" />
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white sm:text-sm">{title}</p>
            <p className="text-[10px] text-slate-500 sm:text-xs">{courseCode}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href={proxyUrl}
            download={filename}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-[10px] text-slate-300 transition hover:bg-slate-700 sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <Download className="h-3 w-3" />
            <span className="hidden sm:inline">Download</span>
          </a>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-[10px] text-slate-300 transition hover:bg-slate-700 sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <ExternalLink className="h-3 w-3" />
            <span className="hidden sm:inline">Open original</span>
          </a>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-400 transition hover:bg-slate-700 hover:text-white"
            aria-label="Close PDF viewer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* PDF frame */}
      <div className="relative flex-1 overflow-hidden">
        {loading && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p className="text-sm">Loading PDF…</p>
          </div>
        )}
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <AlertCircle className="h-8 w-8 text-slate-500" />
            <p className="text-sm text-slate-400">
              Unable to preview this PDF inline. Open it directly on the IGNOU server.
            </p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700"
            >
              Open PDF <ExternalLink className="ml-1 inline h-3 w-3" />
            </a>
          </div>
        ) : (
          <iframe
            src={proxyUrl}
            title={title}
            className="h-full w-full border-0"
            onLoad={() => setLoading(false)}
            onError={() => { setLoading(false); setError(true) }}
          />
        )}
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function PreviousPapersCoursePage() {
  const params = useParams()
  const slug = params?.slug as string

  const [course, setCourse] = useState<CourseSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [activeYear, setActiveYear] = useState<string>('all')
  const [sessionFilter, setSessionFilter] = useState<string>('all')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [showMoreYears, setShowMoreYears] = useState(false)
  const [viewerPaper, setViewerPaper] = useState<PaperRecord | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!slug) return
    const fetchCourse = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(`/api/previouspapers/course?slug=${encodeURIComponent(slug)}`)
        const data = await res.json()
        if (!res.ok) {
          setError(data?.error ?? 'Course not found')
        } else {
          setCourse(data)
        }
      } catch {
        setError('Unable to load course papers. Refresh and try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchCourse()
  }, [slug])

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const sharePage = async () => {
    if (!navigator.share || !course) return
    await navigator.share({
      title: course.course_name,
      text: `View previous papers for ${course.course_code}`,
      url: window.location.href,
    })
  }

  const allYearGroups = useMemo<YearGroup[]>(() => {
    if (!course) return []
    const groups = new Map<string, Map<string, PaperRecord[]>>()

    course.papers.forEach((paper) => {
      const match = paper.year.match(/^(June|December)\s+(\d{4})$/i)
      const yearKey = match ? match[2] : (paper.year.match(/(\d{4})/)?.[1] ?? paper.year)
      const sessionKey = match
        ? match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase()
        : paper.year.replace(/\d{4}/, '').trim() || 'Unknown'

      const yearMap = groups.get(yearKey) ?? new Map<string, PaperRecord[]>()
      const list = yearMap.get(sessionKey) ?? []
      list.push(paper)
      yearMap.set(sessionKey, list)
      groups.set(yearKey, yearMap)
    })

    const sortedYears = Array.from(groups.keys()).sort((a, b) =>
      sortOrder === 'newest' ? parseInt(b) - parseInt(a) : parseInt(a) - parseInt(b)
    )

    return sortedYears.map((year) => {
      const sessionOrder = ['December', 'June']
      const sessions = Array.from(groups.get(year)!.entries())
        .sort(([a], [b]) => {
          const ai = sessionOrder.indexOf(a)
          const bi = sessionOrder.indexOf(b)
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
        })
        .map(([session, papers]) => ({ session, papers }))
      return {
        year,
        sessions,
        total: sessions.reduce((s, g) => s + g.papers.length, 0),
      }
    })
  }, [course, sortOrder])

  const allYears = useMemo(() => allYearGroups.map((g) => g.year), [allYearGroups])

  const filteredGroups = useMemo<YearGroup[]>(() => {
    return allYearGroups
      .filter((g) => activeYear === 'all' || g.year === activeYear)
      .map((g) => ({
        ...g,
        sessions: g.sessions
          .filter((s) => sessionFilter === 'all' || s.session === sessionFilter)
          .filter((s) => s.papers.length > 0),
      }))
      .filter((g) => g.sessions.length > 0)
  }, [allYearGroups, activeYear, sessionFilter])

  const VISIBLE_YEARS = 5

  const openViewer = useCallback((paper: PaperRecord) => setViewerPaper(paper), [])
  const closeViewer = useCallback(() => setViewerPaper(null), [])

  return (
    <>
      <SlidingNavbar />

      {viewerPaper && (
        <PdfViewer
          url={viewerPaper.pdf_url}
          title={viewerPaper.year}
          courseCode={viewerPaper.course_code}
          filename={viewerPaper.pdf_filename}
          onClose={closeViewer}
        />
      )}

      <main className="min-h-screen bg-black text-white">
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-blue-900/20 blur-3xl" />
          <div className="absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-indigo-900/15 blur-3xl" />
        </div>

        {/* Full-width on mobile, capped + padded on sm+ */}
        <section className="relative z-10 w-full px-0 py-0 sm:mx-auto sm:max-w-5xl sm:px-6 sm:py-7">

          {/* Outer wrapper — flush on mobile, card on sm+ */}
          <div className="bg-white/5 shadow-xl backdrop-blur-lg sm:rounded-2xl sm:border sm:border-white/10 sm:px-5 sm:py-5">

            {/* Breadcrumb */}
            <div className="border-b border-white/10 px-4 py-3 sm:border-0 sm:mb-4 sm:px-0 sm:py-0">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href={previousPapersPath} className="text-xs text-slate-500 hover:text-slate-300">
                        Previous Papers
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link
                        href={course ? previousPapersProgrammePath(course.programmeSlug) : previousPapersPath}
                        className="text-xs text-slate-500 hover:text-slate-300"
                      >
                        {course?.programmeCode ?? 'Programme'}
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-xs text-slate-300">
                      {course?.course_code ?? 'Course'}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {loading ? (
              <div className="flex items-center gap-2 px-4 py-10 text-slate-500 sm:px-0">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading course papers…</span>
              </div>
            ) : error ? (
              <div className="mx-4 my-4 flex items-center gap-2 rounded-lg border border-red-700/30 bg-red-950/50 px-4 py-3 text-sm text-red-300 sm:mx-0">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            ) : course ? (
              <div className="space-y-0 sm:space-y-4">

                {/* ── Course header ── */}
                <div className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border sm:px-5">
                  <span className="mb-2 inline-block rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                    {course.course_code}
                  </span>
                  <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                    IGNOU {course.course_code} Previous Year Question Papers PDF
                  </h1>
                  <p className="mt-1 text-xs text-slate-400">
                    {course.course_name} for {course.programme} - {course.totalPapers} papers from {course.earliestYear} to {course.latestYear}
                  </p>
                  {/* Action buttons — horizontal scroll on mobile, no wrap */}
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5 [-webkit-overflow-scrolling:touch]">
                    <button
                      onClick={sharePage}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700"
                    >
                      <Share2 className="h-3 w-3" /> Share
                    </button>
                    <button
                      onClick={copyLink}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700"
                    >
                      <Copy className="h-3 w-3" />
                      {copied ? 'Copied!' : 'Copy link'}
                    </button>
                    {course.papers[0] && (
                      <button
                        onClick={() => openViewer(course.papers[0])}
                        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700"
                      >
                        <FileText className="h-3 w-3" /> Open sample PDF
                      </button>
                    )}
                  </div>
                </div>

                {/* ── Filters ── */}
                <div className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border sm:px-5">
                  <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">Filters</p>

                  {/* Session + sort — stack on mobile */}
                  <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-400">Filter by year and session, then sort the results.</p>
                    <div className="flex gap-2">
                      <select
                        value={sessionFilter}
                        onChange={(e) => setSessionFilter(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white outline-none focus:border-slate-500 sm:flex-none sm:px-3"
                      >
                        <option value="all">All sessions</option>
                        <option value="June">June</option>
                        <option value="December">December</option>
                      </select>
                      <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white outline-none focus:border-slate-500 sm:flex-none sm:px-3"
                      >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                      </select>
                    </div>
                  </div>

                  {/* Year tabs — horizontal scroll, no wrap */}
                  <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0 [-webkit-overflow-scrolling:touch]">
                    <button
                      onClick={() => setActiveYear('all')}
                      className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition ${
                        activeYear === 'all'
                          ? 'bg-white text-black'
                          : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      All
                    </button>
                    {(showMoreYears ? allYears : allYears.slice(0, VISIBLE_YEARS)).map((year) => {
                      const g = allYearGroups.find((g) => g.year === year)
                      return (
                        <button
                          key={year}
                          onClick={() => setActiveYear(year)}
                          className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition ${
                            activeYear === year
                              ? 'bg-white text-black'
                              : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {year}
                          {g && <span className="ml-1 opacity-60">({g.total})</span>}
                        </button>
                      )
                    })}
                    {allYears.length > VISIBLE_YEARS && (
                      <button
                        onClick={() => setShowMoreYears((v) => !v)}
                        className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-400 transition hover:bg-slate-700"
                      >
                        {showMoreYears ? 'Less' : 'More'}
                        <ChevronDown className={`h-3 w-3 transition-transform ${showMoreYears ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>

                {/* ── Papers list ── */}
                <section className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border sm:px-5">
                  <h2 className="text-base font-semibold text-white">
                    Download {course.course_code} IGNOU TEE question papers
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    These {course.course_code} previous year question papers help you compare repeated topics,
                    understand answer length, and practise the exam pattern for {course.course_name}. Choose a year or
                    session below, then open or download the PDF.
                  </p>
                </section>

                {filteredGroups.length ? (
                  filteredGroups.map((group) => (
                    <div key={group.year} className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border sm:px-5">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div>
                          <h2 className="text-base font-bold text-white sm:text-lg">{group.year}</h2>
                          <p className="text-xs text-slate-500">Grouped by session with newest papers first.</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-slate-500">
                          {group.sessions.reduce((s, g) => s + g.papers.length, 0)} papers
                        </span>
                      </div>

                      <div className="space-y-4">
                        {group.sessions.map((session) => (
                          <div key={session.session}>
                            <h3 className="mb-2 text-sm font-semibold text-white">{session.session}</h3>
                            {/* Paper cards — 1 col on mobile, 2 on sm, 3 on xl */}
                            <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                              {session.papers.map((paper) => (
                                <div
                                  key={paper.pdf_url}
                                  className="rounded-xl border border-slate-800 bg-slate-950 p-3"
                                >
                                  <div className="mb-3 flex items-center justify-between gap-2">
                                    <div>
                                      <p className="text-sm font-semibold text-white">{paper.year}</p>
                                      <p className="text-xs text-slate-500">{course.course_code}</p>
                                    </div>
                                    <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                                      {session.session}
                                    </span>
                                  </div>
                                  <div className="flex flex-col gap-2">
                                    <button
                                      onClick={() => openViewer(paper)}
                                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 py-2 text-xs font-medium text-white transition hover:bg-slate-700"
                                    >
                                      <FileText className="h-3 w-3" /> Open PDF
                                    </button>
                                    <a
                                      href={`/api/pdf-proxy?url=${encodeURIComponent(paper.pdf_url)}`}
                                      download={paper.pdf_filename}
                                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 py-2 text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
                                    >
                                      <Download className="h-3 w-3" /> Download
                                    </a>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-10 text-center text-sm text-slate-500 sm:rounded-xl sm:border sm:border-slate-800 sm:bg-slate-900 sm:px-0">
                    No papers match the selected filters. Try changing year or session.
                  </div>
                )}

                {/* ── Related courses ── */}
                {course.relatedCourses.length > 0 && (
                  <div className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border sm:px-5">
                    <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">
                      Related courses in {course.programmeCode}
                    </p>
                    <div className="grid gap-0 sm:gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {course.relatedCourses.map((related) => (
                        <Link
                          key={related.courseSlug}
                          href={previousPapersCoursePath(related.courseSlug)}
                          className="group flex items-center gap-2.5 border-b border-slate-800 py-3 transition hover:bg-slate-800/30 last:border-b-0 sm:rounded-lg sm:border sm:bg-slate-950 sm:p-3"
                        >
                          <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-400">
                            {related.course_code}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-white">{related.course_name}</p>
                            <p className="text-[10px] text-slate-600">{related.totalPapers} papers</p>
                          </div>
                          <ChevronRight className="h-3 w-3 shrink-0 text-slate-700 transition group-hover:text-slate-400" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </section>
      </main>
    </>
  )
}
