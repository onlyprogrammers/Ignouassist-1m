import type { Metadata } from "next"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { GraduationCap, ArrowLeft, Download, IndianRupee } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getAllProgrammes, findProgramme, getProgrammeSemesters } from "@/lib/programmes"
import { getMaterialCountsByProgramme, getMaterialListings } from "@/lib/materials"
import AssignmentsProgramClient from "./client"
import { getMaterialPath } from "@/lib/seo"

type MaterialRow = Awaited<ReturnType<typeof getMaterialListings>>[number]

export async function generateMetadata({ params }: { params: Promise<{ program: string }> }): Promise<Metadata> {
  const { program } = await params
  const programName = program.toUpperCase()
  return {
    title: `${programName} IGNOU Assignments - Solved PDF`,
    description: `Download ${programName} IGNOU solved assignments by semester and course code. Browse assignment PDFs and solutions for ${programName}.`,
    keywords: [`${programName} IGNOU assignment`, `${programName} solved assignment`, "IGNOU assignments", "IGNOU assignment PDF"],
    alternates: { canonical: `/assignments/${program}` },
    openGraph: {
      title: `${programName} IGNOU Assignments`,
      description: `Semester wise IGNOU solved assignments for ${programName}.`,
      type: "website",
      url: `/assignments/${program}`,
    },
  }
}

export default async function ProgramPage({ params }: { params: Promise<{ program: string }> }) {
  const { program: programSlug } = await params
  const programName = programSlug.toUpperCase()

  const programmes = getAllProgrammes()
  const prog = findProgramme(programmes, programName)

  if (!prog) {
    const dbAssignments = await getMaterialListings('assignment', 'approved', programName)
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <SlidingNavbar />
        <div className="bg-white border-b shadow-sm">
          <div className="container mx-auto px-4 py-4 lg:py-6">
            <div className="flex items-center gap-2 mb-3">
              <Link href="/assignments" className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm">
                <ArrowLeft className="h-4 w-4" />
                Back to Programs
              </Link>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-100 rounded-full">
                <GraduationCap className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName}</h1>
                <p className="text-sm text-gray-500">{dbAssignments.length} assignment{dbAssignments.length !== 1 ? 's' : ''} available</p>
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-6">
          {dbAssignments.length === 0 ? (
            <div className="text-center py-12">
              <GraduationCap className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
              <p className="text-gray-600 mb-6">No assignments available for {programName} yet.</p>
              <Link href="/assignments"><Button>Back to Assignments</Button></Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dbAssignments.map((a: MaterialRow) => (
                <article key={a.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition">
                  <div className="flex flex-col gap-3">
                    <Link href={getMaterialPath(a)} className="block overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                      <img
                        src={a.thumbnail_url || a.preview_url || "/placeholder.svg"}
                        alt={`${a.title} thumbnail`}
                        className="h-32 w-full object-cover"
                      />
                    </Link>
                    <div>
                      <div className="mb-2 flex flex-wrap gap-2 text-xs text-gray-500">
                        <span className="rounded-md bg-blue-50 px-2 py-1 text-blue-700 font-medium">{a.material_type}</span>
                        {a.programme && <span className="rounded-md bg-gray-100 px-2 py-1">{a.programme.toUpperCase()}</span>}
                        {a.course_code && <span className="rounded-md bg-purple-50 px-2 py-1 text-purple-700">{a.course_code}</span>}
                        {a.semester && <span className="rounded-md bg-green-50 px-2 py-1 text-green-700">{a.semester}</span>}
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm">{a.title}</h3>
                      {a.description && <p className="mt-1 text-xs text-gray-600 line-clamp-2">{a.description}</p>}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-blue-600">
                        {a.price_paise === 0 ? 'Free' : `₹${a.price_paise / 100}`}
                      </span>
                      {a.price_paise > 0 ? (
                        <Link
                          href={getMaterialPath(a)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                        >
                          <IndianRupee className="h-3 w-3" />
                          Buy
                        </Link>
                      ) : (
                        <a
                          href={`/api/materials/${a.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                        >
                          <Download className="h-3 w-3" />
                          Download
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

  const allSemesters = getProgrammeSemesters(prog)
  const dbRows = await getMaterialCountsByProgramme(programName, 'assignment')

  const dbCounts: Record<string, number> = {}
  const dbCodeSemester: Record<string, string> = {}
  for (const row of dbRows) {
    if (row.course_code) {
      const code = row.course_code.toUpperCase()
      dbCounts[code] = (dbCounts[code] ?? 0) + parseInt(row.count, 10)
      if (row.semester && !dbCodeSemester[code]) dbCodeSemester[code] = row.semester
    }
  }

  const matchedCodes = new Set<string>()
  const filteredSemesters = allSemesters.filter(sem => {
    const hasMatch = sem.subjects.some(s => (dbCounts[s.code.toUpperCase()] ?? 0) > 0)
    if (hasMatch) sem.subjects.forEach(s => {
      if ((dbCounts[s.code.toUpperCase()] ?? 0) > 0) matchedCodes.add(s.code.toUpperCase())
    })
    return hasMatch
  })

  const unmatchedCodes = Object.keys(dbCounts).filter(code => !matchedCodes.has(code))

  const extraSemesterMap = new Map<string, { code: string; name: string }[]>()
  const otherSubjects: { code: string; name: string }[] = []

  for (const code of unmatchedCodes) {
    const course = prog.courses.find(c => c.course_code?.toUpperCase() === code)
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
    const semId = semLabel.toLowerCase().replace(/\s+/g, '-')
    const existing = filteredSemesters.find(s => s.id === semId)
    if (existing) {
      existing.subjects.push(...subjects)
    } else {
      filteredSemesters.push({ id: semId, name: semLabel, subjects })
    }
  }

  if (otherSubjects.length > 0) {
    filteredSemesters.push({ id: 'other', name: 'Other', subjects: otherSubjects })
  }

  const dbCountsForClient: Record<string, number> = {}
  for (const [k, v] of Object.entries(dbCounts)) dbCountsForClient[k] = v

  const programmeData = { code: prog.programme_code, name: prog.title, semesters: filteredSemesters }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 lg:py-6">
          <div className="flex items-center gap-2 mb-3">
            <Link href="/assignments" className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Programs
            </Link>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <GraduationCap className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName}</h1>
              <p className="text-sm lg:text-base text-gray-600">{prog.title}</p>
            </div>
          </div>

          <p className="text-sm lg:text-lg text-gray-600">
            Select a semester to view available subjects and assignments
          </p>
        </div>
      </div>

      <AssignmentsProgramClient
        programmeData={programmeData}
        dbCounts={dbCountsForClient}
        programSlug={programSlug}
      />
    </div>
  )
}
