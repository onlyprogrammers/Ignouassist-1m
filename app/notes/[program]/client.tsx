"use client"

import { useState } from "react"
import { BookOpen, CalendarDays, ShieldCheck } from "lucide-react"
import { ResourceList } from "@/components/resource-list"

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

            <ResourceList items={selectedSemester.subjects.map((subject) => ({
              id: `${selectedSemester.id}-${subject.code}`,
              code: subject.code,
              title: subject.name,
              meta: `${getCount(subject.code)} available`,
              badge: "Notes",
              href: `/notes/${programSlug}/${programSlug}-${selectedSemester.id}-${subject.code.toLowerCase()}`,
              actionLabel: "View",
            }))} emptyMessage="No notes are listed for this semester." />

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
