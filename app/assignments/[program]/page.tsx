import type { Metadata } from "next"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { GraduationCap, ArrowLeft, Download, IndianRupee, CheckCircle } from "lucide-react"
import Link from "next/link"
import { getAllProgrammes, findProgramme, getProgrammeSemesters } from "@/lib/programmes"
import {
  getMaterialCountsByProgramme,
  getMaterialListings,
} from "@/lib/materials"
import AssignmentsProgramClient from "./client"
import { getMaterialPath } from "@/lib/seo"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

type MaterialRow = Awaited<ReturnType<typeof getMaterialListings>>[number]

/* ── Metadata ────────────────────────────────────────────────────────────── */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ program: string }>
}): Promise<Metadata> {
  const { program } = await params
  const programName = program.toUpperCase()
  return {
    title: `${programName} IGNOU Assignments – Solved PDFs by Semester`,
    description: `Download ${programName} IGNOU solved assignments by semester and course code. Browse assignment PDFs and solutions for ${programName}.`,
    keywords: [
      `${programName} IGNOU assignment`,
      `${programName} solved assignment`,
      "IGNOU assignments",
      "IGNOU assignment PDF",
    ],
    alternates: { canonical: `/assignments/${program}` },
    openGraph: {
      title: `${programName} IGNOU Assignments`,
      description: `Semester-wise IGNOU solved assignments for ${programName}.`,
      type: "website",
      url: `/assignments/${program}`,
    },
  }
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default async function ProgramPage({
  params,
}: {
  params: Promise<{ program: string }>
}) {
  const { program: programSlug } = await params
  const programName = programSlug.toUpperCase()

  const programmes = getAllProgrammes()
  const prog = findProgramme(programmes, programName)

  /* ── Fallback: programme not in static JSON ── */
  if (!prog) {
    const dbAssignments = await getMaterialListings("assignment", "approved", programName)

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <SlidingNavbar />
        <div className="bg-white border-b shadow-sm">
          <div className="container mx-auto px-4 py-4 lg:py-6">
            <Link
              href="/assignments"
              className="mb-4 inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Programs
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                <GraduationCap className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 lg:text-2xl">{programName}</h1>
                <p className="text-sm text-gray-500">
                  {dbAssignments.length} assignment{dbAssignments.length !== 1 ? "s" : ""} available
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-6">
          {dbAssignments.length === 0 ? (
            <div className="py-16 text-center">
              <GraduationCap className="mx-auto mb-4 h-16 w-16 text-gray-200" />
              <h3 className="mb-2 text-lg font-semibold text-gray-900">No assignments found</h3>
              <p className="mb-6 text-sm text-gray-500">
                No assignments available for {programName} yet.
              </p>
              <Link
                href="/assignments"
                className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Back to Assignments
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dbAssignments.map((a: MaterialRow) => (
                <article
                  key={a.id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <Link
                    href={getMaterialPath(a)}
                    className="block h-32 overflow-hidden bg-gray-50"
                  >
                    <img
                      src={materialThumbnailSrc(a) || "/placeholder.svg"}
                      alt={a.title}
                      className="h-full w-full object-cover transition hover:scale-105"
                    />
                  </Link>
                  <div className="p-4">
                    <div className="mb-2 flex flex-wrap gap-1.5 text-xs">
                      <span className="rounded-md bg-violet-50 px-2 py-0.5 font-medium text-violet-700">
                        {a.material_type}
                      </span>
                      {a.course_code && (
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-700">
                          {a.course_code}
                        </span>
                      )}
                    </div>
                    <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">
                      {a.title}
                    </h3>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-blue-600">
                        {a.price_paise === 0 ? "Free" : `₹${a.price_paise / 100}`}
                      </span>
                      {a.price_paise > 0 ? (
                        <Link
                          href={getMaterialPath(a)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                        >
                          <IndianRupee className="h-3 w-3" /> Buy
                        </Link>
                      ) : (
                        <a
                          href={`/api/materials/${a.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-green-700"
                        >
                          <Download className="h-3 w-3" /> Download
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  /* ── Normal path: programme exists in JSON ── */
  const allSemesters = getProgrammeSemesters(prog)
  const dbRows = await getMaterialCountsByProgramme(programName, "assignment")

  /* Build dbCounts map: courseCode → count */
  const dbCounts: Record<string, number> = {}
  const dbCodeSemester: Record<string, string> = {}
  for (const row of dbRows) {
    if (row.course_code) {
      const code = row.course_code.toUpperCase()
      dbCounts[code] = (dbCounts[code] ?? 0) + parseInt(row.count, 10)
      if (row.semester && !dbCodeSemester[code]) dbCodeSemester[code] = row.semester
    }
  }

  /* Filter to semesters that have at least 1 DB match */
  const matchedCodes = new Set<string>()
  const filteredSemesters = allSemesters.filter((sem) => {
    const hasMatch = sem.subjects.some(
      (s) => (dbCounts[s.code.toUpperCase()] ?? 0) > 0
    )
    if (hasMatch) {
      sem.subjects.forEach((s) => {
        if ((dbCounts[s.code.toUpperCase()] ?? 0) > 0) {
          matchedCodes.add(s.code.toUpperCase())
        }
      })
    }
    return hasMatch
  })

  /* Add DB codes that weren't in the static JSON (extra uploads) */
  const unmatchedCodes = Object.keys(dbCounts).filter((c) => !matchedCodes.has(c))
  const extraSemesterMap = new Map<string, { code: string; name: string }[]>()
  const otherSubjects: { code: string; name: string }[] = []

  for (const code of unmatchedCodes) {
    const course = prog.courses.find(
      (c) => c.course_code?.toUpperCase() === code
    )
    const subject = { code, name: course?.course_title ?? code }
    const semLabel = dbCodeSemester[code]
    if (semLabel) {
      if (!extraSemesterMap.has(semLabel)) extraSemesterMap.set(semLabel, [])
      extraSemesterMap.get(semLabel)!.push(subject)
    } else {
      otherSubjects.push(subject)
    }
  }

  for (const [semLabel, subjects] of extraSemesterMap.entries()) {
    const semId = semLabel.toLowerCase().replace(/\s+/g, "-")
    const existing = filteredSemesters.find((s) => s.id === semId)
    if (existing) {
      existing.subjects.push(...subjects)
    } else {
      filteredSemesters.push({ id: semId, name: semLabel, subjects })
    }
  }
  if (otherSubjects.length > 0) {
    filteredSemesters.push({ id: "other", name: "Other", subjects: otherSubjects })
  }

  /* Fall back to all semesters if DB has no approved assignments yet */
  const semestersToShow =
    filteredSemesters.length > 0 ? filteredSemesters : allSemesters

  /* Pre-fetch materials for the first semester so the page isn't empty on load */
  const firstSemSubjectCodes = semestersToShow[0]?.subjects.map((s) => s.code) ?? []
  const allProgramMaterials = await getMaterialListings(
    "assignment",
    "approved",
    programName,
    undefined,
    undefined,
    "created_at",
    40
  )
  const initialMaterials = allProgramMaterials.filter(
    (m: MaterialRow) =>
      !m.course_code ||
      firstSemSubjectCodes
        .map((c) => c.toUpperCase())
        .includes((m.course_code ?? "").toUpperCase())
  )

  const programmeData = {
    code: prog.programme_code,
    name: prog.title,
    semesters: semestersToShow,
  }

  const totalMaterials = Object.values(dbCounts).reduce((a, b) => a + b, 0)
  const totalCourses = Object.keys(dbCounts).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

      {/* ── Header ── */}
      <div className="bg-white border-b shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 lg:py-6">
          {/* Back link */}
          <Link
            href="/assignments"
            className="mb-4 inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Programs
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Left: programme info */}
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 shadow-lg shadow-violet-200">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black text-gray-900 lg:text-2xl">
                  {programName}
                </h1>
                <p className="text-sm text-gray-500">{prog.title}</p>
              </div>
            </div>

            {/* Right: stats */}
            <div className="flex gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-center">
                <p className="text-lg font-black text-violet-600">{totalCourses}</p>
                <p className="text-[11px] text-slate-500">Courses</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-center">
                <p className="text-lg font-black text-blue-600">{totalMaterials}</p>
                <p className="text-[11px] text-slate-500">Materials</p>
              </div>
            </div>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Select a semester to view available subjects and assignments
          </p>

          {/* Trust badges */}
          <div className="mt-3 flex flex-wrap gap-3">
            {[
              "Verified resources",
              "Organised by semester",
              "Updated regularly",
            ].map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-[11px] font-semibold text-green-700 ring-1 ring-green-100"
              >
                <CheckCircle className="h-3 w-3" /> {badge}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Interactive semester + subject browser ── */}
      <AssignmentsProgramClient
        programmeData={programmeData}
        dbCounts={dbCounts}
        programSlug={programSlug}
        initialMaterials={initialMaterials as any}
      />
    </div>
  )
}
