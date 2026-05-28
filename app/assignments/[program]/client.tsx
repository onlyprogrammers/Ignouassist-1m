"use client"

import { useState } from "react"
import { CalendarDays, ChevronRight, Database, FileText, ShieldCheck } from "lucide-react"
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

export default function AssignmentsProgramClient({ programmeData, dbCounts, programSlug }: Props) {
  const [activeSemester, setActiveSemester] = useState<string>(programmeData.semesters[0]?.id || "")
  const router = useRouter()

  const getSemesterCount = (semester: Semester) =>
    semester.subjects.reduce((sum, subject) => sum + (dbCounts[subject.code] || 0), 0)

  const selectedSemester = programmeData.semesters.find((semester) => semester.id === activeSemester) || programmeData.semesters[0]

  const handleSubjectClick = (semesterId: string, subjectCode: string) => {
    router.push(`/assignments/${programSlug}/${programSlug}-${semesterId}-${subjectCode.toLowerCase()}`)
  }

  return (
    <div className="container mx-auto px-3 py-5 lg:py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-violet-600" />
          <h2 className="text-lg font-black text-slate-950 lg:text-xl">Browse by Semester</h2>
        </div>

        <div className="-mx-3 mb-5 flex snap-x gap-3 overflow-x-auto px-3 pb-1">
          {programmeData.semesters.map((semester) => {
            const active = activeSemester === semester.id
            const count = getSemesterCount(semester)
            return (
              <button
                key={semester.id}
                onClick={() => setActiveSemester(semester.id)}
                className={`flex min-w-[150px] snap-start items-center gap-3 rounded-2xl border px-4 py-3 text-left shadow-sm transition sm:min-w-[180px] ${
                  active
                    ? "border-violet-300 bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-violet-200"
                    : "border-slate-200 bg-white text-slate-900 hover:border-violet-200 hover:shadow-md"
                }`}
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${active ? "bg-white/20" : "bg-violet-50 text-violet-600"}`}>
                  <CalendarDays className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-black">{semester.name}</span>
                  <span className={`block text-xs ${active ? "text-white/85" : "text-slate-500"}`}>
                    {count || semester.subjects.length} Materials
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {selectedSemester && (
          <section className="rounded-[22px] border border-slate-200 bg-white/95 p-3 shadow-[0_18px_50px_rgba(15,23,42,0.07)] sm:p-5">
            <div className="mb-4">
              <h3 className="text-lg font-black text-slate-950">{selectedSemester.name} - Assignments</h3>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">Swipe to explore assignment subjects and available materials.</p>
            </div>

            <div className="-mx-3 flex snap-x gap-3 overflow-x-auto px-3 pb-2 sm:gap-4">
              {selectedSemester.subjects.map((subject) => {
                const count = dbCounts[subject.code] || 0
                return (
                  <button
                    key={subject.code}
                    onClick={() => handleSubjectClick(selectedSemester.id, subject.code)}
                    className="group min-w-[210px] snap-start rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl sm:min-w-[240px]"
                  >
                    <div className="mb-4 flex h-16 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50">
                      <FileText className="h-9 w-9 text-blue-500" />
                    </div>
                    <div className="mb-2 flex justify-end">
                      <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-black text-orange-700">
                        Assignment
                      </span>
                    </div>
                    <h4 className="text-center text-sm font-black lowercase text-slate-950">{subject.code}</h4>
                    <p className="mt-1 line-clamp-2 text-center text-xs text-slate-600">{subject.name}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                        <Database className="h-3 w-3" />
                        {count ? `${count} available` : "View"}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600" />
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex items-center justify-center rounded-2xl bg-slate-50 px-3 py-3 text-center text-xs font-medium text-slate-500">
              <ShieldCheck className="mr-2 h-5 w-5 text-blue-600" />
              Verified assignment resources <span className="mx-2">•</span> Organized by semester <span className="mx-2">•</span> Updated regularly
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
