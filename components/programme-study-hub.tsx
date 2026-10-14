"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Bell,
  BookOpen,
  ChevronDown,
  ClipboardList,
  Download,
  Eye,
  FileText,
  Grid2X2,
  HelpCircle,
  Home,
  Library,
  Menu,
  MoreHorizontal,
  NotebookText,
  Repeat2,
  Search,
  ShieldCheck,
  SquareLibrary,
  UserCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { previousPapersCoursePath } from "@/lib/previous-paper-routes"

type HubSubject = {
  code: string
  name: string
  count?: number
  paperCount?: number
  latestYear?: string
  earliestYear?: string
}

type HubSemester = {
  id: string
  name: string
  subjects: HubSubject[]
}

type HubMode = "all" | "assignments" | "notes" | "papers" | "books"

type ProgrammeStudyHubProps = {
  programmeCode: string
  programmeName: string
  programSlug: string
  semesters: HubSemester[]
  mode?: HubMode
  initialQuery?: string
  initialSemesterId?: string
}

function semesterRoute(programSlug: string, semester: HubSemester, subject: HubSubject, type: "assignments" | "notes") {
  return `/${type}/${programSlug}/${programSlug}-${semester.id}-${subject.code.toLowerCase()}`
}

const modeCopy: Record<HubMode, { title: string; search: string; active: string; subtitle: string; primary: string }> = {
  all: {
    title: "All Study Materials in",
    search: "Search course code...",
    active: "Study Material",
    subtitle: "Study Material",
    primary: "Open",
  },
  assignments: {
    title: "Assignments in",
    search: "Search assignments...",
    active: "Assignments",
    subtitle: "Assignment 2024-25",
    primary: "Download",
  },
  notes: {
    title: "Notes in",
    search: "Search notes...",
    active: "Notes",
    subtitle: "Study Notes",
    primary: "Download",
  },
  papers: {
    title: "Previous Papers in",
    search: "Search question papers...",
    active: "Previous Papers",
    subtitle: "Previous Papers",
    primary: "Papers",
  },
  books: {
    title: "Books in",
    search: "Search books...",
    active: "Books",
    subtitle: "Books",
    primary: "Open",
  },
}

