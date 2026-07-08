'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { Search, X, ChevronRight, Loader2 } from 'lucide-react'
import Fuse from 'fuse.js'
import { previousPapersCoursePath, previousPapersProgrammePath } from '@/lib/previous-paper-routes'

interface ProgrammeOption {
  programme: string
  programmeCode: string
  programmeSlug: string
  totalCourses: number
  totalPapers: number
  latestYear: string
  earliestYear?: string
}

interface CourseOption {
  course_code: string
  course_name: string
  courseSlug: string
  programme: string
  programmeCode: string
  programmeSlug: string
  totalPapers: number
  latestYear: string
  earliestYear?: string
}

interface IndexResponse {
  programmes: ProgrammeOption[]
  courses: CourseOption[]
  popularProgrammes: ProgrammeOption[]
  popularCourses: CourseOption[]
}

type Suggestion =
  | ({ type: 'programme' } & ProgrammeOption)
  | ({ type: 'course' } & CourseOption)

const normalizeQuery = (value: string) => value.trim().toLowerCase()

const scoreSuggestion = (suggestion: Suggestion, query: string) => {
  const q = normalizeQuery(query)
  const code = normalizeQuery(
    suggestion.type === 'programme' ? suggestion.programmeCode : suggestion.course_code
  )
  const name = normalizeQuery(
    suggestion.type === 'programme' ? suggestion.programme : suggestion.course_name
  )
  if (code === q) return 0
  if (name === q) return 1
  if (code.startsWith(q)) return 2
  if (name.startsWith(q)) return 3
  if (code.includes(q)) return 4
  if (name.includes(q)) return 5
  return 10
}

