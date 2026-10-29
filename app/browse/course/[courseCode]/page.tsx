import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ProgrammeStudyHub } from '@/components/programme-study-hub'
import { SlidingNavbar } from '@/components/sliding-navbar'
import {
  findCourseInProgrammes,
  findProgramme,
  getAllProgrammes,
  getProgrammeSemesters,
} from '@/lib/programmes'

export async function generateMetadata({ params }: { params: Promise<{ courseCode: string }> }): Promise<Metadata> {
  const { courseCode } = await params
  const code = decodeURIComponent(courseCode).toUpperCase()

  return {
    title: `${code} IGNOU Study Materials`,
    description: `Browse IGNOU assignments, notes, books and question papers related to ${code}.`,
  }
}

export default async function BrowseCoursePage({ params }: { params: Promise<{ courseCode: string }> }) {
  const { courseCode } = await params
  const code = decodeURIComponent(courseCode).toUpperCase()
  const programmes = getAllProgrammes()
  const courseMatch = findCourseInProgrammes(programmes, code)

  if (!courseMatch) notFound()

  const programme = findProgramme(programmes, courseMatch.programmeCode)
  if (!programme) notFound()

  const semesters = getProgrammeSemesters(programme).map((semester) => ({
    ...semester,
    subjects: semester.subjects.map((subject) => ({
      ...subject,
      count: subject.code.toUpperCase() === code ? 4 : 2,
    })),
  }))
  const activeSemester = semesters.find((semester) => semester.name === courseMatch.semester)

  return (
    <>
      <SlidingNavbar />
      <ProgrammeStudyHub
        programmeCode={programme.programme_code}
        programmeName={programme.title}
        programSlug={programme.programme_code.toLowerCase()}
        semesters={semesters}
        initialSubjectCode={code}
        initialSemesterId={activeSemester?.id}
      />
    </>
  )
}
