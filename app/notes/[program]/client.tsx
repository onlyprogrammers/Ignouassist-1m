"use client"

import { useState } from "react"
import { BookOpen, CalendarDays, ChevronRight, Database, ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"

interface Subject {
  code: string
  name: string
}

interface Semester {
  id: string
  name: string
  subjects: Subject[]
}

interface ProgrammeData {
  code: string
  name: string
  semesters: Semester[]
}

interface Props {
  programmeData: ProgrammeData
  dbCounts: Record<string, number>
  programSlug: string
}

export default function NotesProgramClient({ programmeData, dbCounts, programSlug }: Props) {
  const router = useRouter()

  const getCount = (subjectCode: string) => dbCounts[subjectCode.toUpperCase()] || 0
  const getSemesterCount = (semester: Semester) =>
    semester.subjects.reduce((sum, subject) => sum + getCount(subject.code), 0)

  const availableSemesters = programmeData.semesters
    .map((semester) => ({
      ...semester,
      subjects: semester.subjects.filter((subject) => getCount(subject.code) > 0),
    }))
    .filter((semester) => semester.subjects.length > 0)

  const [activeSemester, setActiveSemester] = useState<string>(availableSemesters[0]?.id || "")
  const selectedSemester =
    availableSemesters.find((semester) => semester.id === activeSemester) || availableSemesters[0]
  const totalAvailableNotes = availableSemesters.reduce((sum, semester) => sum + getSemesterCount(semester), 0)

  const handleSubjectClick = (semesterId: string, subjectCode: string) => {
    router.push(`/notes/${programSlug}/${programSlug}-${semesterId}-${subjectCode.toLowerCase()}`)
  }

  return (
    <div className="container mx-auto px-3 py-4 lg:py-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-black text-slate-950 lg:text-lg">Browse available notes</h2>
              <p className="text-xs text-slate-500">Only semesters and subjects with uploaded notes are shown.</p>
            </div>
          </div>
          <span className="rounded-full border border-violet-100 bg-white px-3 py-1 text-[11px] font-bold text-violet-700 shadow-sm">
            {totalAvailableNotes} notes available
          </span>
        </div>

        <div className="-mx-3 mb-4 flex snap-x gap-2 overflow-x-auto px-3 pb-1">
          {availableSemesters.map((semester) => {
            const active = activeSemester === semester.id
            const count = getSemesterCount(semester)

            return (
              <button
                key={semester.id}
                onClick={() => setActiveSemester(semester.id)}
                className={`flex min-w-[128px] snap-start items-center gap-2 rounded-xl border px-3 py-2 text-left shadow-sm transition sm:min-w-[150px] ${
                  active
                    ? "border-violet-300 bg-gradient-to-br from-violet-600 to-indigo-500 text-white shadow-violet-200"
                    : "border-slate-200 bg-white/95 text-slate-900 hover:border-violet-200 hover:bg-violet-50 hover:shadow-md"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    active ? "bg-white/20" : "bg-violet-100 text-violet-600"
                  }`}
                >
                  <CalendarDays className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-black">{semester.name}</span>
                  <span className={`block text-[10px] ${active ? "text-white/85" : "text-slate-500"}`}>
                    {count} notes
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {selectedSemester ? (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-[0_18px_48px_rgba(79,70,229,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-violet-50 via-white to-blue-50 px-4 py-3">
              <div>
                <h3 className="text-base font-black text-slate-950">{selectedSemester.name} notes</h3>
                <p className="mt-0.5 text-xs text-slate-500">Choose a subject to view uploaded study notes.</p>
              </div>
              <span className="rounded-full bg-violet-600 px-2.5 py-1 text-[10px] font-black text-white">
                {selectedSemester.subjects.length} subjects
              </span>
            </div>

            <div className="flex snap-x gap-2.5 overflow-x-auto px-3 py-3 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-4 xl:grid-cols-5">
              {selectedSemester.subjects.map((subject, index) => {
                const count = getCount(subject.code)

                return (
                  <button
                    key={`${selectedSemester.id}-${subject.code}-${index}`}
                    onClick={() => handleSubjectClick(selectedSemester.id, subject.code)}
                    className="group relative min-w-[156px] snap-start overflow-hidden rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg sm:min-w-0"
                  >
                    <div className="absolute right-0 top-0 h-14 w-14 rounded-bl-full bg-violet-50 transition group-hover:bg-violet-100" />
                    <div className="relative mb-3 flex h-11 items-center justify-center rounded-xl bg-gradient-to-br from-slate-50 to-violet-50">
                      <BookOpen className="h-6 w-6 text-violet-500" />
                    </div>
                    <div className="relative mb-2 flex items-start justify-between gap-2">
                      <h4 className="text-sm font-black uppercase tracking-tight text-slate-950">{subject.code}</h4>
                      <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[9px] font-black text-violet-700">
                        Notes
                      </span>
                    </div>
                    <p className="line-clamp-2 min-h-[32px] text-xs leading-4 text-slate-600">{subject.name}</p>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">
                        <Database className="h-3 w-3" />
                        {count} available
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600" />
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mx-3 mb-3 flex items-center justify-center rounded-xl bg-slate-50 px-3 py-2 text-center text-[11px] font-medium text-slate-500">
              <ShieldCheck className="mr-2 h-4 w-4 text-blue-600" />
              Verified note resources <span className="mx-2">-</span> Organized by semester <span className="mx-2">-</span> Updated regularly
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-slate-300" />
            <h3 className="mt-3 text-base font-black text-slate-900">No notes available yet</h3>
            <p className="mt-1 text-sm text-slate-500">Available subjects will appear here as soon as notes are uploaded.</p>
          </section>
        )}
      </div>
    </div>
  )
}