export default function PreviousPapersHome() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [programmes, setProgrammes] = useState<ProgrammeOption[]>([])
  const [courses, setCourses] = useState<CourseOption[]>([])
  const [popularProgrammes, setPopularProgrammes] = useState<ProgrammeOption[]>([])
  const [popularCourses, setPopularCourses] = useState<CourseOption[]>([])

  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchIndex = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/previouspapers/index')
        const data = (await response.json()) as IndexResponse
        setProgrammes(data.programmes)
        setCourses(data.courses)
        setPopularProgrammes(data.popularProgrammes)
        setPopularCourses(data.popularCourses)
      } catch {
        setError('Unable to load question paper index. Please refresh.')
      } finally {
        setLoading(false)
      }
    }
    fetchIndex()
  }, [])

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const programmeFuse = useMemo(() => {
    if (!programmes.length) return null
    return new Fuse(programmes, {
      keys: [
        { name: 'programmeCode', weight: 0.7 },
        { name: 'programme', weight: 0.3 },
      ],
      threshold: 0.3,
      ignoreLocation: true,
      minMatchCharLength: 1,
      includeScore: true,
    })
  }, [programmes])

  const courseFuse = useMemo(() => {
    if (!courses.length) return null
    return new Fuse(courses, {
      keys: [
        { name: 'course_code', weight: 0.55 },
        { name: 'course_name', weight: 0.35 },
        { name: 'programmeCode', weight: 0.1 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
      minMatchCharLength: 1,
      includeScore: true,
    })
  }, [courses])

  const suggestions = useMemo(() => {
    const q = normalizeQuery(query)
    if (!q || !programmeFuse || !courseFuse) return []
    const programmeResults = programmeFuse
      .search(q, { limit: 5 })
      .map((r) => ({ type: 'programme' as const, ...r.item, score: r.score ?? 1 }))
    const courseResults = courseFuse
      .search(q, { limit: 5 })
      .map((r) => ({ type: 'course' as const, ...r.item, score: r.score ?? 1 }))
    return [...programmeResults, ...courseResults]
      .sort((a, b) => {
        const diff = scoreSuggestion(a, q) - scoreSuggestion(b, q)
        return diff !== 0 ? diff : (a.score ?? 0) - (b.score ?? 0)
      })
      .slice(0, 8)
  }, [courseFuse, programmeFuse, query])

  const exactMatch = useMemo(() => {
    const q = normalizeQuery(query)
    const prog = programmes.find(
      (p) => normalizeQuery(p.programmeCode) === q || normalizeQuery(p.programme) === q
    )
    if (prog) return { type: 'programme' as const, ...prog }
    const c = courses.find(
      (c) => normalizeQuery(c.course_code) === q || normalizeQuery(c.course_name) === q
    )
    if (c) return { type: 'course' as const, ...c }
    return null
  }, [programmes, courses, query])

  const handleSelect = (s: Suggestion) => {
    setQuery('')
    setShowDropdown(false)
    if (s.type === 'programme') {
      router.push(previousPapersProgrammePath(s.programmeSlug))
    } else {
      router.push(previousPapersCoursePath(s.courseSlug))
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || !suggestions.length) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlightIdx((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlightIdx((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter' && highlightIdx >= 0) {
      handleSelect(suggestions[highlightIdx])
    } else if (event.key === 'Escape') {
      setShowDropdown(false)
    }
  }

  const quickSearchTerms = ['BCA', 'MCA', 'BCOM', 'BA', 'MCS-011', 'BCS-011']

  return (
    <>
      <SlidingNavbar />
      <main className="min-h-screen bg-black text-white">
        {/* bg blobs */}
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-blue-900/20 blur-3xl" />
          <div className="absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-indigo-900/20 blur-3xl" />
        </div>

        {/* ── Full-width on mobile, capped on sm+ ── */}
        <section className="relative z-10 w-full px-0 py-0 sm:mx-auto sm:max-w-5xl sm:px-6 sm:py-8">

          {/* ── Hero Search Card ── */}
          <div className="mb-0 border-b border-white/10 bg-white/5 px-4 py-6 shadow-xl shadow-black/20 backdrop-blur-lg sm:mb-6 sm:rounded-2xl sm:border sm:px-6 sm:py-7">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.35em] text-slate-500">
              IGNOU Previous Papers
            </p>
            <h1 className="mb-1 text-xl font-bold leading-snug tracking-tight text-white sm:text-3xl">
              Download IGNOU previous year question papers PDF
            </h1>
            <p className="mb-5 text-sm text-slate-400">
              Search IGNOU TEE question papers by programme, course code, subject name, year, and session.
            </p>

            {/* Search input */}
            <div ref={dropdownRef} className="relative">
              <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 shadow-inner">
                <Search className="h-4 w-4 shrink-0 text-slate-500" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setShowDropdown(Boolean(e.target.value.trim()))
                    setHighlightIdx(-1)
                  }}
                  onFocus={() => setShowDropdown(Boolean(query.trim()))}
                  onKeyDown={handleKeyDown}
                  placeholder="Search programme, course code, or subject name"
                  className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
                  aria-label="Search programmes and courses"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => { setQuery(''); setShowDropdown(false); inputRef.current?.focus() }}
                    className="rounded-full p-1 text-slate-500 transition hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Dropdown */}
              {showDropdown && query.trim() && (
                <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-slate-700 bg-slate-950 shadow-2xl backdrop-blur-xl">
                  {suggestions.length ? (
                    <>
                      {suggestions.map((s, idx) => (
                        <button
                          key={`${s.type}-${s.type === 'programme' ? s.programmeSlug : s.courseSlug}`}
                          type="button"
                          onClick={() => handleSelect(s)}
                          className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                            idx === highlightIdx
                              ? 'bg-slate-800 text-white'
                              : 'text-slate-200 hover:bg-slate-900'
                          }`}
                        >
                          <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                            {s.type === 'programme' ? s.programmeCode : s.course_code}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-white">
                              {s.type === 'programme' ? s.programme : s.course_name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {s.type === 'programme'
                                ? `${s.totalCourses} courses · ${s.totalPapers} papers`
                                : `${s.programmeCode} · ${s.totalPapers} papers`}
                            </p>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                        </button>
                      ))}
                      <div className="border-t border-slate-800 px-4 py-2">
                        <button
                          type="button"
                          onClick={() => exactMatch && handleSelect(exactMatch)}
                          disabled={!exactMatch}
                          className="text-xs text-slate-500 hover:text-slate-300 transition disabled:opacity-40"
                        >
                          View all results for &quot;{query}&quot; →
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="px-4 py-5 text-center text-sm text-slate-500">
                      No matching programme or course found.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick searches */}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-600">Recommended:</span>
                {quickSearchTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => { setQuery(term); setShowDropdown(true); inputRef.current?.focus() }}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 transition hover:border-slate-600 hover:text-white"
                  >
                    {term}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => exactMatch && handleSelect(exactMatch)}
                disabled={!exactMatch}
                className="self-start rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-40 sm:self-auto"
              >
                Go to exact match
              </button>
            </div>
          </div>

          {/* ── Info cards ── */}
          <div className="mb-0 grid gap-0 sm:mb-6 sm:gap-3 sm:grid-cols-2">
            <div className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border">
              <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">Programmes</p>
              <h2 className="text-base font-semibold text-white">Browse by programme</h2>
              <p className="mt-1 text-xs text-slate-400">
                Open programme-wise IGNOU previous year question papers for BCA, MCA, BCOM, BAG, MCOM, and more.
              </p>
            </div>
            <div className="border-b border-slate-800 bg-slate-900 px-4 py-4 sm:rounded-xl sm:border">
              <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">Courses</p>
              <h2 className="text-base font-semibold text-white">Search by course code or subject name</h2>
              <p className="mt-1 text-xs text-slate-400">
                Find course-wise IGNOU question paper PDFs quickly and view papers grouped by June and December TEE sessions.
              </p>
            </div>
          </div>

          {/* ── Popular lists ── */}
          <section className="mb-0 border-b border-slate-800 bg-slate-900 px-4 py-4 sm:mb-6 sm:rounded-xl sm:border sm:px-5">
            <h2 className="text-base font-semibold text-white">IGNOU TEE question papers for exam preparation</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Use this archive to download IGNOU previous year question papers PDF for term-end exams. Search by
              programme such as BCA, MCA, BCOM, BAG, or MCOM, or enter a course code like MCS-011, BCS-011, and
              BEGLA-136 to view available June and December papers in one place.
            </p>
          </section>

          {loading ? (
            <div className="grid gap-0 sm:gap-4 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse bg-slate-900 sm:rounded-xl" />
              ))}
            </div>
          ) : error ? (
            <div className="mx-4 my-4 rounded-xl border border-red-700/30 bg-red-950/50 px-4 py-3 text-sm text-red-300 sm:mx-0">{error}</div>
          ) : (
            <div className="grid gap-0 sm:gap-4 sm:grid-cols-2">
              {/* Popular programmes */}
              <div className="border-b border-slate-800 bg-slate-900 sm:rounded-xl sm:border">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">Popular programmes</p>
                    <p className="mt-0.5 text-xs text-slate-400">Based on available question paper counts.</p>
                  </div>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-500">
                    {popularProgrammes.length} items
                  </span>
                </div>
                <div className="divide-y divide-slate-800/60">
                  {popularProgrammes.slice(0, 8).map((p) => (
                    <button
                      key={p.programmeSlug}
                      type="button"
                      onClick={() => handleSelect({ type: 'programme', ...p })}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-800/50"
                    >
                      <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                        {p.programmeCode}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{p.programme}</p>
                        <p className="text-xs text-slate-500">{p.totalCourses} courses · {p.totalPapers} papers</p>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-700" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular courses */}
              <div className="bg-slate-900 sm:rounded-xl sm:border sm:border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.35em] text-slate-500">Popular courses</p>
                    <p className="mt-0.5 text-xs text-slate-400">Jump directly to the most searched course codes.</p>
                  </div>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-500">
                    {popularCourses.length} items
                  </span>
                </div>
                <div className="divide-y divide-slate-800/60">
                  {popularCourses.slice(0, 8).map((c) => (
                    <button
                      key={c.courseSlug}
                      type="button"
                      onClick={() => handleSelect({ type: 'course', ...c })}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-800/50"
                    >
                      <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                        {c.course_code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">{c.course_name}</p>
                        <p className="text-xs text-slate-500">{c.programmeCode} · {c.totalPapers} papers</p>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-700" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  )
}
