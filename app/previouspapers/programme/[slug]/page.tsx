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
import { previousPapersCoursePath, previousPapersPath } from '@/lib/previous-paper-routes'
import { ProgrammeStudyHub } from '@/components/programme-study-hub'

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

interface ProgrammeCatalogEntry {
  programme_code: string
  title: string
  courses: Array<{ course_code: string; course_title: string; semester: string }>
}

export default function PreviousPapersProgrammePage() {
  const params = useParams()
  const slug = params?.slug as string
  const [programme, setProgramme] = useState<ProgrammeSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const [copied, setCopied] = useState(false)
  const [catalog, setCatalog] = useState<ProgrammeCatalogEntry[]>([])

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

  useEffect(() => {
    fetch('/programmes_with_courses.json')
      .then((res) => res.json())
      .then((data: ProgrammeCatalogEntry[]) => setCatalog(Array.isArray(data) ? data : []))
      .catch(() => setCatalog([]))
  }, [])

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

  const hubSemesters = useMemo(() => {
    if (!programme) return []
    const normalize = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '')
    const programmeEntry = catalog.find((item) => {
      const code = normalize(item.programme_code)
      const target = normalize(programme.programmeCode)
      return code === target || code.replace(/NEWOL$|NEW$|OL$/g, '') === target
    })

    if (!programmeEntry) {
      return [{
        id: 'all-courses',
        name: 'All Courses',
        subjects: programme.courses.map((course) => ({
          code: course.course_code,
          name: course.course_name,
          paperCount: course.totalPapers,
          latestYear: course.latestYear,
          earliestYear: course.earliestYear,
        })),
      }]
    }

    const order = ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Yearly 1', 'Yearly 2', 'Other']
    const grouped = new Map<string, ProgrammeCourseItem[]>()
    for (const course of programme.courses) {
      const catalogCourse = programmeEntry.courses.find((item) => normalize(item.course_code) === normalize(course.course_code))
      const semester = catalogCourse?.semester || 'Other'
      if (!grouped.has(semester)) grouped.set(semester, [])
      grouped.get(semester)!.push(course)
    }

    return Array.from(grouped.entries())
      .sort(([a], [b]) => {
        const ai = order.indexOf(a)
        const bi = order.indexOf(b)
        if (ai !== -1 && bi !== -1) return ai - bi
        if (ai !== -1) return -1
        if (bi !== -1) return 1
        return a.localeCompare(b)
      })
      .map(([name, courses]) => ({
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        subjects: courses.map((course) => ({
          code: course.course_code,
          name: course.course_name,
          paperCount: course.totalPapers,
          latestYear: course.latestYear,
          earliestYear: course.earliestYear,
        })),
      }))
  }, [catalog, programme])

  if (!loading && !error && programme) {
    return (
      <>
        <SlidingNavbar />
        <ProgrammeStudyHub
          programmeCode={programme.programmeCode}
          programmeName={programme.programme}
          programSlug={programme.programmeSlug}
          semesters={hubSemesters}
          mode="papers"
        />
      </>
    )
  }

  return (
    <>
      <SlidingNavbar />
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
                    <BreadcrumbPage className="text-xs text-slate-300">
                      {programme?.programmeCode ?? 'Programme'}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {loading ? (
              <div className="flex items-center gap-2 px-4 py-10 text-slate-500 sm:px-0">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading programme details…</span>
              </div>
            ) : error ? (
              <div className="mx-4 my-4 flex items-center gap-2 rounded-lg border border-red-700/30 bg-red-950/50 px-4 py-3 text-sm text-red-300 sm:mx-0">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            ) : programme ? (
              <div className="space-y-0 sm:space-y-4">

                {/* Programme header */}
                <div className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border sm:px-5">
                  {/* Title row */}
                  <div>
                    <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">
                      Programme
                    </p>
                    <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                      IGNOU {programme.programmeCode} Previous Year Question Papers PDF
                    </h1>
                    <p className="mt-1 text-xs text-slate-400">
                      {programme.programme} - {programme.totalCourses} courses, {programme.totalPapers} papers, latest {programme.latestYear}
                    </p>
                  </div>
                  {/* Action buttons — scrollable row on mobile */}
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-0.5 sm:mt-0 sm:absolute sm:right-5 sm:top-5">
                    <button
                      onClick={sharePage}
                      disabled={typeof navigator !== 'undefined' && !navigator.share}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700 disabled:opacity-40"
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
                  </div>
                </div>

                {/* Search within programme */}
                <div className="border-b border-slate-800 bg-slate-900 px-4 py-3 sm:rounded-xl sm:border sm:px-5">
                  <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">
                    Search within programme
                  </p>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                    <input
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      placeholder="Search by course code or subject name"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500/30"
                    />
                  </div>
                </div>

                {/* Course grid */}
                <section className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border sm:px-5">
                  <h2 className="text-base font-semibold text-white">
                    Programme-wise IGNOU previous year question papers
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Browse {programme.programme} question paper PDFs course by course. Each course page groups IGNOU
                    term-end exam papers by year and session so you can practise recent papers first and revise older
                    papers when you need more coverage.
                  </p>
                </section>

                {filteredCourses.length ? (
                  <div className="grid gap-0 sm:gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredCourses.map((course) => (
                      <Link
                        key={course.courseSlug}
                        href={previousPapersCoursePath(course.courseSlug)}
                        className="group flex items-center gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 transition hover:bg-slate-800/60 last:border-b-0 sm:rounded-xl sm:border sm:px-3.5"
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
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-700 transition group-hover:text-slate-400" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-10 text-center text-sm text-slate-500 sm:rounded-xl sm:border sm:border-slate-800 sm:bg-slate-900 sm:px-0">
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
