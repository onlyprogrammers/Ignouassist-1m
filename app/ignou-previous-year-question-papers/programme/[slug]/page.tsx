import type { Metadata } from 'next'
import PreviousPapersProgrammePage from '@/app/previouspapers/programme/[slug]/page'
import { getProgrammeSummary } from '@/lib/ignou-papers'
import { previousPapersProgrammePath } from '@/lib/previous-paper-routes'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const programme = await getProgrammeSummary(slug)

  if (!programme) {
    return {
      title: 'IGNOU Programme Previous Year Question Papers PDF',
      description: 'Search IGNOU previous year question papers PDF by programme, course code, year and session.',
    }
  }

  const title = `IGNOU ${programme.programmeCode} Previous Year Question Papers PDF`
  const description = `Download IGNOU ${programme.programme} previous year question papers PDF. Browse ${programme.totalPapers} TEE papers across ${programme.totalCourses} courses from ${programme.earliestYear} to ${programme.latestYear}.`

  return {
    title,
    description,
    keywords: [
      `IGNOU ${programme.programmeCode} previous year question papers`,
      `${programme.programme} question paper PDF`,
      `IGNOU ${programme.programmeCode} TEE papers`,
      `${programme.programmeCode} previous papers download`,
      'IGNOU term end exam question papers',
    ],
    alternates: { canonical: previousPapersProgrammePath(programme.programmeSlug) },
    openGraph: {
      title,
      description,
      type: 'website',
      url: previousPapersProgrammePath(programme.programmeSlug),
    },
  }
}

export default function IgnouPreviousYearQuestionPapersProgrammePage() {
  return <PreviousPapersProgrammePage />
}
