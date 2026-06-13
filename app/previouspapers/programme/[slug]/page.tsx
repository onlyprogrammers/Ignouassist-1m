'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  AlertCircle,
  ChevronRight,
  Copy,
  Loader2,
  Search,
  Share2,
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

interface ProgrammeCourseItem {
  course_code: string
  course_name: string
  courseSlug: string
  totalPapers: number
  latestYear: string
  earliestYear?: string
}

interface ProgrammeSummary {
  programme: string
  programmeCode: string
  programmeSlug: string
  totalCourses: number
  totalPapers: number
  latestYear: string
  earliestYear: string
  courses: ProgrammeCourseItem[]
}

export default function PreviousPapersProgrammePage() {
  const params = useParams()
  const slug = params?.slug as string
  const [programme, setProgramme] = useState<ProgrammeSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!slug) return
    const fetchProgramme = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(`/api/previouspapers/programme?slug=${encodeURIComponent(slug)}`)
        const data = await res.json()
        if (!res.ok) {
          setError(data?.error ?? 'Programme not found')
        } else {
          setProgramme(data)
        }
      } catch {
        setError('Unable to load programme data. Refresh and try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchProgramme()
  }, [slug])

  const filteredCourses = useMemo(() => {
    if (!programme) return []
    const q = filter.trim().toLowerCase()
    if (!q) return programme.courses
    return programme.courses.filter(
      (c) =>
        c.course_code.toLowerCase().includes(q) ||
        c.course_name.toLowerCase().includes(q)
    )
  }, [filter, programme])

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const sharePage = async () => {
    if (!programme || !navigator.share) return
    await navigator.share({
      title: programme.programme,
      text: `Browse IGNOU previous papers for ${programme.programme}`,
      url: window.location.href,
    })
  }

  return (
    <>
      <SlidingNavbar />
      <main className="min-h-screen bg-black text-white">
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-blue-900/20 blur-3xl" />
          <div className="absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-indigo-900/15 blur-3xl" />
        </div>

        <section className="relative z-10 mx-auto max-w-5xl px-4 py-7 sm:px-6">
          {/* Outer wrapper card */}
          <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-5 shadow-xl backdrop-blur-lg">
            {/* Breadcrumb */}
            <div className="mb-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href="/previouspapers" className="text-xs text-slate-500 hover:text-slate-300">
                        Previous Papers
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-xs text-slate-300">
                      {programme?.programmeCode ?? 'Programme'}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {loading ? (
              <div className="flex items-center gap-2 py-10 text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading programme details…</span>
              </div>
            ) : error ? (
              <div className="flex items-center gap-2 rounded-lg border border-red-700/30 bg-red-950/50 px-4 py-3 text-sm text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            ) : programme ? (
              <div className="space-y-4">
                {/* Programme header */}
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">
                        Programme
                      </p>
                      <h1 className="text-2xl font-bold tracking-tight text-white">
                        {programme.programme}
                      </h1>
                      <p className="mt-1 text-xs text-slate-400">
                        {programme.totalCourses} courses · {programme.totalPapers} papers · latest {programme.latestYear}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        onClick={sharePage}
                        disabled={typeof navigator !== 'undefined' && !navigator.share}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700 disabled:opacity-40"
                      >
                        <Share2 className="h-3 w-3" /> Share
                      </button>
                      <button
                        onClick={copyLink}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700"
                      >
                        <Copy className="h-3 w-3" />
                        {copied ? 'Copied!' : 'Copy link'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Search within programme */}
                <div className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">
                        Search within programme
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">Filter by course code or subject name.</p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                      <input
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder="Search courses"
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500/30"
                      />
                    </div>
                  </div>
                </div>

                {/* Course grid */}
                {filteredCourses.length ? (
                  <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredCourses.map((course) => (
                      <Link
                        key={course.courseSlug}
                        href={`/previouspapers/course/${course.courseSlug}`}
                        className="group flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3.5 transition hover:border-slate-600 hover:bg-slate-800/60"
                      >
                        <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300 group-hover:bg-slate-700">
                          {course.course_code}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">{course.course_name}</p>
                          <p className="text-xs text-slate-500">
                            {course.totalPapers} papers · {course.earliestYear ?? course.latestYear}–{course.latestYear}
                          </p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-700 group-hover:text-slate-400 transition" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-slate-900 py-10 text-center text-sm text-slate-500">
                    No courses match your filter. Try a different code or subject name.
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
