import type { Metadata } from 'next'
import PreviousPapersCoursePage from '@/app/previouspapers/course/[slug]/page'
import { getCourseSummary } from '@/lib/ignou-papers'
import { previousPapersCoursePath } from '@/lib/previous-paper-routes'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const course = await getCourseSummary(slug)

  if (!course) {
    return {
      title: 'IGNOU Course Previous Year Question Papers PDF',
      description: 'Search IGNOU previous year question papers PDF by course code, programme, year and session.',
    }
  }

  const title = `IGNOU ${course.course_code} Previous Year Question Papers PDF`
  const description = `Download IGNOU ${course.course_code} ${course.course_name} previous year question papers PDF for ${course.programme}. Browse ${course.totalPapers} TEE papers from ${course.earliestYear} to ${course.latestYear}.`

  return {
    title,
    description,
    keywords: [
      `IGNOU ${course.course_code} previous year question papers`,
      `IGNOU ${course.course_code} question paper PDF`,
      `${course.course_name} IGNOU question paper`,
      `${course.programmeCode} ${course.course_code} previous papers`,
      'IGNOU TEE question papers',
    ],
    alternates: { canonical: previousPapersCoursePath(course.courseSlug) },
    openGraph: {
      title,
      description,
      type: 'article',
      url: previousPapersCoursePath(course.courseSlug),
    },
  }
}

export default function IgnouPreviousYearQuestionPapersCoursePage() {
  return <PreviousPapersCoursePage />
}