export function ProgrammeStudyHub({
  programmeCode,
  programmeName,
  programSlug,
  semesters,
  mode = "all",
  initialQuery = "",
  initialSemesterId,
}: ProgrammeStudyHubProps) {
  const [activeSemesterId, setActiveSemesterId] = useState(initialSemesterId || semesters[0]?.id || "")
  const [query, setQuery] = useState(initialQuery)
  const activeSemester = semesters.find((semester) => semester.id === activeSemesterId) || semesters[0]
  const selectedSemester = activeSemester || { id: "all", name: "All Courses", subjects: [] }
  const copy = modeCopy[mode]

  const filteredSubjects = useMemo(() => {
    const value = query.trim().toLowerCase()
    const subjects = selectedSemester.subjects
    if (!value) return subjects
    return subjects.filter((subject) => `${subject.code} ${subject.name}`.toLowerCase().includes(value))
  }, [query, selectedSemester.subjects])

  const totalCourses = semesters.reduce((sum, semester) => sum + semester.subjects.length, 0)
  const totalItems = semesters.reduce(
    (sum, semester) => sum + semester.subjects.reduce((inner, subject) => inner + (subject.count || subject.paperCount || 1), 0),
    0
  )

  const sidebarLinks = [
    { label: "Dashboard", icon: Home, href: `/browse/${programSlug}` },
    { label: "Study Material", icon: SquareLibrary, href: `/browse/${programSlug}` },
    { label: "Previous Papers", icon: FileText, href: `/ignou-previous-year-question-papers/programme/${programSlug}` },
    { label: "Books", icon: Library, href: "/study-materials" },
    { label: "Notes", icon: NotebookText, href: `/notes/${programSlug}` },
    { label: "Assignments", icon: ClipboardList, href: `/assignments/${programSlug}` },
    { label: "Question Papers", icon: Grid2X2, href: `/ignou-previous-year-question-papers/programme/${programSlug}` },
    { label: "Notifications", icon: Bell, href: "/examupdates" },
    { label: "My Downloads", icon: Download, href: "/downloads" },
    { label: "Help & Support", icon: HelpCircle, href: "/support" },
  ]

  const resourceTabs = [
    { label: "Assignments", icon: ClipboardList, href: `/assignments/${programSlug}`, active: mode === "assignments" || mode === "all" },
    { label: "Books", icon: BookOpen, href: "/study-materials", active: mode === "books" },
    { label: "Notes", icon: NotebookText, href: `/notes/${programSlug}`, active: mode === "notes" },
    { label: "Other", icon: Grid2X2, href: `/ignou-previous-year-question-papers/programme/${programSlug}`, active: mode === "papers" },
  ]

  const bottomNav = [
    { label: "Home", icon: Home, href: "/" },
    { label: "Study Material", icon: BookOpen, href: `/browse/${programSlug}` },
    { label: "Previous Papers", icon: FileText, href: `/ignou-previous-year-question-papers/programme/${programSlug}` },
    { label: "My Downloads", icon: Download, href: "/downloads" },
    { label: "More", icon: MoreHorizontal, href: "/resources" },
  ]

  const resourceHref = (subject: HubSubject) => {
    if (mode === "papers") return previousPapersCoursePath(subject.code.toLowerCase())
    if (mode === "assignments") return semesterRoute(programSlug, selectedSemester, subject, "assignments")
    if (mode === "notes") return semesterRoute(programSlug, selectedSemester, subject, "notes")
    return `/browse/course/${subject.code.toLowerCase()}`
  }

  return (
    <main className="min-h-screen bg-[#f6f8fc] pb-16 text-slate-950 lg:pb-0">
      <header className="bg-white lg:border-b lg:border-slate-200">
        <div className="mx-auto hidden max-w-[1500px] items-center gap-3 px-3 py-2 lg:flex">
          <Link href="/" className="flex min-w-[190px] items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <SquareLibrary className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-black tracking-wide">IGNOU STUDY HUB</p>
              <p className="text-[10px] text-slate-500">Your Success, Our Resources</p>
            </div>
          </Link>

          <div className="relative w-full max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 pr-9 text-xs outline-none focus:border-blue-400"
              placeholder="Search for courses, books, notes..."
            />
          </div>

          <nav className="ml-auto flex items-center gap-6 text-xs font-semibold text-slate-700">
            <Link href="/" className="hover:text-blue-700">Home</Link>
            <Link href="/study-materials" className="border-b-2 border-blue-600 py-3 text-blue-700">Study Material</Link>
            <Link href="/ignou-previous-year-question-papers" className="hover:text-blue-700">Previous Papers</Link>
            <Link href="/results" className="hover:text-blue-700">Results</Link>
            <Link href="/resources" className="inline-flex items-center gap-1 hover:text-blue-700">
              More <ChevronDown className="h-3 w-3" />
            </Link>
            <UserCircle className="h-8 w-8 text-slate-500" />
          </nav>
        </div>

        <div className="mx-auto max-w-[860px] px-3 pb-2 pt-3 lg:hidden">
          <div className="flex items-center gap-3">
            <button className="flex h-9 w-9 items-center justify-center rounded-md text-slate-900" aria-label="Open menu">
              <Menu className="h-6 w-6" />
            </button>
            <Link href="/" className="flex min-w-0 flex-1 items-center gap-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <SquareLibrary className="h-6 w-6" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-base font-black tracking-wide">IGNOU STUDY HUB</p>
                <p className="truncate text-xs font-medium text-slate-500">Your Success, Our Resources</p>
              </div>
            </Link>
            <button className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-900" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-blue-600" />
            </button>
            <UserCircle className="h-9 w-9 text-slate-500" />
          </div>
          <div className="relative mt-3">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-700" />
            <input
              className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-12 pr-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-blue-400"
              placeholder="Search for courses, books, notes..."
            />
          </div>
        </div>
      </header>

      <section className="px-3 pb-3 lg:bg-gradient-to-r lg:from-slate-950 lg:via-blue-950 lg:to-slate-900 lg:px-0 lg:pb-0">
        <div className="relative mx-auto max-w-[1500px] overflow-hidden rounded-xl bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white shadow-sm lg:grid lg:rounded-none lg:bg-none lg:shadow-none lg:grid-cols-[1fr_360px]">
          <div className="px-4 py-5 lg:px-6 lg:py-6">
            <p className="text-sm text-blue-100">
              Welcome to <span className="font-semibold text-blue-300">IGNOU Study Hub</span>
            </p>
            <h1 className="mt-2 max-w-[430px] text-[28px] font-black leading-tight md:text-4xl">
              {copy.title} <span className="text-blue-400">One Place</span>
            </h1>
            <p className="mt-3 max-w-[450px] text-sm font-medium leading-6 text-slate-100">
              Access Assignments, Books, Notes and more for your programme. Anytime, Anywhere.
            </p>
            <div className="mt-3 flex gap-1.5 lg:hidden">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/50" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/50" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/50" />
            </div>
          </div>
          <div className="hidden items-end justify-end lg:flex">
            <div className="mb-5 mr-6 rounded-xl border border-white/10 bg-white/10 px-5 py-4 text-right shadow-xl">
              <p className="text-3xl font-black">{totalItems}</p>
              <p className="text-xs text-blue-100">resources mapped</p>
            </div>
          </div>
          <img
            src="/study-deals/books.png"
            alt=""
            className="absolute right-2 top-14 h-32 w-36 object-contain opacity-90 sm:right-6 sm:top-10 sm:h-36 sm:w-40 lg:right-20 lg:top-8 lg:h-44 lg:w-52"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1500px] px-3 lg:px-0">
        <div className="mb-3 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm lg:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
              <SquareLibrary className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black uppercase tracking-wide text-blue-600">Selected Programme</p>
              <p className="truncate text-sm font-black text-slate-950">{programmeCode} - {programmeName}</p>
            </div>
            <ChevronDown className="h-5 w-5 text-slate-900" />
          </div>
        </div>

        <div className="grid gap-0 rounded-t-lg border border-slate-200 bg-white lg:grid-cols-[290px_1fr]">
          <aside className="hidden border-r border-slate-200 bg-slate-50/80 p-3 lg:block">
            <div className="mb-3">
              <p className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-700">
                <SquareLibrary className="h-4 w-4 text-blue-600" />
                Select Programme
              </p>
              <button className="flex w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-left text-xs font-semibold text-slate-800 shadow-sm">
                <span className="line-clamp-2">{programmeCode} - {programmeName}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
              </button>
            </div>

            <nav className="grid gap-1">
              {sidebarLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-xs font-semibold transition hover:bg-blue-50 hover:text-blue-700 ${
                    item.label === copy.active || (mode === "papers" && item.label === "Question Papers")
                      ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100"
                      : "text-slate-600"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-5 rounded-lg border border-orange-100 bg-gradient-to-br from-orange-50 to-violet-50 p-3">
              <p className="text-sm font-black text-orange-700">Unlock Premium</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">Premium content and exclusive downloads.</p>
              <Link href="/materials" className="mt-3 inline-flex h-8 w-full items-center justify-center rounded-md bg-gradient-to-r from-blue-600 to-violet-600 text-xs font-black text-white">
                Go Premium
              </Link>
            </div>
          </aside>

          <section className="p-0 lg:p-4">
            <div className="hidden items-center justify-between gap-3 lg:mb-3 lg:flex">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-950">{programmeCode} - {programmeName}</h2>
                  <p className="text-xs text-slate-500">{totalCourses} course codes arranged semester-wise</p>
                </div>
              </div>
              <Button asChild variant="outline" className="h-8 rounded-md text-xs">
                <Link href="/browse">
                  <Repeat2 className="mr-2 h-4 w-4" />
                  Change Programme
                </Link>
              </Button>
            </div>

            <div className="border-slate-200 bg-white p-2 lg:rounded-lg lg:border lg:p-3">
              <div className="mb-2 grid grid-cols-4 border-b border-slate-200 lg:hidden">
                {resourceTabs.map((tab) => (
                  <Link
                    key={tab.label}
                    href={tab.href}
                    className={`flex items-center justify-center gap-1.5 border-b-2 px-1 py-2 text-xs font-black ${
                      tab.active ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500"
                    }`}
                  >
                    <tab.icon className="h-4 w-4" />
                    <span className="truncate">{tab.label}</span>
                  </Link>
                ))}
              </div>

              <div className="flex gap-2 overflow-x-auto border-b border-slate-100 pb-2">
                {semesters.map((semester) => {
                  const active = semester.id === activeSemesterId
                  return (
                    <button
                      key={semester.id}
                      type="button"
                      onClick={() => setActiveSemesterId(semester.id)}
                      className={`min-w-[104px] rounded-md px-2.5 py-1.5 text-xs font-black transition lg:min-w-[124px] lg:py-2 ${
                        active
                          ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                          : "text-slate-500 hover:bg-slate-50 hover:text-blue-700"
                      }`}
                    >
                      {semester.name}
                      <span className="ml-1.5 rounded-full bg-white px-1.5 py-0.5 text-[10px] text-slate-500 ring-1 ring-slate-200">
                        {semester.subjects.length}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2 lg:grid-cols-[170px_170px_170px_1fr]">
                <select className="h-9 min-w-0 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700">
                  <option>{selectedSemester.name}</option>
                </select>
                <select className="h-9 min-w-0 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700">
                  <option>All Courses</option>
                </select>
                <select className="h-9 min-w-0 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700">
                  <option>Sort: Latest</option>
                </select>
                <div className="relative col-span-3 lg:col-span-1">
                  <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={copy.search}
                    className="h-9 w-full rounded-md border border-slate-200 px-3 pr-9 text-xs outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="mt-2 grid gap-1.5 lg:gap-2">
                {filteredSubjects.map((subject, index) => {
                  const href = resourceHref(subject)
                  const itemCount = subject.count || subject.paperCount || 1
                  const size = itemCount > 1 ? `${itemCount} items` : `${(0.8 + (index % 5) * 0.2).toFixed(1)} MB`
                  const date = subject.latestYear || `${String(12 - (index % 6)).padStart(2, "0")} May 2024`

                  return (
                    <article
                      key={`${activeSemester?.id}-${subject.code}`}
                      className="grid grid-cols-[50px_minmax(0,1fr)_104px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-2 shadow-sm transition hover:border-blue-200 hover:shadow-md lg:grid-cols-[50px_1fr_110px_250px] lg:px-3"
                    >
                      <div className="flex h-11 w-10 flex-col items-center justify-end rounded-md bg-red-50 text-[10px] font-black text-red-600 ring-1 ring-red-100">
                        <FileText className="mb-0.5 h-5 w-5 text-red-300" />
                        <span className="w-full rounded-b-md bg-red-600 py-0.5 text-center text-[10px] text-white">PDF</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <h3 className="truncate text-sm font-black text-slate-900">{subject.code}</h3>
                        </div>
                        <p className="line-clamp-2 text-xs font-medium leading-4 text-slate-800 lg:truncate">{subject.name}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1">
                          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">{selectedSemester.name}</span>
                          <span className="text-[11px] text-slate-500">{copy.subtitle}</span>
                        </div>
                      </div>
                      <div className="hidden border-l border-slate-100 pl-3 text-xs text-slate-600 lg:block">
                        <p>{size}</p>
                        <p>{date}</p>
                      </div>
                      <div className="flex flex-col gap-1.5 lg:flex-row lg:justify-end">
                        <Button asChild variant="outline" className="h-8 rounded-md border-blue-200 px-2 text-xs font-black text-blue-700">
                          <Link href={href}>
                            <Eye className="mr-1 h-3.5 w-3.5" />
                            View
                          </Link>
                        </Button>
                        <Button asChild className="h-8 rounded-md bg-blue-600 px-2 text-xs font-black text-white hover:bg-blue-700">
                          <Link href={href}>
                            <Download className="mr-1 h-3.5 w-3.5" />
                            {copy.primary}
                          </Link>
                        </Button>
                      </div>
                    </article>
                  )
                })}
              </div>

              {filteredSubjects.length === 0 && (
                <div className="rounded-md border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
                  No course code found in this semester.
                </div>
              )}
            </div>

            <div className="mx-2 mt-2 hidden items-center justify-center rounded-md bg-slate-50 px-3 py-2 text-center text-[11px] font-medium text-slate-500 lg:flex">
              <ShieldCheck className="mr-2 h-4 w-4 text-blue-600" />
              Compact semester-wise layout <span className="mx-2">-</span> Course-code first <span className="mx-2">-</span> Works for notes, assignments and papers
            </div>
          </section>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-2 pt-1 shadow-[0_-4px_18px_rgba(15,23,42,0.10)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-[860px] grid-cols-5">
          {bottomNav.map((item) => {
            const active = item.label === "Study Material" && mode !== "papers"
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 rounded-md px-1 py-1 text-[11px] font-semibold ${
                  active ? "text-blue-700" : "text-slate-500"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </main>
  )
}
