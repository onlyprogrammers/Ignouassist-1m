import type { Metadata } from 'next'

import { ProgrammeStudyHub } from '@/components/programme-study-hub'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { findProgramme, getAllProgrammes, getProgrammeSemesters } from '@/lib/programmes'

const programNames: Record<string, string> = {
  ba: 'BA',
  bca: 'BCA',
  bcom: 'BCOM',
  bsc: 'BSC',
  btech: 'BTECH',
  ma: 'MA',
  mba: 'MBA',
  mca: 'MCA',
  mcom: 'MCOM',
  mtech: 'MTECH',
}

function programCode(slug: string) {
  return programNames[slug.toLowerCase()] || slug.replace(/-/g, '').toUpperCase()
}

export async function generateMetadata({ params }: { params: Promise<{ program: string }> }): Promise<Metadata> {
  const { program } = await params
  const code = programCode(program)

  return {
    title: `${code} IGNOU Study Resources`,
    description: `Browse ${code} IGNOU assignments, notes, books and previous question papers semester-wise.`,
  }
}

export default async function BrowseProgramPage({ params }: { params: Promise<{ program: string }> }) {
  const { program } = await params
  const code = programCode(program)
  const programmes = getAllProgrammes()
  const programme = findProgramme(programmes, code)

  const semesters = programme
    ? getProgrammeSemesters(programme).map((semester) => ({
        ...semester,
        subjects: semester.subjects.map((subject) => ({ ...subject, count: 4 })),
      }))
    : [
        {
          id: 'semester-1',
          name: 'Semester 1',
          subjects: [
            { code, name: `${code} study materials`, count: 4 },
          ],
        },
      ]

  return (
    <>
      <SlidingNavbar />
      <ProgrammeStudyHub
        programmeCode={programme?.programme_code || code}
        programmeName={programme?.title || code}
        programSlug={program.toLowerCase()}
        semesters={semesters}
      />
    </>
  )
}
